import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_MP4 = path.join(ROOT_DIR, 'recorrido-landing.mp4');

const VIEWPORT = { width: 1440, height: 810 };

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
};

function startStaticServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const safePath = urlPath === '/' ? '/index.html' : urlPath;
      const fullPath = path.join(rootDir, safePath);

      if (!fullPath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      fs.readFile(fullPath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}/index.html` });
    });
  });
}

async function smoothScrollTo(page, targetY, durationMs = 1400) {
  await page.evaluate(
    ({ y, duration }) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const destY = Math.min(Math.max(0, y), maxY);
        const delta = destY - startY;
        const startTime = performance.now();

        // Desactivar scroll-behavior CSS durante la interpolación manual
        const prevBehavior = document.documentElement.style.scrollBehavior;
        document.documentElement.style.scrollBehavior = 'auto';

        const easeInOutCubic = (t) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        function step(now) {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          window.scrollTo(0, startY + delta * easeInOutCubic(progress));

          if (progress < 1) {
            requestAnimationFrame(step);
          } else {
            document.documentElement.style.scrollBehavior = prevBehavior;
            resolve();
          }
        }

        requestAnimationFrame(step);
      }),
    { y: targetY, duration: durationMs }
  );
}

async function scrollToSelector(page, selector, offsetY = -72, durationMs = 1500) {
  const y = await page.evaluate(
    ({ sel, offset }) => {
      const el = document.querySelector(sel);
      if (!el) return window.scrollY;
      return el.getBoundingClientRect().top + window.scrollY + offset;
    },
    { sel: selector, offset: offsetY }
  );
  await smoothScrollTo(page, y, durationMs);
}

async function run() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ro-walkthrough-'));
  const { server, url } = await startStaticServer(ROOT_DIR);

  let browser;
  let videoPath;

  try {
    browser = await chromium.launch({
      channel: 'msedge',
      headless: true,
    });

    const context = await browser.newContext({
      viewport: VIEWPORT,
      recordVideo: {
        dir: tmpDir,
        size: VIEWPORT,
      },
    });

    const page = await context.newPage();
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // 1. Hero
    await page.waitForTimeout(2200);

    // 2. ¿Cómo funciona? — Intro y los 3 pasos
    await scrollToSelector(page, '#como-funciona', -64, 1500);
    await page.waitForTimeout(1200);
    await scrollToSelector(page, '.ro-steps-grid', -150, 1100);
    await page.waitForTimeout(1800);

    // 2b. Preguntas frecuentes (abrir y cerrar la primera)
    await scrollToSelector(page, '.ro-faq-list', -160, 1000);
    await page.waitForTimeout(600);
    const firstFaq = page.locator('.ro-faq-item summary').first();
    await firstFaq.click();
    await page.waitForTimeout(1400);
    await firstFaq.click();
    await page.waitForTimeout(500);

    // 3. Motivos de consulta (bento de estadísticas)
    await scrollToSelector(page, '#motivos-consulta', -72, 1600);
    await page.waitForTimeout(2600);

    // 4. Profesionales
    await scrollToSelector(page, '#profesionales', -72, 1600);
    await page.waitForTimeout(2200);

    // 5. Horarios disponibles (cambiar profesional para mostrar actualización dinámica)
    await scrollToSelector(page, '#horarios', -72, 1500);
    await page.waitForTimeout(1000);
    await page.selectOption('#horarios-profesional', 'martin-echeverria');
    await page.waitForTimeout(1800);

    // 6. Formulario
    await scrollToSelector(page, '#formulario', -72, 1500);
    await page.waitForTimeout(1800);

    // 7. Footer (desaparece la navbar con animación)
    const bottomY = await page.evaluate(() => document.documentElement.scrollHeight);
    await smoothScrollTo(page, bottomY, 1700);
    await page.waitForTimeout(2400);

    const video = page.video();
    await context.close();
    videoPath = await video.path();
  } finally {
    if (browser) await browser.close();
    server.close();
  }

  if (!videoPath || !fs.existsSync(videoPath)) {
    throw new Error('No se generó el archivo de video temporal.');
  }

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      videoPath,
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      OUTPUT_MP4,
    ],
    { stdio: 'inherit' }
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Video renderizado en: ${OUTPUT_MP4}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
