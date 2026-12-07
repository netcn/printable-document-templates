import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', p), 'utf8'));
const categories = read('categories.json').categories;
const templates = read('templates.json').templates;
const errors = [];
const cats = new Set(categories.map((c) => c.id));
const ids = new Set(), slugs = new Set();
for (const t of templates) {
  if (!t.id || ids.has(t.id)) errors.push('duplicate/missing id: ' + t.id);
  if (!t.slug || slugs.has(t.slug)) errors.push('duplicate/missing slug: ' + t.slug);
  ids.add(t.id); slugs.add(t.slug);
  if (!cats.has(t.category)) errors.push(`${t.id}: unknown category ${t.category}`);
  if (!t.zh || !t.en) errors.push(`${t.id}: missing zh/en title`);
  if (!t.desc || !t.desc.zh || !t.desc.en) errors.push(`${t.id}: missing desc`);
  if (!Array.isArray(t.faq) || t.faq.length < 3) errors.push(`${t.id}: need >=3 FAQ`);
  if (!Array.isArray(t.fields) || !t.fields.length) errors.push(`${t.id}: fields empty`);
  if (!t.contents || !t.contents.zh || !t.contents.en) errors.push(`${t.id}: contents missing`);
  if (!t.steps || !t.steps.zh || !t.steps.en) errors.push(`${t.id}: steps missing`);
  if (!Array.isArray(t.related)) errors.push(`${t.id}: related missing`);
  for (const r of t.related || []) if (!templates.some((x) => x.id === r)) errors.push(`${t.id}: related missing ${r}`);
  const formats = t.formats || ['pdf', 'html'];
  for (const lang of ['zh', 'en']) {
    for (const f of formats) {
      const rel = path.join('files', t.slug, lang + '.' + f);
      const file = path.join(ROOT, rel);
      if (!fs.existsSync(file)) { errors.push(`${t.id}: missing file ${rel}`); continue; }
      const size = fs.statSync(file).size;
      const min = f === 'pdf' ? 5000 : 2000;
      if (size < min) errors.push(`${t.id}: file too small ${rel} (${size})`);
      const buf = fs.readFileSync(file);
      if (f === 'pdf' && buf.slice(0, 5).toString() !== '%PDF-') errors.push(`${t.id}: invalid PDF ${rel}`);
      if (f === 'html' && !/<!doctype html>/i.test(buf.slice(0, 200).toString())) errors.push(`${t.id}: invalid HTML ${rel}`);
    }
    const prevRel = path.join('assets', 'previews', `${t.slug}-${lang}.png`);
    const prevFile = path.join(ROOT, prevRel);
    if (!fs.existsSync(prevFile)) {
      errors.push(`${t.id}: missing preview ${prevRel}（运行 node build/previews.mjs）`);
    } else {
      const size = fs.statSync(prevFile).size;
      if (size < 5000) errors.push(`${t.id}: preview too small ${prevRel} (${size})`);
      const buf = fs.readFileSync(prevFile);
      if (buf.slice(1, 4).toString() !== 'PNG') errors.push(`${t.id}: invalid preview ${prevRel}`);
    }
  }
}
for (const c of categories) {
  if (!c.id || !c.slug || !c.zh || !c.en) errors.push('bad category ' + JSON.stringify(c));
}
console.log(JSON.stringify({ templates: templates.length, categories: categories.length, errors }, null, 2));
if (errors.length) process.exit(1);
