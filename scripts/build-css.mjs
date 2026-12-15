import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(__dirname, '..');
const dsCssDir = resolve(rootDir, 'static/design_system/1.0/css');
const outFile = resolve(rootDir, 'static/css/intake-medico.min.css');

const CSS_FILES = [
  'foundation/fonts.css',
  'foundation/tokens.css',
  'foundation/theme.css',
  'foundation/motion.css',
  'components/components.css',
  'components/public-navbar.css',
  'components/public-footer.css',
  'components/pro-card.css',
  'components/stat-bento.css',
  'components/reprocann-card.css',
  'bridges/bootstrap.bridge.css',
  'modules/intake-medico.css',
];

/**
 * Minifica CSS de forma segura preservando strings, url(),
 * espacios en selectores descendientes y operadores dentro de calc()/clamp().
 */
function minifyCss(css) {
  const tokens = [];
  const hold = (value) => {
    const id = `__RO_TOK_${tokens.length}__`;
    tokens.push(value);
    return id;
  };

  // 1. Eliminar comentarios fuera de strings mientras protegemos strings y url()
  let out = '';
  let i = 0;
  while (i < css.length) {
    const ch = css[i];
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < css.length) {
        if (css[j] === '\\') {
          j += 2;
          continue;
        }
        if (css[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      out += hold(css.slice(i, j));
      i = j;
      continue;
    }

    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? css.length : end + 2;
      continue;
    }

    out += ch;
    i += 1;
  }

  // 2. Normalizar espacios en blanco y delimitadores sin tocar '+' / '-' en calc()/clamp()
  out = out
    .replace(/\s+/g, ' ')
    .replace(/\s*([{};,])\s*/g, '$1')
    .replace(/:\s+/g, ':')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .replace(/;}/g, '}')
    .trim();

  // 3. Restaurar tokens protegidos
  out = out.replace(/__RO_TOK_(\d+)__/g, (_match, idx) => tokens[Number(idx)]);

  return out;
}

function assertBalancedDelimiters(css) {
  let braces = 0;
  let parens = 0;
  let inQuote = null;

  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (inQuote) {
      if (ch === '\\') {
        i += 1;
      } else if (ch === inQuote) {
        inQuote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === '{') {
      braces += 1;
    } else if (ch === '}') {
      braces -= 1;
    } else if (ch === '(') {
      parens += 1;
    } else if (ch === ')') {
      parens -= 1;
    }
    if (braces < 0 || parens < 0) {
      throw new Error(`Delimitadores desbalanceados en posicion ${i}`);
    }
  }

  if (braces !== 0 || parens !== 0) {
    throw new Error(`Delimitadores sin cerrar: braces=${braces}, parens=${parens}`);
  }
}

let rawTotalBytes = 0;
const parts = CSS_FILES.map((relPath) => {
  const absPath = resolve(dsCssDir, relPath);
  const content = readFileSync(absPath, 'utf8');
  rawTotalBytes += Buffer.byteLength(content, 'utf8');
  return content;
});

const minified = minifyCss(parts.join('\n'));
assertBalancedDelimiters(minified);

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, `${minified}\n`, 'utf8');

const minBytes = Buffer.byteLength(minified, 'utf8');
const pct = (((rawTotalBytes - minBytes) / rawTotalBytes) * 100).toFixed(1);
console.log(
  `Bundle generado: static/css/intake-medico.min.css (${rawTotalBytes} B -> ${minBytes} B, -${pct}%)`
);
