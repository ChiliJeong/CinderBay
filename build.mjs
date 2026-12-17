// Stitches src/*.js + src/style.css + src/shell.html into one self-contained index.html.
// Same output as build.ps1, for systems without PowerShell: run `node build.mjs`.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export function getCinderHtml(root) {
  const src = join(root, 'src');
  const shell = readFileSync(join(src, 'shell.html'), 'utf8');
  const css = readFileSync(join(src, 'style.css'), 'utf8');
  let js = '';
  for (const f of readdirSync(src).filter(n => n.endsWith('.js')).sort()) {
    js += '//@@ ' + f + '\n' + readFileSync(join(src, f), 'utf8') + '\n';
  }
  return shell.split('/*CSS*/').join(css).split('/*JS*/').join(js);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = dirname(fileURLToPath(import.meta.url));
  const out = join(root, 'index.html');
  writeFileSync(out, getCinderHtml(root), 'utf8');
  console.log(`built ${out} (${(statSync(out).size / 1024).toFixed(0)} KB)`);
}
