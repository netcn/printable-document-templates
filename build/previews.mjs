/**
 * 生成模板卡片的真实预览图。
 *
 * 用法：在 template/ 目录执行
 *   node build/previews.mjs
 *
 * 依赖本机 Chrome / Chromium。生成结果写入 assets/previews/<slug>-<lang>.png。
 * 先跑 build.mjs 生成 files/<slug>/<lang>.html，再跑本脚本。
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const OUT = path.join(ROOT, 'assets', 'previews');
const templates = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'templates.json'), 'utf8')).templates;

function findChrome() {
  const candidates = [
    process.env.CHROME,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium'
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}
const CHROME = findChrome();
if (!CHROME) {
  console.error('找不到 Chrome。请设置 CHROME 环境变量指向 Chrome/Chromium。');
  process.exit(2);
}

fs.mkdirSync(OUT, { recursive: true });
const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'netcn-tpl-preview-'));
const port = 9366;
const proc = spawn(CHROME, [
  '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
  '--remote-debugging-port=' + port, '--user-data-dir=' + userDir, 'about:blank'
], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

try {
  let ready = false;
  for (let i = 0; i < 80; i++) {
    try { if ((await fetch('http://127.0.0.1:' + port + '/json/version')).ok) { ready = true; break; } } catch {}
    await sleep(250);
  }
  if (!ready) throw new Error('Chrome 远程调试端口未就绪');

  const target = await (await fetch('http://127.0.0.1:' + port + '/json/new?' + encodeURIComponent('about:blank'), { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  const pending = new Map();
  let nextId = 1;
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
  };
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  const send = (method, params = {}) => new Promise((res) => {
    const id = nextId++;
    pending.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Page.enable');
  await send('Runtime.enable');

  const rows = [];
  for (const t of templates) {
    const landscape = t.kind === 'timetable';
    await send('Emulation.setDeviceMetricsOverride', {
      width: landscape ? 1400 : 1200,
      height: landscape ? 1100 : 1400,
      deviceScaleFactor: 1,
      mobile: false
    });
    for (const lang of ['zh', 'en']) {
      const file = path.join(ROOT, 'files', t.slug, lang + '.html');
      if (!fs.existsSync(file)) throw new Error('缺少文档：' + file + '，请先运行 build/build.mjs');
      await send('Page.navigate', { url: 'file:///' + file.replace(/\\/g, '/') });
      await sleep(500);
      await send('Runtime.evaluate', { expression: 'document.fonts && document.fonts.ready', awaitPromise: true });
      await sleep(150);
      const rect = await send('Runtime.evaluate', {
        expression: `(() => {
          const el = document.querySelector('.doc');
          const r = el.getBoundingClientRect();
          return JSON.stringify({ x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height });
        })()`,
        returnByValue: true
      });
      const box = JSON.parse(rect.result.result.value);
      const shot = await send('Page.captureScreenshot', {
        format: 'png',
        captureBeyondViewport: true,
        clip: { x: box.x, y: box.y, width: box.width, height: box.height, scale: 1 }
      });
      const out = path.join(OUT, `${t.slug}-${lang}.png`);
      fs.writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
      rows.push({ slug: t.slug, lang, width: Math.round(box.width), height: Math.round(box.height), bytes: fs.statSync(out).size });
    }
  }
  console.log(JSON.stringify({ count: rows.length, out: path.relative(ROOT, OUT), rows }, null, 2));
  ws.close();
} finally {
  proc.kill();
  try { fs.rmSync(userDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
}
