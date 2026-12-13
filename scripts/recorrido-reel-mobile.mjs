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
const OUTPUT_MP4 = path.join(ROOT_DIR, 'recorrido-reel-iphone16pro.mp4');

// Resolución vertical iPhone 16 Pro (viewport 402x874, escalado final 804x1748)
const VIEWPORT = { width: 402, height: 874 };
const OUTPUT_SIZE = { width: 804, height: 1748 };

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

async function smoothScrollTo(page, targetY, durationMs = 1200) {
  await page.evaluate(
    ({ y, duration }) =>
      new Promise((resolve) => {
        const startY = window.scrollY;
        const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const destY = Math.min(Math.max(0, y), maxY);
        const delta = destY - startY;
        const startTime = performance.now();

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

async function scrollToSelector(page, selector, offsetY = -64, durationMs = 1200) {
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

async function showTapAtSelector(page, selector) {
  await page.evaluate(
    (sel) =>
      new Promise((resolve) => {
        const el = document.querySelector(sel);
        if (!el) return resolve();
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;

        const ripple = document.createElement('div');
        ripple.className = 'reel-tap-indicator';
        ripple.style.left = `${cx}px`;
        ripple.style.top = `${cy}px`;
        document.body.appendChild(ripple);

        setTimeout(() => {
          ripple.remove();
          resolve();
        }, 520);
      }),
    selector
  );
}

async function run() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ro-reel-mobile-'));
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
      deviceScaleFactor: 1,
      isMobile: true,
      hasTouch: true,
      recordVideo: {
        dir: tmpDir,
        size: VIEWPORT,
      },
    });

    const page = await context.newPage();

    // Estilos temporales solo para la coreografía del reel (no modifican el proyecto)
    await page.addInitScript(() => {
      window.__REEL_MODE__ = true;
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);

    // Inyectar CSS de coreografía del reel
    await page.addStyleTag({
      content: `
        html { scroll-behavior: auto !important; }
        body { overflow-x: hidden; }

        /* Escena 1 & 2: Hero anclado abajo a la izquierda */
        .ro-hero {
          min-height: calc(100vh - 64px) !important;
          display: flex !important;
          align-items: flex-end !important;
        }
        .ro-hero__container {
          width: 100% !important;
          padding-bottom: 44px !important;
        }
        .ro-hero__content {
          align-items: flex-start !important;
          text-align: left !important;
        }
        .ro-hero__features,
        .ro-hero__subtitle,
        .ro-hero__divider,
        .ro-hero__cta-row .ro-btn-primary {
          display: none !important;
        }
        .ro-hero__headline {
          min-height: 152px;
          text-align: left !important;
        }
        .reel-caret {
          display: inline-block;
          width: 3px;
          height: 0.9em;
          margin-left: 4px;
          vertical-align: -0.08em;
          background: var(--color-accent-300);
          animation: reelBlink 0.7s step-end infinite;
        }
        @keyframes reelBlink {
          50% { opacity: 0; }
        }
        .ro-hero__secondary-link {
          opacity: 0;
          transform: translateY(14px);
          transition: opacity 500ms ease, transform 500ms cubic-bezier(0.22, 1, 0.36, 1);
          font-size: 1.05rem !important;
        }
        .ro-hero__secondary-link.is-visible {
          opacity: 1;
          transform: translateY(0);
        }

        /* Indicador visual de tap mobile */
        .reel-tap-indicator {
          position: fixed;
          width: 46px;
          height: 46px;
          margin-left: -23px;
          margin-top: -23px;
          border-radius: 9999px;
          background: rgba(197, 207, 68, 0.35);
          border: 2px solid #C5CF44;
          pointer-events: none;
          z-index: 9999;
          animation: reelTap 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes reelTap {
          0% { transform: scale(0.45); opacity: 0.95; }
          60% { transform: scale(1.15); opacity: 0.8; }
          100% { transform: scale(1.55); opacity: 0; }
        }

        /* Escena 3: Zoom y paneo en los 3 pasos */
        .ro-steps-grid {
          transition: transform 850ms cubic-bezier(0.22, 1, 0.36, 1);
          transform-origin: center center;
          will-change: transform;
        }
        .ro-step-item {
          transition: opacity 550ms ease, transform 650ms cubic-bezier(0.22, 1, 0.36, 1);
        }
        .ro-steps-grid.reel-focus-mode .ro-step-item {
          opacity: 0.32;
        }
        .ro-steps-grid.reel-focus-mode .ro-step-item.reel-step-active {
          opacity: 1;
          transform: scale(1.06);
        }

        /* Escena 4: Motivos de consulta + disolución por partes de la bento grid */
        .reel-dissolve {
          opacity: 0;
          transform: translateY(14px) scale(0.98);
          filter: blur(5px);
          transition: opacity 700ms ease, transform 700ms cubic-bezier(0.22, 1, 0.36, 1), filter 700ms ease;
        }
        .reel-dissolve.is-shown {
          opacity: 1;
          transform: translateY(0) scale(1);
          filter: blur(0);
        }
      `,
    });

    // Preparar DOM para Escena 1 y Escena 4 antes de empezar
    await page.evaluate(() => {
      // Desactivar animaciones AOS para controlar todo con precisión
      document.querySelectorAll('[data-aos]').forEach((el) => {
        el.removeAttribute('data-aos');
        el.classList.add('aos-animate');
        el.style.opacity = '';
        el.style.transform = '';
      });

      // Preparar titular del Hero vacío para tipeo
      const topSpan = document.querySelector('.ro-hero__headline-top');
      const accentSpan = document.querySelector('.ro-hero__headline-accent');
      if (topSpan) topSpan.innerHTML = '';
      if (accentSpan) accentSpan.textContent = '';

      // Preparar Motivos de consulta (título, copy corto y celdas bento ocultas)
      const motivosTitle = document.querySelector('.ro-motivos__title');
      const motivosIntro = document.querySelector('.ro-motivos__intro');
      if (motivosTitle) motivosTitle.classList.add('reel-dissolve');
      if (motivosIntro) {
        motivosIntro.textContent =
          'Estos son los principales motivos de consulta médica atendidos en 2026';
        motivosIntro.classList.add('reel-dissolve');
      }
      document.querySelectorAll('#motivos-bento-root .ro-stat-cell').forEach((cell) => {
        cell.classList.add('reel-dissolve');
      });
      const caption = document.querySelector('#motivos-bento-root .ro-stat-bento__caption');
      if (caption) caption.classList.add('reel-dissolve');
    });

    await page.waitForTimeout(450);

    // =========================================================================
    // 1. TIPEO DEL TÍTULO DEL HERO (anclado abajo a la izquierda)
    // =========================================================================
    await page.evaluate(
      () =>
        new Promise((resolve) => {
          const topSpan = document.querySelector('.ro-hero__headline-top');
          const accentSpan = document.querySelector('.ro-hero__headline-accent');
          const caret = document.createElement('span');
          caret.className = 'reel-caret';

          const lines = [
            { el: topSpan, text: 'ACCEDÉ A UNA', addBr: true },
            { el: topSpan, text: 'CONSULTA DE CANNABIS', addBr: false },
            { el: accentSpan, text: 'DESDE TU CASA.', addBr: false },
          ];

          let lineIdx = 0;
          let charIdx = 0;
          let currentTextNode = null;

          function tick() {
            const current = lines[lineIdx];
            if (!current) {
              setTimeout(() => {
                caret.remove();
                resolve();
              }, 350);
              return;
            }

            if (charIdx === 0) {
              currentTextNode = document.createTextNode('');
              current.el.appendChild(currentTextNode);
              current.el.appendChild(caret);
            }

            if (charIdx < current.text.length) {
              currentTextNode.nodeValue += current.text[charIdx];
              charIdx += 1;
              setTimeout(tick, 44);
            } else {
              if (current.addBr) {
                current.el.insertBefore(document.createElement('br'), caret);
              }
              lineIdx += 1;
              charIdx = 0;
              setTimeout(tick, 110);
            }
          }

          tick();
        })
    );

    // =========================================================================
    // 2. APARECE EL LINK "¿CÓMO FUNCIONA?" Y SE HACE TAP
    // =========================================================================
    await page.evaluate(() => {
      const link = document.querySelector('.ro-hero__secondary-link');
      if (link) link.classList.add('is-visible');
    });
    await page.waitForTimeout(850);
    await showTapAtSelector(page, '.ro-hero__secondary-link');
    await page.waitForTimeout(180);

    // =========================================================================
    // 3. ZOOM EN PASO 1 -> PANEO PASO 2 -> PANEO PASO 3 -> SALIDA
    // =========================================================================
    const stepItems = ['.ro-step-item:nth-child(1)', '.ro-step-item:nth-child(2)', '.ro-step-item:nth-child(3)'];

    // Llegar al paso 1 y hacer zoom
    await scrollToSelector(page, stepItems[0], -280, 1000);
    await page.evaluate(() => {
      const grid = document.querySelector('.ro-steps-grid');
      const step1 = document.querySelector('.ro-step-item:nth-child(1)');
      if (grid) {
        grid.classList.add('reel-focus-mode');
        grid.style.transform = 'scale(1.12)';
      }
      if (step1) step1.classList.add('reel-step-active');
    });
    await page.waitForTimeout(1350);

    // Paneo al paso 2
    await page.evaluate(() => {
      document.querySelector('.ro-step-item:nth-child(1)')?.classList.remove('reel-step-active');
      document.querySelector('.ro-step-item:nth-child(2)')?.classList.add('reel-step-active');
    });
    await scrollToSelector(page, stepItems[1], -280, 950);
    await page.waitForTimeout(1350);

    // Paneo al paso 3
    await page.evaluate(() => {
      document.querySelector('.ro-step-item:nth-child(2)')?.classList.remove('reel-step-active');
      document.querySelector('.ro-step-item:nth-child(3)')?.classList.add('reel-step-active');
    });
    await scrollToSelector(page, stepItems[2], -280, 950);
    await page.waitForTimeout(1350);

    // Salida (zoom out)
    await page.evaluate(() => {
      const grid = document.querySelector('.ro-steps-grid');
      if (grid) {
        grid.classList.remove('reel-focus-mode');
        grid.style.transform = 'scale(1)';
      }
      document.querySelectorAll('.ro-step-item').forEach((s) => s.classList.remove('reel-step-active'));
    });
    await page.waitForTimeout(650);

    // =========================================================================
    // 4. MOTIVOS DE CONSULTA: TÍTULO + TEXTO BODY + DISOLUCIÓN SUAVE BENTO GRID
    // =========================================================================
    await scrollToSelector(page, '#motivos-consulta', -64, 1100);
    await page.waitForTimeout(250);

    await page.evaluate(() => {
      document.querySelector('.ro-motivos__title')?.classList.add('is-shown');
    });
    await page.waitForTimeout(450);

    await page.evaluate(() => {
      document.querySelector('.ro-motivos__intro')?.classList.add('is-shown');
    });
    await page.waitForTimeout(600);

    // Ajustar ligeramente el encuadre para mostrar bien título + texto + bento grid completa
    await scrollToSelector(page, '#motivos-consulta', -24, 650);

    const cellCount = await page.locator('#motivos-bento-root .ro-stat-cell').count();
    for (let i = 0; i < cellCount; i += 1) {
      await page.evaluate((idx) => {
        const cells = document.querySelectorAll('#motivos-bento-root .ro-stat-cell');
        if (cells[idx]) cells[idx].classList.add('is-shown');
      }, i);
      await page.waitForTimeout(220);
    }
    await page.evaluate(() => {
      document.querySelector('#motivos-bento-root .ro-stat-bento__caption')?.classList.add('is-shown');
    });
    await page.waitForTimeout(1600);

    // =========================================================================
    // 5. PROFESIONALES: PANEO CONTINUO POR LAS TARJETAS
    // =========================================================================
    await scrollToSelector(page, '#profesionales', -64, 1100);
    await page.waitForTimeout(700);

    const proPanTargetY = await page.evaluate(() => {
      const cards = document.querySelectorAll('#profesionales .pro');
      const lastCard = cards[cards.length - 1];
      if (!lastCard) return window.scrollY;
      return lastCard.getBoundingClientRect().top + window.scrollY - 120;
    });
    await smoothScrollTo(page, proPanTargetY, 3400);
    await page.waitForTimeout(750);

    // =========================================================================
    // 6. FORMULARIO: LLENADO RÁPIDO Y TAP EN "SOLICITAR CONSULTA"
    // =========================================================================
    await scrollToSelector(page, '#formulario', -64, 1100);
    await page.waitForTimeout(450);

    await page.selectOption('#profesional', 'florencia-ferrari');
    await page.waitForTimeout(180);

    await page.locator('#nombre').click();
    await page.locator('#nombre').pressSequentially('María Laura', { delay: 26 });

    await page.locator('#apellido').click();
    await page.locator('#apellido').pressSequentially('Gómez', { delay: 26 });

    await page.locator('#dni').click();
    await page.locator('#dni').pressSequentially('35123456', { delay: 22 });

    await page.locator('#edad').click();
    await page.locator('#edad').pressSequentially('34', { delay: 28 });

    await scrollToSelector(page, '#telefono', -220, 550);
    await page.locator('#telefono').click();
    await page.locator('#telefono').pressSequentially('11 5555-0000', { delay: 22 });

    await page.locator('#motivo').click();
    await page.locator('#motivo').pressSequentially('Dolor crónico y problemas de sueño', {
      delay: 18,
    });

    await scrollToSelector(page, '#consulta-form button[type="submit"]', -480, 550);
    await page.waitForTimeout(350);

    await showTapAtSelector(page, '#consulta-form button[type="submit"]');
    await page.locator('#consulta-form button[type="submit"]').click();

    // Mostrar la pantalla de confirmación al finalizar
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
      '-vf',
      `scale=${OUTPUT_SIZE.width}:${OUTPUT_SIZE.height}:flags=lanczos`,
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
