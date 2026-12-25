// Stitches src/*.js + src/style.css + src/shell.html into one self-contained index.html.
// Run `node build.mjs`. What players download leaves out the comments and the indents of the source (about a tenth of the size); every line stays
// on its own line, after a `//@@ file` marker, so an error's line number still leads to the place. `node build.mjs --full` keeps everything.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

// ---- leaving out comments and indents
const REGEX_AFTER = new Set(['return', 'typeof', 'case', 'in', 'of', 'delete', 'void', 'throw', 'new', 'else', 'do', 'instanceof', 'yield', 'await']);
const word = c => c !== undefined && /[\w$\u0080-\uffff]/.test(c);

// Walks through the code knowing strings, templates (with code inside `${}`), regular expressions and comments. Copies everything but comments,
// spaces at the start of a line and at its end (and makes one space of several); inside strings and templates nothing is touched. Throws when it meets something it cannot be sure of.
export function lighten(js) {
  const n = js.length, tpl = [], paren = [];
  const parts = []; let last = '\n', gap = '', i = 0, prev = '', parenIf = false, depth = 0;   // last: the last character copied; gap: spaces not copied yet; prev: the last word or sign of code; parenIf: the `)` just passed belongs to an if, while, for or with
  const fail = why => { throw new Error(`${why} at line ${js.slice(0, i).split('\n').length}`); };
  const put = t => { if (gap) { if (last !== '\n') parts.push(gap); gap = ''; } parts.push(t); last = t[t.length - 1]; };
  const raw = t => { parts.push(t); last = t[t.length - 1]; };
  const template = () => {   // copies up to the closing ` or into a ${
    const from = i;
    for (;;) {
      if (i >= n) fail('a template that does not end');
      const c = js[i];
      if (c === '\\') i += 2;
      else if (c === '`') { i++; raw(js.slice(from, i)); prev = '`'; return; }
      else if (c === '$' && js[i + 1] === '{') { i += 2; raw(js.slice(from, i)); tpl.push(depth); depth = 0; prev = '{'; return; }
      else i++;
    }
  };
  while (i < n) {
    const c = js[i], d = js[i + 1];
    if (c === '\n') { gap = ''; raw(c); i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { gap = ' '; i++; continue; }
    if (c === '/' && (d === '/' || d === '*')) {
      let e, lines = '';
      if (d === '/') { e = js.indexOf('\n', i); if (e < 0) e = n; if (js.startsWith('//@@ ', i) && last === '\n') { raw(js.slice(i, e)); i = e; continue; } }
      else { e = js.indexOf('*/', i + 2); if (e < 0) fail('a comment that does not end'); e += 2; lines = js.slice(i, e).replace(/[^\n]/g, ''); }
      i = e;
      if (lines) { gap = ''; raw(lines); } else if (word(last) && word(js[i]) || last === js[i] && /[+\-/*&|<>=]/.test(last)) gap = ' ';
      continue;
    }
    if (c === '"' || c === "'") { let e = i + 1; while (js[e] !== c) { if (e >= n || js[e] === '\n') fail('a string that does not end'); e += js[e] === '\\' ? 2 : 1; } put(js.slice(i, e + 1)); i = e + 1; prev = '"'; continue; }
    if (c === '`') { put(c); i++; template(); continue; }
    if (c === '/') {
      if (prev === '}') fail('a / after a }: a division or a regular expression?');
      if (prev === '' || prev === ')' && parenIf || REGEX_AFTER.has(prev) || !word(prev[0]) && ![')', ']', '"', '`', '++', '--', 'name'].includes(prev)) {
        let e = i + 1, set = false; for (;; e++) { const q = js[e]; if (e >= n || q === '\n') fail('a regular expression that does not end'); if (q === '\\') e++; else if (q === '[') set = true; else if (q === ']') set = false; else if (q === '/' && !set) break; }
        e++; while (word(js[e])) e++; put(js.slice(i, e)); i = e; prev = '"'; continue;
      }
      put(c); i++; prev = c; continue;
    }
    if (word(c)) { let e = i + 1; while (word(js[e])) e++; const w = js.slice(i, e), dot = prev === '.' || prev === '?.'; put(w); i = e; prev = dot ? 'name' : w; continue; }
    if (c === '(') paren.push(/^(if|while|for|with)$/.test(prev));
    else if (c === ')') parenIf = paren.pop() === true;
    else if (c === '{') depth++;
    else if (c === '}') { if (depth === 0 && tpl.length) { depth = tpl.pop(); put(c); i++; template(); continue; } depth--; }
    if ((c === '+' || c === '-') && d === c) { put(c + d); i += 2; prev = c + d; continue; }
    if (c === '?' && d === '.') { put('?.'); i += 2; prev = '?.'; continue; }
    put(c); i++; prev = c;
  }
  if (tpl.length || depth !== 0 || paren.length) fail('brackets that do not match');
  return parts.join('');
}

// One file made light, or as it was if anything about the result looks doubtful
function lightJs(js, name) {
  try {
    const l = lighten(js); new vm.Script(l, { filename: name });
    if (l.split('\n').length !== js.split('\n').length) throw new Error('the number of lines changed');
    if (lighten(l) !== l) throw new Error('a second pass changes it again');
    return l;
  } catch (e) { console.error(`${name} is left as it is: ${e.message}`); return js; }
}
const lightCss = css => css.replace(/"(?:[^"\\]|\\[^])*"|'(?:[^'\\]|\\[^])*'|\/\*[^]*?\*\/|\n[ \t]+/g, m => m[0] === '/' ? '' : m[0] === '\n' ? '\n' : m).replace(/\n{2,}/g, '\n');

export function getCinderHtml(root, full = false) {
  const src = join(root, 'src');
  const shell = readFileSync(join(src, 'shell.html'), 'utf8');
  let css = readFileSync(join(src, 'style.css'), 'utf8'); if (!full) css = lightCss(css);
  let js = '';
  for (const f of readdirSync(src).filter(n => n.endsWith('.js')).sort()) {
    const t = readFileSync(join(src, f), 'utf8');
    js += '//@@ ' + f + '\n' + (full ? t : lightJs(t, f)) + '\n';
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
  writeFileSync(out, getCinderHtml(root, process.argv.includes('--full')), 'utf8');
  console.log(`built ${out} (${(statSync(out).size / 1024).toFixed(0)} KB)`);
}
