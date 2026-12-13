import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUTPUT_MP4 = path.join(ROOT_DIR, 'promo-v2.mp4');

// Resolución 9:16 exacta para Instagram Reels Full HD (360x640 @3x = 1080x1920) a 60 fps
const VIEWPORT = { width: 360, height: 640 };
const DEVICE_SCALE = 3;
const OUTPUT_WIDTH = 1080;
const OUTPUT_HEIGHT = 1920;
const TARGET_FPS = 60;
const SAMPLE_RATE = 48000;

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
      const safePath = urlPath === '/' ? '/index-v2.html' : urlPath;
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
      resolve({ server, url: `http://127.0.0.1:${port}/index-v2.html` });
    });
  });
}

/**
 * Sintetiza una pista WAV estéreo (48 kHz, 16-bit) con efectos de sonido UI
 * orgánicos estilo iOS / wellness sincronizados al milisegundo.
 */
function buildUiAudioWav(events, durationSec, outWavPath) {
  const totalSamples = Math.max(1, Math.ceil((durationSec + 0.5) * SAMPLE_RATE));
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  // Generador pseudoaleatorio determinístico para micro-variaciones orgánicas
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  function addSample(idx, valL, valR = valL) {
    if (idx >= 0 && idx < totalSamples) {
      left[idx] += valL;
      right[idx] += valR;
    }
  }

  function addSineTone(startSec, durSec, freqStart, freqEnd, gain, pan = 0, attackSec = 0.004) {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(durSec * SAMPLE_RATE);
    const attackSamples = Math.max(1, Math.floor(attackSec * SAMPLE_RATE));
    const gainL = gain * Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = gain * Math.sin(((pan + 1) * Math.PI) / 4);
    let phase = 0;

    for (let i = 0; i < len; i += 1) {
      const p = i / len;
      const freq = freqStart + (freqEnd - freqStart) * p;
      phase += (2 * Math.PI * freq) / SAMPLE_RATE;
      const attack = i < attackSamples ? i / attackSamples : 1;
      const decay = Math.exp(-5.2 * p);
      const env = attack * decay * (1 - p);
      const s = Math.sin(phase) * env;
      addSample(startIdx + i, s * gainL, s * gainR);
    }
  }

  function addSoftNoiseWhoosh(startSec, durSec, gain) {
    const startIdx = Math.floor(startSec * SAMPLE_RATE);
    const len = Math.floor(durSec * SAMPLE_RATE);
    let lpL = 0;
    let lpR = 0;

    for (let i = 0; i < len; i += 1) {
      const p = i / len;
      const env = Math.sin(Math.PI * p) ** 1.6;
      const cutoff = 0.03 + 0.07 * Math.sin(Math.PI * p);
      const nL = rand() * 2 - 1;
      const nR = rand() * 2 - 1;
      lpL += cutoff * (nL - lpL);
      lpR += cutoff * (nR - lpR);
      addSample(startIdx + i, lpL * env * gain, lpR * env * gain);
    }
  }

  for (const ev of events) {
    const t = ev.t / 1000;
    const jitter = (rand() - 0.5) * 0.06;

    switch (ev.type) {
      case 'mediaIn': {
        addSoftNoiseWhoosh(t, 0.42, 0.07);
        addSineTone(t, 0.55, 220, 293.66, 0.045, 0, 0.12);
        break;
      }
      case 'key': {
        // Micro-tick orgánico de madera/tecla mate muy suave
        const base = 740 * (1 + jitter);
        const pan = (rand() - 0.5) * 0.25;
        addSineTone(t, 0.022, base, base * 0.65, 0.055, pan, 0.0015);
        addSineTone(t, 0.014, base * 2.1, base * 1.4, 0.022, pan, 0.001);
        break;
      }
      case 'pop': {
        // Burbuja / gota orgánica de vidrio suave estilo iOS
        const f = 520 * (1 + jitter);
        addSineTone(t, 0.085, f, f * 1.38, 0.085, 0, 0.004);
        addSineTone(t + 0.008, 0.065, f * 2, f * 2.2, 0.028, 0.1, 0.004);
        break;
      }
      case 'tap': {
        // Tap táctil iOS delicado y definido
        addSineTone(t, 0.032, 920, 460, 0.11, 0, 0.0015);
        addSineTone(t + 0.004, 0.048, 320, 210, 0.075, 0, 0.002);
        break;
      }
      case 'whoosh': {
        // Aire suave filtrado para disolución o deslizamiento del carrusel
        addSoftNoiseWhoosh(t, 0.34, 0.065);
        addSineTone(t, 0.28, 310, 240, 0.03, 0, 0.06);
        break;
      }
      case 'stepComplete': {
        // Dos notas suaves armónicas al completar los 3 pasos
        addSineTone(t, 0.36, 587.33, 587.33, 0.075, -0.15, 0.01);
        addSineTone(t + 0.11, 0.48, 880, 880, 0.08, 0.15, 0.01);
        break;
      }
      case 'confirm': {
        // Chime armónico cálido wellness (acorde Cmaj7 arpegiado)
        const notes = [523.25, 659.25, 783.99, 987.77];
        notes.forEach((freq, idx) => {
          const offset = idx * 0.055;
          const pan = -0.25 + idx * 0.17;
          addSineTone(t + offset, 0.95, freq, freq, 0.085, pan, 0.012);
          addSineTone(t + offset, 0.45, freq * 2, freq * 2, 0.022, pan, 0.01);
        });
        break;
      }
      case 'outro': {
        // Swell cálido y acorde resolutivo en el cierre de marca
        addSoftNoiseWhoosh(t, 0.65, 0.055);
        const chord = [293.66, 440.0, 587.33, 739.99];
        chord.forEach((freq, idx) => {
          const pan = -0.3 + idx * 0.2;
          addSineTone(t + 0.08 + idx * 0.04, 1.85, freq, freq, 0.065, pan, 0.28);
        });
        break;
      }
      default:
        break;
    }
  }

  // Escribir archivo WAV PCM 16-bit estéreo
  const dataSize = totalSamples * 4;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // Stereo
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < totalSamples; i += 1) {
    const l = Math.tanh(left[i]) * 32767;
    const r = Math.tanh(right[i]) * 32767;
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(l))), offset);
    buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(r))), offset + 2);
    offset += 4;
  }

  fs.writeFileSync(outWavPath, buf);
}

