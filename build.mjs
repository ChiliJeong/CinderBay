// Stitches src/*.js + src/style.css + src/shell.html into one self-contained index.html.
// Same output as build.ps1, for systems without PowerShell: run `node build.mjs`.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import vm from 'node:vm';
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

// Each src file must parse on its own: lists the syntax errors, with the file and line.
export function syntaxErrors(root) {
  const src = join(root, 'src'), out = [];
  for (const f of readdirSync(src).filter(n => n.endsWith('.js')).sort()) {
    try { new vm.Script(readFileSync(join(src, f), 'utf8'), { filename: 'src/' + f }); }
    catch (e) { out.push(String(e.stack).split('\n').slice(0, 3).join('\n')); }
  }
  return out;
}

// All the src files share one script scope, so a second top-level `function name(` quietly replaces the first
// everywhere (const and let would at least throw). Lists every such name with the files that declare it.
export function duplicateFunctions(root) {
  const src = join(root, 'src'), at = {};
  for (const f of readdirSync(src).filter(n => n.endsWith('.js')).sort())
    for (const m of readFileSync(join(src, f), 'utf8').matchAll(/^(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)\s*\(/gm)) (at[m[1]] ||= []).push(f);
  return Object.entries(at).filter(([, fs]) => fs.length > 1);
}

// The files are joined into one script, so a top-level const, let or class declared in two files is an error that stops
// the whole game (each file still parses on its own). Parses the joined script once to catch that.
export function joinedErrors(root) {
  const src = join(root, 'src'); let js = '';
  for (const f of readdirSync(src).filter(n => n.endsWith('.js')).sort()) js += readFileSync(join(src, f), 'utf8') + '\n';
  try { new vm.Script(js, { filename: 'joined' }); return []; } catch (e) { return [`the joined script does not parse: ${e.message}`]; }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const root = dirname(fileURLToPath(import.meta.url));
  const bad = syntaxErrors(root), dup = duplicateFunctions(root), joined = bad.length ? [] : joinedErrors(root);
  for (const e of bad) console.error(e);
  for (const [name, fs] of dup) console.error(`function ${name} is declared more than once: ${fs.join(', ')}`);
  for (const e of joined) console.error(e);
  if (bad.length || dup.length || joined.length) process.exit(1);
  const out = join(root, 'index.html');
  writeFileSync(out, getCinderHtml(root), 'utf8');
  console.log(`built ${out} (${(statSync(out).size / 1024).toFixed(0)} KB)`);
}
