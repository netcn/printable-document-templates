import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const warnings = [];
const skip = new Set(['files', 'shell', 'assets', 'data', 'build', 'node_modules']);
const pages = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!skip.has(e.name)) walk(path.join(dir, e.name)); }
    else if (e.name.endsWith('.html')) pages.push(path.join(dir, e.name));
  }
}
walk(ROOT);
const titles = new Map();
function existsForUrl(u) {
  const clean = u.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(ROOT, 'index.html'));
  const rel = clean.replace(/^\//, '');
  const p = path.join(ROOT, rel);
  if (fs.existsSync(p) && fs.statSync(p).isFile()) return true;
  if (fs.existsSync(path.join(p, 'index.html'))) return true;
  return false;
}
for (const f of pages) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  if (rel === 'offline.html') continue;
  const s = fs.readFileSync(f, 'utf8');
  const title = (s.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
  if (!title) errors.push(`${rel}: missing title`);
  else {
    const key = title.trim();
    if (titles.has(key)) errors.push(`${rel}: duplicate title with ${titles.get(key)}`);
    else titles.set(key, rel);
  }
  if (!/<meta name="description" content="[^"]+"/.test(s)) errors.push(`${rel}: missing description`);
  if (!/<link rel="canonical" href="https:\/\/template\.netcn\.org/.test(s)) errors.push(`${rel}: bad canonical`);
  if (!/hreflang="zh-CN"/.test(s) || !/hreflang="en"/.test(s)) errors.push(`${rel}: missing hreflang`);
  if (/\b(undefined|NaN|\[object Object\])\b/.test(s)) errors.push(`${rel}: contains undefined/NaN`);
  for (const m of s.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const u = m[1];
    if (/^(https?:|mailto:|tel:|javascript:|data:|#)/.test(u)) continue;
    if (!u.startsWith('/')) continue;
    if (u === '/search-index.json' || u === '/manifest.webmanifest' || u === '/sw.js') {
      if (!existsForUrl(u)) errors.push(`${rel}: missing ${u}`);
      continue;
    }
    if (!existsForUrl(u)) errors.push(`${rel}: broken internal ${u}`);
  }
  if (rel.includes('/search/index.html')) {
    if (!/<meta name="robots" content="noindex"/.test(s)) errors.push(`${rel}: search page missing noindex`);
  }
}
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const m of sitemap.matchAll(/<loc>https:\/\/template\.netcn\.org([^<]*)<\/loc>/g)) {
  if (!existsForUrl(m[1] || '/')) errors.push(`sitemap: missing page ${m[1]}`);
}
console.log(JSON.stringify({ pages: pages.length, titles: titles.size, warnings, errors }, null, 2));
if (errors.length) process.exit(1);