async function run() {
  const { server, url } = await startStaticServer(ROOT_DIR);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ro-promo-v2-'));
  const rawVideoMp4 = path.join(tmpDir, 'video-only.mp4');
  const audioWav = path.join(tmpDir, 'ui-sfx.wav');

  let browser;
  let cdp;
  let sfxEvents = [];

  // 1. Iniciar ffmpeg recibiendo frames JPEG en tiempo real a 60 fps en 1080x1920
  const ffmpeg = spawn(
    'ffmpeg',
    [
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(TARGET_FPS),
      '-i',
      '-',
      '-vf',
      `scale=${OUTPUT_WIDTH}:${OUTPUT_HEIGHT}:flags=lanczos`,
      '-c:v',
      'libx264',
      '-preset',
      'ultrafast',
      '-tune',
      'zerolatency',
      '-crf',
      '14',
      '-pix_fmt',
      'yuv420p',
      rawVideoMp4,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] }
  );

  const ffmpegClosed = new Promise((resolve, reject) => {
    ffmpeg.on('error', reject);
    ffmpeg.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`ffmpeg (video) terminó con código ${code}`));
    });
  });

  let latestFrame = null;
  let recording = false;
  let frameCount = 0;
  let recordStartWallMs = 0;

  const frameIntervalNs = BigInt(Math.round(1e9 / TARGET_FPS));
  let stopPumping = false;
  let pumpPromise = Promise.resolve();

  function startFramePump() {
    let nextTick = process.hrtime.bigint();
    pumpPromise = (async () => {
      while (!stopPumping) {
        if (recording && latestFrame) {
          if (!ffmpeg.stdin.write(latestFrame)) {
            await new Promise((r) => ffmpeg.stdin.once('drain', r));
          }
          frameCount += 1;
        }
        nextTick += frameIntervalNs;
        const now = process.hrtime.bigint();
        const waitMs = Number(nextTick - now) / 1e6;
        if (waitMs > 1) {
          await new Promise((r) => setTimeout(r, Math.floor(waitMs)));
        } else if (waitMs < -50) {
          nextTick = process.hrtime.bigint();
        }
      }
    })();
  }

  try {
    browser = await chromium.launch({
      channel: 'msedge',
      headless: true,
      args: [`--force-device-scale-factor=${DEVICE_SCALE}`],
    });

    const context = await browser.newContext({
      viewport: VIEWPORT,
      deviceScaleFactor: DEVICE_SCALE,
      isMobile: true,
      hasTouch: true,
    });

    const page = await context.newPage();
    cdp = await context.newCDPSession(page);

    cdp.on('Page.screencastFrame', async ({ data, sessionId }) => {
      latestFrame = Buffer.from(data, 'base64');
      try {
        await cdp.send('Page.screencastFrameAck', { sessionId });
      } catch {
        // Ignorar si la sesión ya se cerró
      }
    });

    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 94,
      maxWidth: OUTPUT_WIDTH,
      maxHeight: OUTPUT_HEIGHT,
      everyNthFrame: 1,
    });

    await page.goto(url, { waitUntil: 'load' });
    recordStartWallMs = Date.now();
    recording = true;
    startFramePump();

    await page.waitForFunction(() => window.__V2_PROMO_DONE__ === true, null, {
      timeout: 120000,
    });

    // Breve pausa final sobre el logo
    await page.waitForTimeout(700);

    sfxEvents = await page.evaluate(() => window.__V2_SFX_EVENTS__ || []);

    recording = false;
    stopPumping = true;
    await pumpPromise;

    await cdp.send('Page.stopScreencast');
    await context.close();
  } finally {
    stopPumping = true;
    ffmpeg.stdin.end();
    if (browser) await browser.close();
    server.close();
  }

  await ffmpegClosed;

  // 2. Sintetizar audio UI orgánico sincronizado y muxear en promo-v2.mp4
  const durationSec = frameCount / TARGET_FPS;
  buildUiAudioWav(sfxEvents, durationSec, audioWav);

  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-i',
      rawVideoMp4,
      '-i',
      audioWav,
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-shortest',
      '-movflags',
      '+faststart',
      OUTPUT_MP4,
    ],
    { stdio: 'inherit' }
  );

  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(
    `Video 1080x1920 @${TARGET_FPS}fps + SFX (${sfxEvents.length} eventos, ${durationSec.toFixed(1)}s) en: ${OUTPUT_MP4}`
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
