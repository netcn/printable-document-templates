import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILD_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(BUILD_DIR, '..');
const SITE = 'https://res.netcn.org';
/* 版本常量唯一源：core/sites.json（批次 1 收编；改版本只改 sites.json） */
const SITE_CFG = JSON.parse(fs.readFileSync(path.resolve(ROOT, '../core/sites.json'), 'utf8'));
const ASSET = SITE_CFG.version;
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', p), 'utf8'));
const categories = read('categories.json').categories;
const templates = read('templates.json').templates;
templates.forEach((t) => { t.formats = t.formats || ['pdf', 'html']; });
const CAT = Object.fromEntries(categories.map((c) => [c.id, c]));
const TPL = Object.fromEntries(templates.map((t) => [t.id, t]));
const UPDATED = '2026-12-10';

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}
function isEn(lang) { return lang === 'en'; }
function L(obj, lang) { return obj && (obj[lang] != null ? obj[lang] : obj.zh) || ''; }
function url(lang, p = '') {
  const clean = String(p).replace(/^\/+|\/+$/g, '');
  const base = isEn(lang) ? '/en/' : '/';
  return base + (clean ? clean + '/' : '');
}
function abs(lang, p = '') { return SITE + url(lang, p); }
function write(rel, content) {
  const file = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf8');
}
function writePage(pagePath, html) {
  write(path.join(pagePath, 'index.html'), html);
}
function sizeOf(rel) {
  try { return fs.statSync(path.join(ROOT, rel)).size; } catch { return 0; }
}
function fmtSize(n) {
  if (!n) return '—';
  if (n < 1024) return n + ' B';
  if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
  return (n / 1024 / 1024).toFixed(1) + ' MB';
}
function labels(lang) {
  return isEn(lang) ? {
    site: 'Resources', tagline: 'Free resources. Download. Use.',
    nav: [['/', 'nav', 'Nav'], ['https://ask.netcn.org/', 'ask', 'Science Q&A'], ['https://quiz.netcn.org/', 'quiz', 'Brain Teasers'], ['https://tools.netcn.org/', 'tools', 'Tools'], ['/en/', 'template', 'Resources'], ['https://sky.netcn.org/', 'sky', 'Sky Watch'], ['https://game.netcn.org/', 'game', 'Games']],
    search: 'Search templates…', home: 'Home', all: 'All templates', license: 'License', about: 'About',
    terms: 'Terms', privacy: 'Privacy', legal: 'Legal',
    download: 'Download', quick: 'Quick download', preview: 'Preview', related: 'Related templates',
    free: 'Free · no signup', bilingual: 'Bilingual', print: 'Print-ready'
  } : {
    site: '素材库', tagline: '免费素材，直接下载，马上能用。',
    nav: [['/', 'nav', '导航'], ['https://ask.netcn.org/', 'ask', '科学问答'], ['https://quiz.netcn.org/', 'quiz', '头脑体操'], ['https://tools.netcn.org/', 'tools', '工具箱'], ['/', 'template', '素材库'], ['https://sky.netcn.org/', 'sky', '火烧云'], ['https://game.netcn.org/', 'game', '玩游戏']],
    search: '搜索模板，如 简历、发票、计划表…', home: '首页', all: '全部模板', license: '许可', about: '关于',
    terms: '使用条款', privacy: '隐私政策', legal: '法律条款',
    download: '下载', quick: '直接下载', preview: '预览', related: '相关模板',
    free: '免费 · 免登录', bilingual: '中英双语', print: '适合打印'
  };
}
function shell(lang) {
  const t = labels(lang);
  const isSelf = (k) => k === 'template' ? ' aria-current="page"' : '';
  const nav = t.nav.map(([href, k, text]) => `<a href="${href}" data-nc-to="${k}"${isSelf(k)}>${esc(text)}</a>`).join('');
  return `<nav class="nc-shell" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">
<a class="nc-brand" href="${url(lang)}" aria-label="${isEn(lang) ? 'Home' : '返回首页'}"><span class="nc-mk" aria-hidden="true"></span><span class="nc-brand-txt">${isEn(lang) ? 'Resources' : '素材库'}</span></a>
<nav class="nc-sw" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">${nav}</nav>
<form class="nc-search has-icon" action="${url(lang, 'search')}" method="get"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" name="q" placeholder="${esc(t.search)}" aria-label="${isEn(lang) ? 'Search' : '搜索'}"></form>
<div class="nc-tools"><button class="nc-tool" id="ncTheme" type="button" aria-label="${isEn(lang) ? 'Toggle theme' : '切换明暗'}">☾</button><button class="nc-tool" id="ncLang" type="button" aria-label="${isEn(lang) ? 'Switch language' : '切换语言'}">${isEn(lang) ? 'ZH' : 'EN'}</button></div>
</nav>`;
}
function footer(lang) {
  const t = labels(lang);
  const links = t.nav.map(([href, k, text]) => `<a href="${href}" data-nc-to="${k}"${k === 'template' ? ' aria-current="page"' : ''}>${esc(text)}</a>`).join('');
  return `<footer class="nc-foot"><nav class="nc-foot-nav" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">${links}</nav>
<span class="nc-foot-note">CC BY 4.0 · netcn.org</span>
<span class="tpl-foot-legal"><a href="${url(lang, 'license')}">${t.license}</a><a href="${url(lang, 'terms')}">${t.terms}</a><a href="${url(lang, 'privacy')}">${t.privacy}</a><a class="nc-foot-legal" href="https://netcn.org/disclaimer/">${isEn(lang) ? 'Disclaimer' : '免责声明'}</a></span>
<span class="nc-foot-site">${isEn(lang) ? 'Free · local' : '免费 · 本地下载'}</span></footer>`;
}
function head(lang, pagePath, title, desc, jsonld = []) {
  const canonical = abs(lang, pagePath);
  const other = isEn(lang) ? '' : 'en/';
  const otherPath = isEn(lang) ? String(pagePath).replace(/^en\//, '') : 'en/' + String(pagePath || '').replace(/^\/+/, '');
  const graph = [{ '@type': 'WebSite', name: isEn(lang) ? 'netcn Resources' : 'netcn 素材库', url: SITE, inLanguage: isEn(lang) ? 'en' : 'zh-CN' }].concat(jsonld);
  return `<!doctype html>
<html lang="${isEn(lang) ? 'en' : 'zh-CN'}" data-nc-lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="zh-CN" href="${SITE}${url('zh', pagePath.replace(/^en\//, ''))}">
<link rel="alternate" hreflang="en" href="${SITE}${url('en', pagePath.replace(/^en\//, ''))}">
<link rel="alternate" hreflang="x-default" href="${SITE}${url('zh', pagePath.replace(/^en\//, ''))}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:site_name" content="${isEn(lang) ? 'netcn Resources' : 'netcn 素材库'}">
<meta name="theme-color" content="#b45309">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="icon" href="/assets/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/shell/netcn-shell.css?v=${ASSET}">
<link rel="stylesheet" href="/shell/netcn-ui.css?v=${ASSET}">
<link rel="stylesheet" href="/assets/template.css?v=${ASSET}">
<script>try{localStorage.setItem('lang','${lang}');document.cookie='ncn_lang=${lang}; path=/; max-age=31536000; samesite=lax';}catch(e){}</script>
<script src="/shell/shell.js?v=${ASSET}" defer></script>
<script src="/assets/template.js?v=${ASSET}" defer></script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>
<body class="tpl-page">
${shell(lang)}
<main id="main">
`;
}
function foot(lang) {
  return `</main>${footer(lang)}</body></html>`;
}
function crumbs(lang, items) {
  return `<nav class="tpl-breadcrumb" aria-label="breadcrumb">${items.map(([p, text], i) => i === items.length - 1 ? `<span>${esc(text)}</span>` : `<a href="${url(lang, p)}">${esc(text)}</a><span>/</span>`).join('')}</nav>`;
}
function crumbLd(lang, items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([p, text], i) => ({ '@type': 'ListItem', position: i + 1, name: text, item: abs(lang, p) }))
  };
}
function faqLd(items, lang) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: L(f.q, lang), acceptedAnswer: { '@type': 'Answer', text: L(f.a, lang) } }))
  };
}
function tplCard(t, lang) {
  const name = L(t, lang);
  return `<a class="tpl-card" href="${url(lang, 't/' + t.slug)}">
<div class="tpl-card-prev"><span class="tpl-paper" aria-hidden="true"><i class="dark"></i><i></i><i class="short"></i><i></i><i class="amber"></i><i></i><i class="short"></i><i class="tiny"></i></span><img class="tpl-card-shot" src="/assets/previews/${t.slug}-${lang}.png" alt="${esc(name)} · ${isEn(lang) ? 'template preview' : '模板预览'}" width="794" height="1123" loading="lazy" decoding="async" onerror="this.remove()"><span class="tpl-card-peek">${isEn(lang) ? 'Preview' : '查看预览'}</span></div>
<div class="tpl-card-body"><h3>${esc(name)}</h3><p>${esc(L(t.desc, lang))}</p><div class="tpl-meta">${t.formats.map((f) => `<span class="tpl-tag">${f.toUpperCase()}</span>`).join('')}<span class="tpl-tag accent">${isEn(lang) ? 'Bilingual' : '中英双语'}</span></div></div></a>`;
}
function categoryCard(c, lang) {
  return `<a class="tpl-cat" href="${url(lang, c.slug)}"><b>${esc(L(c, lang))}</b><span>${esc(L(c.desc, lang))}</span></a>`;
}
function faqBlock(items, lang) {
  return `<div class="tpl-faq">${items.map((f) => `<details><summary>${esc(L(f.q, lang))}</summary><p>${esc(L(f.a, lang))}</p></details>`).join('')}</div>`;
}
function e404(lang) {
  return head(lang, '404', isEn(lang) ? 'Page not found · netcn Resources' : '页面不存在 · netcn 素材库', isEn(lang) ? 'The page you requested does not exist.' : '你访问的页面不存在。') +
    `<div class="tpl-prose"><h1>404</h1><p>${isEn(lang) ? 'This page does not exist. Try the resource library.' : '这个页面不存在，去素材库看看吧。'}</p><p><a class="tpl-btn primary" href="${url(lang)}">${isEn(lang) ? 'Back to home' : '返回素材库首页'}</a></p></div>` + foot(lang);
}

/* ---------- template document files ---------- */
const docCss = `@page{size:A4;margin:16mm}*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;color:#1c2330;line-height:1.55;font-size:10.5pt;background:#eef1f4}h1,h2,h3,p{margin:0}.doc{max-width:100%}@media screen{body{padding:24px 12px}.doc{width:210mm;min-height:297mm;margin:0 auto;padding:16mm;background:#fff;box-shadow:0 18px 50px rgba(15,23,42,.18)}body.landscape .doc{width:297mm;min-height:210mm}}@media screen and (max-width:820px){body{padding:0;background:#fff}.doc{width:100%;min-height:0;padding:clamp(18px,6vw,14mm);box-shadow:none}body.landscape .doc{width:100%;min-height:0}}@media print{body{background:#fff;padding:0}.doc{width:auto;min-height:0;padding:0;box-shadow:none;margin:0}}.top{display:flex;justify-content:space-between;gap:18px;border-bottom:2px solid #1f2937;padding-bottom:10px;margin-bottom:14px}.top h1{font-size:24pt;line-height:1.1;letter-spacing:-.03em}.top .sub{font-size:9pt;color:#5b6575;margin-top:4px}.contact{font-size:9pt;color:#4b5563;text-align:right;line-height:1.6}.sec{margin:13px 0}.sec h2{font-size:9.5pt;letter-spacing:.12em;text-transform:uppercase;color:#b45309;border-bottom:1px solid #e5e7eb;padding-bottom:4px;margin-bottom:7px}.sec p,.sec li{font-size:9.8pt;color:#374151}.sec ul{margin:0;padding-left:15px}.row{display:grid;grid-template-columns:1fr 90px;gap:12px;margin:7px 0}.row b{font-size:10pt}.row small{color:#6b7280;font-size:8.5pt}.muted{color:#6b7280}.lines .ln{height:20px;border-bottom:1px solid #e5e7eb}.meta{display:grid;grid-template-columns:1fr 1fr;gap:7px 16px;font-size:9pt;margin:10px 0}.meta div{border-bottom:1px solid #e5e7eb;padding:4px 0}.table{width:100%;border-collapse:collapse;font-size:9pt}.table th{background:#f6f1e8;color:#6b4b12;text-align:left;font-size:8.3pt;letter-spacing:.06em;text-transform:uppercase}.table th,.table td{border:1px solid #e5e7eb;padding:6px 7px;vertical-align:top}.check{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;font-size:9.3pt}.check div{display:flex;gap:6px;align-items:flex-start;padding:2px 0}.check i{width:10px;height:10px;border:1.2px solid #9ca3af;border-radius:2px;flex:0 0 auto;margin-top:2px}.week{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt}.week th,.week td{border:1px solid #dfe3e9;padding:5px;height:44px;vertical-align:top}.week th{background:#f6f1e8;color:#6b4b12;font-size:7.5pt;height:auto}.week td small{color:#9ca3af}.foot{margin-top:18px;border-top:1px solid #e5e7eb;padding-top:6px;font-size:7.5pt;color:#9ca3af;display:flex;justify-content:space-between}`;
function docHtml(title, lang, body, landscape = false) {
  return `<!doctype html><html lang="${isEn(lang) ? 'en' : 'zh-CN'}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${docCss}${landscape ? '@page{size:A4 landscape;margin:12mm}' : ''}</style></head><body class="${landscape ? 'landscape' : ''}"><div class="doc">${body}</div></body></html>`;
}
function renderDoc(t, lang) {
  const T = (zh, en) => isEn(lang) ? en : zh;
  const head = `<div class="top"><div><h1>${esc(L(t, lang))}</h1><div class="sub">${T('可直接替换占位内容 · A4', 'Replace the placeholders · A4')}</div></div><div class="contact">${T('姓名 / 职位', 'Your Name / Role')}<br>hello@example.com<br>+86 138 0000 0000<br>city, country</div></div>`;
  if (t.kind === 'resume' || t.kind === 'resume-en') {
    return docHtml(L(t, lang), lang, head + `
<div class="sec"><h2>${T('求职目标', 'Objective')}</h2><p>${T('一句话说明你想申请的岗位和你能带来的价值。', 'One sentence about the role you want and the value you bring.')}</p></div>
<div class="sec"><h2>${T('工作 / 实习经历', 'Experience')}</h2>
<div class="row"><div><b>${T('公司名称 · 职位', 'Company · Role')}</b><br><small>2023.06 – 至今 / 2023.06 – Present</small><p>${T('用动词开头写一条结果：做了什么、怎么做的、带来什么变化。', 'Start with a verb: what you did, how you did it and the result.')}</p></div><div class="muted">${T('城市', 'City')}</div></div>
<div class="row"><div><b>${T('公司名称 · 职位', 'Company · Role')}</b><br><small>2021.07 – 2023.05</small><p>${T('再写一条可量化的成果，例如效率提升、成本下降、用户增长。', 'Add another measurable result, such as faster delivery, lower cost or user growth.')}</p></div><div class="muted">${T('城市', 'City')}</div></div></div>
<div class="sec"><h2>${T('教育背景', 'Education')}</h2><div class="row"><div><b>${T('学校 · 专业 · 学历', 'University · Major · Degree')}</b><br><small>2017.09 – 2021.06</small></div><div class="muted">${T('城市', 'City')}</div></div></div>
<div class="sec"><h2>${T('技能与证书', 'Skills & Certificates')}</h2><p>${T('技能 1 · 技能 2 · 技能 3 · 语言 · 证书', 'Skill 1 · Skill 2 · Skill 3 · Languages · Certificates')}</p></div>
<div class="foot"><span>netcn ${T('模板', 'Templates')} · ${esc(t.slug)}</span><span>${T('仅供参考，请按实际情况修改', 'Edit before use')}</span></div>`);
  }
  if (t.kind === 'meeting') {
    return docHtml(L(t, lang), lang, head + `
<div class="meta"><div><b>${T('会议主题', 'Topic')}</b><br>${T('项目周会', 'Weekly project sync')}</div><div><b>${T('日期 / 时间', 'Date / Time')}</b><br>2026-12-07 10:00–10:45</div><div><b>${T('主持人', 'Facilitator')}</b><br>${T('姓名', 'Name')}</div><div><b>${T('参会人', 'Attendees')}</b><br>${T('姓名、姓名、姓名', 'Name, name, name')}</div></div>
<div class="sec"><h2>${T('议程', 'Agenda')}</h2><ul><li>${T('上周进展与阻塞', 'Progress and blockers')}</li><li>${T('本周优先事项', 'This week priorities')}</li><li>${T('需要决策的问题', 'Decisions needed')}</li></ul></div>
<div class="sec"><h2>${T('讨论要点', 'Discussion')}</h2><div class="lines"><div class="ln"></div><div class="ln"></div><div class="ln"></div></div></div>
<div class="sec"><h2>${T('决定', 'Decisions')}</h2><ul><li>${T('决定 1：……', 'Decision 1: …')}</li><li>${T('决定 2：……', 'Decision 2: …')}</li></ul></div>
<div class="sec"><h2>${T('行动项', 'Action items')}</h2><table class="table"><thead><tr><th>${T('事项', 'Item')}</th><th>${T('负责人', 'Owner')}</th><th>${T('截止日期', 'Due')}</th><th>${T('状态', 'Status')}</th></tr></thead><tbody><tr><td>${T('行动项 1', 'Action 1')}</td><td>${T('姓名', 'Name')}</td><td>2026-12-10</td><td>${T('未开始', 'Not started')}</td></tr><tr><td>${T('行动项 2', 'Action 2')}</td><td>${T('姓名', 'Name')}</td><td>2026-12-12</td><td>${T('进行中', 'In progress')}</td></tr></tbody></table></div>
<div class="foot"><span>netcn ${T('模板', 'Templates')} · ${esc(t.slug)}</span><span>${T('会后 5 分钟内补全负责人和截止日期', 'Complete owners and due dates within 5 minutes')}</span></div>`);
  }
  if (t.kind === 'weekly') {
    return docHtml(L(t, lang), lang, head + `
<div class="meta"><div><b>${T('周期', 'Period')}</b><br>2026-12-01 – 2026-12-07</div><div><b>${T('负责人', 'Owner')}</b><br>${T('姓名', 'Name')}</div></div>
<div class="sec"><h2>${T('本周完成', 'Completed this week')}</h2><ul><li>${T('结果 1：完成了什么，带来了什么变化。', 'Outcome 1: what was finished and what changed.')}</li><li>${T('结果 2：……', 'Outcome 2: …')}</li><li>${T('结果 3：……', 'Outcome 3: …')}</li></ul></div>
<div class="sec"><h2>${T('下周计划', 'Next week')}</h2><ul><li>${T('可交付 1：……', 'Deliverable 1: …')}</li><li>${T('可交付 2：……', 'Deliverable 2: …')}</li></ul></div>
<div class="sec"><h2>${T('风险与阻塞', 'Risks & blockers')}</h2><p>${T('只写真正需要关注的风险，以及它会影响什么。', 'Only list real risks and what they affect.')}</p></div>
<div class="sec"><h2>${T('需要支持', 'Support needed')}</h2><p>${T('需要谁、在什么时候、提供什么支持。', 'Who needs to help, by when and with what.')}</p></div>
<div class="foot"><span>netcn ${T('模板', 'Templates')} · ${esc(t.slug)}</span><span>${T('一页写完，细节放链接', 'One page; put details in links')}</span></div>`);
  }
  if (t.kind === 'budget') {
    const rows = [
      [T('收入', 'Income'), T('工资', 'Salary')], [T('收入', 'Income'), T('其他收入', 'Other income')],
      [T('固定支出', 'Fixed'), T('房租 / 房贷', 'Rent / mortgage')], [T('固定支出', 'Fixed'), T('水电网络', 'Utilities')],
      [T('可变支出', 'Variable'), T('餐饮', 'Food')], [T('可变支出', 'Variable'), T('交通', 'Transport')], [T('可变支出', 'Variable'), T('购物', 'Shopping')],
      [T('储蓄', 'Savings'), T('应急金', 'Emergency fund')], [T('储蓄', 'Savings'), T('投资', 'Investments')]
    ];
    return docHtml(L(t, lang), lang, head + `
<div class="meta"><div><b>${T('月份', 'Month')}</b><br>2026-12</div><div><b>${T('币种', 'Currency')}</b><br>CNY</div></div>
<div class="sec"><h2>${T('月度预算', 'Monthly budget')}</h2><table class="table"><thead><tr><th>${T('分组', 'Group')}</th><th>${T('项目', 'Item')}</th><th>${T('预算', 'Budget')}</th><th>${T('实际', 'Actual')}</th><th>${T('差额', 'Difference')}</th></tr></thead><tbody>${rows.map(([g, n]) => `<tr><td>${g}</td><td>${n}</td><td>0</td><td>0</td><td>0</td></tr>`).join('')}<tr><td colspan="2"><b>${T('结余', 'Balance')}</b></td><td colspan="3">0</td></tr></tbody></table></div>
<div class="sec"><h2>${T('备注', 'Notes')}</h2><div class="lines"><div class="ln"></div><div class="ln"></div></div></div>
<div class="foot"><span>netcn ${T('模板', 'Templates')} · ${esc(t.slug)}</span><span>${T('先储蓄，再消费', 'Save first, spend later')}</span></div>`);
  }
  if (t.kind === 'timetable') {
    const days = isEn(lang) ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] : ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    return docHtml(L(t, lang), lang, `<div class="top"><div><h1>${esc(L(t, lang))}</h1><div class="sub">${T('打印后手写，或直接修改 HTML', 'Print blank or edit the HTML')}</div></div><div class="contact">${T('姓名 / 学期', 'Name / Term')}</div></div>
<table class="week"><thead><tr><th style="width:70px">${T('时间', 'Time')}</th>${days.map((d) => `<th>${d}</th>`).join('')}</tr></thead><tbody>
${['08:00–10:00', '10:00–12:00', '14:00–16:00', '16:00–18:00', '19:00–21:00'].map((slot) => `<tr><th>${slot}</th>${days.map(() => `<td><small>${T('课程 / 地点', 'Course / room')}</small></td>`).join('')}</tr>`).join('')}
</tbody></table><div class="foot"><span>netcn ${T('模板', 'Templates')} · ${esc(t.slug)}</span><span>${T('A4 横向打印', 'Print A4 landscape')}</span></div>`, true);
  }
  if (t.kind === 'moving' || t.kind === 'packing') {
    const moving = t.kind === 'moving';
    const sections = moving ? [
      [T('提前四周', '4 weeks before'), [T('确定搬家日期和预算', 'Set date and budget'), T('比较搬家公司/租车', 'Compare movers or rental'), T('整理不用的物品', 'Declutter'), T('通知房东/续租或退租', 'Notify landlord'), T('预约网络/水电过户', 'Book utilities transfer')]],
      [T('提前一周', '1 week before'), [T('打包非日常用品', 'Pack non-essentials'), T('确认搬家车辆和电梯', 'Confirm truck and elevator'), T('准备随身箱', 'Prepare essentials box'), T('清洁旧居', 'Clean old home'), T('更新收货地址', 'Update delivery address')]],
      [T('当天', 'Moving day'), [T('检查水电读数', 'Take utility readings'), T('清点大件家具', 'Check large furniture'), T('保管钥匙和合同', 'Keep keys and lease'), T('拍照留证', 'Take photos'), T('支付尾款', 'Pay final balance')]],
      [T('入住后一周', '1 week after'), [T('检查损坏/缺少', 'Check damage or missing items'), T('完成地址变更', 'Finish address changes'), T('办理门禁/停车', 'Set up access and parking'), T('深度清洁', 'Deep clean'), T('退押金/结清账单', 'Deposit and final bills')]]
    ] : [
      [T('证件与票据', 'Documents'), [T('身份证/护照', 'ID / passport'), T('机票/车票', 'Tickets'), T('酒店确认单', 'Hotel confirmation'), T('保险单', 'Insurance'), T('现金/银行卡', 'Cash / cards')]],
      [T('衣物', 'Clothing'), [T('上衣', 'Tops'), T('裤子/裙子', 'Bottoms'), T('外套', 'Jacket'), T('内衣袜子', 'Underwear & socks'), T('鞋', 'Shoes')]],
      [T('电子', 'Electronics'), [T('手机/充电器', 'Phone & charger'), T('充电宝', 'Power bank'), T('转换插头', 'Adapter'), T('耳机', 'Headphones'), T('相机', 'Camera')]],
      [T('洗护与药品', 'Toiletries & medicine'), [T('牙刷/牙膏', 'Toothbrush & paste'), T('防晒', 'Sunscreen'), T('常用药', 'Medicine'), T('创可贴', 'Bandages'), T('眼镜/隐形', 'Glasses / contacts')]]
    ];
    return docHtml(L(t, lang), lang, `<div class="top"><div><h1>${esc(L(t, lang))}</h1><div class="sub">${moving ? T('按时间顺序勾选，避免漏事', 'Check in time order') : T('按分组勾选，出发前 24 小时复查', 'Check by group 24 hours before departure')}</div></div><div class="contact">${moving ? T('搬家日期 / 新旧地址', 'Moving date / addresses') : T('目的地 / 天数', 'Destination / days')}</div></div>
${sections.map(([title, items]) => `<div class="sec"><h2>${esc(title)}</h2><div class="check">${items.map((x) => `<div><i></i><span>${esc(x)}</span></div>`).join('')}</div></div>`).join('')}
<div class="foot"><span>netcn ${T('模板', 'Templates')} · ${esc(t.slug)}</span><span>${T('可打印，可手写', 'Printable and editable')}</span></div>`);
  }
  return docHtml(L(t, lang), lang, head);
}

/* ---------- build files ---------- */
for (const t of templates) {
  for (const lang of ['zh', 'en']) {
    write(path.join('files', t.slug, lang + '.html'), renderDoc(t, lang));
  }
}

/* ---------- build pages ---------- */
function homePage(lang) {
  const t = labels(lang);
  const featured = templates.slice(0, 6);
  const title = isEn(lang) ? 'Free Resources · Resumes, Office & Study Templates | netcn Resources' : '免费素材库 · 简历、办公、学习模板下载 | netcn 素材库';
  const desc = isEn(lang) ? 'Free, no-signup resume, office, finance, study and life templates. Download PDF or editable HTML, in Chinese and English.' : '免费、免登录的简历、办公、财务、学习和生活模板；提供 PDF 与可编辑 HTML，中英双语。';
  const ld = [{ '@type': 'CollectionPage', name: L({ zh: 'netcn 素材库', en: 'netcn Resources' }, lang), url: abs(lang), isFamilyFriendly: true }, {
    '@type': 'ItemList', itemListElement: featured.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(lang, 't/' + x.slug), name: L(x, lang) }))
  }];
  return head(lang, '', title, desc, ld) + `
<section class="tpl-hero">
  <div><span class="tpl-kicker">${isEn(lang) ? 'NETCN RESOURCES' : 'NETCN 素材库'}</span>
  <h1>${isEn(lang) ? 'Free resources.<br><em>Download. Use.</em>' : '免费素材，<br><em>下载就能用。</em>'}</h1>
  <p>${isEn(lang) ? 'Resumes, meeting notes, budgets, checklists and study plans. Clean, print-ready and bilingual. No signup, no email gate, no uploads.' : '简历、会议纪要、预算、清单和学习计划。版式干净、适合打印、中英双语；免登录、不要邮箱、不上传文件。'}</p>
  <div class="tpl-actions"><a class="tpl-btn primary" href="${url(lang, 'templates')}">${isEn(lang) ? 'Browse all templates' : '浏览全部模板'}</a><a class="tpl-btn" href="${url(lang, 'search')}">${isEn(lang) ? 'Search templates' : '搜索模板'}</a></div>
  <div class="tpl-stats"><div><b>${templates.length}</b><span>${isEn(lang) ? 'templates' : '个模板'}</span></div><div><b>${categories.length}</b><span>${isEn(lang) ? 'categories' : '个分类'}</span></div><div><b>${isEn(lang) ? 'ZH / EN' : '中 / 英'}</b><span>${isEn(lang) ? 'bilingual' : '双语'}</span></div><div><b>0</b><span>${isEn(lang) ? 'signup' : '注册'}</span></div></div></div>
  <div class="tpl-hero-stack" aria-hidden="true"><img class="tpl-hero-shot shot-back" src="/assets/previews/meeting-notes-${lang}.png" alt="" width="794" height="1123" loading="eager" decoding="async"><img class="tpl-hero-shot shot-mid" src="/assets/previews/monthly-budget-${lang}.png" alt="" width="794" height="1123" loading="eager" decoding="async"><img class="tpl-hero-shot shot-front" src="/assets/previews/simple-resume-${lang}.png" alt="" width="794" height="1123" loading="eager" decoding="async"><span class="tpl-badge-float">${isEn(lang) ? 'Free · no signup' : '免费 · 免登录'}</span></div>
</section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'Browse by category' : '按分类浏览'}</h2><p>${isEn(lang) ? 'Start from the job you need to do.' : '从你要完成的事情开始。'}</p></div><a href="${url(lang, 'templates')}">${isEn(lang) ? 'All templates →' : '全部模板 →'}</a></div><div class="tpl-cats">${categories.map((c) => categoryCard(c, lang)).join('')}</div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'Popular templates' : '热门模板'}</h2><p>${isEn(lang) ? 'Direct downloads, no email required.' : '直接下载，不需要邮箱。'}</p></div><a href="${url(lang, 'templates')}">${isEn(lang) ? 'View all →' : '查看全部 →'}</a></div><div class="tpl-grid">${featured.map((x) => tplCard(x, lang)).join('')}</div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'How it works' : '怎么用'}</h2><p>${isEn(lang) ? 'Three steps, no account.' : '三步完成，不需要账号。'}</p></div></div><div class="tpl-cats"><div class="tpl-cat"><b>01 · ${isEn(lang) ? 'Pick' : '选模板'}</b><span>${isEn(lang) ? 'Choose a template and preview it in the browser.' : '选一个模板，在浏览器里先预览。'}</span></div><div class="tpl-cat"><b>02 · ${isEn(lang) ? 'Download' : '下载'}</b><span>${isEn(lang) ? 'Download PDF or editable HTML directly.' : '直接下载 PDF 或可编辑 HTML。'}</span></div><div class="tpl-cat"><b>03 · ${isEn(lang) ? 'Make it yours' : '改成你的'}</b><span>${isEn(lang) ? 'Replace placeholders and print or share.' : '替换占位内容，打印或分享。'}</span></div></div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'Questions' : '常见问题'}</h2></div></div>${faqBlock([
    { q: { zh: '真的免费吗？', en: 'Is it really free?' }, a: { zh: '是。模板以 CC BY 4.0 发布，可免费用于个人和商业项目，也可以修改和再分发；但必须署名 netcn.org、链接许可，并说明是否修改。', en: 'Yes. Templates are licensed under CC BY 4.0: free for personal and commercial use, and you may modify and redistribute them with attribution, a link to the license, and an indication of changes.' } },
    { q: { zh: '需要注册或登录吗？', en: 'Do I need an account?' }, a: { zh: '不需要。下载是直接链接，不收集邮箱，也不需要上传任何文件。', en: 'No. Downloads are direct links. We do not collect email addresses or ask you to upload files.' } },
    { q: { zh: '可以编辑吗？', en: 'Can I edit them?' }, a: { zh: '可以。HTML 版可以直接在浏览器或编辑器里修改；PDF 适合直接打印。', en: 'Yes. Edit the HTML in a browser or editor; the PDF is ready to print.' } },
    { q: { zh: '为什么现在只有 PDF 和 HTML？', en: 'Why only PDF and HTML for now?' }, a: { zh: '首版先保证文件真实可用；DOCX/XLSX 会在后续批次补齐。', en: 'The first release focuses on files that work everywhere. DOCX/XLSX will follow in later batches.' } }
  ], lang)}</section>` + foot(lang);
}

function categoryPage(c, lang) {
  const list = templates.filter((t) => t.category === c.id);
  const title = `${L(c, lang)} · ${isEn(lang) ? 'free templates' : '免费模板'} | netcn ${isEn(lang) ? 'Resources' : '素材库'}`;
  const desc = L(c.desc, lang);
  return head(lang, c.slug, title, desc, [{ '@type': 'CollectionPage', name: L(c, lang), url: abs(lang, c.slug) }, crumbLd(lang, [['', labels(lang).home], [c.slug, L(c, lang)]])]) +
    crumbs(lang, [['', labels(lang).home], ['templates', labels(lang).all], [c.slug, L(c, lang)]]) +
    `<div class="tpl-detail-head"><h1>${esc(L(c, lang))}</h1><p>${esc(L(c.desc, lang))}</p></div><div class="tpl-grid">${list.map((t) => tplCard(t, lang)).join('')}</div>` + foot(lang);
}
function allPage(lang) {
  const t = labels(lang);
  return head(lang, 'templates', isEn(lang) ? 'All templates · netcn Resources' : '全部模板 · netcn 素材库', isEn(lang) ? 'All free templates by category.' : '按分类浏览全部免费模板。', [{ '@type': 'CollectionPage', name: t.all, url: abs(lang, 'templates') }]) +
    crumbs(lang, [['', t.home], ['templates', t.all]]) +
    `<div class="tpl-detail-head"><h1>${t.all}</h1><p>${isEn(lang) ? 'Every template is free, bilingual and available as PDF and HTML.' : '所有模板均免费、双语，并提供 PDF 与 HTML。'}</p></div>
<div class="tpl-form" style="margin-bottom:18px"><form action="${url(lang, 'search')}" method="get" style="display:flex;gap:8px;flex:1 1 260px"><input class="tpl-input" name="q" placeholder="${t.search}" aria-label="${t.search}"><button class="tpl-btn" type="submit">${isEn(lang) ? 'Search' : '搜索'}</button></form><a class="tpl-btn" href="${url(lang, 'templates')}">${t.all}</a></div>
${categories.map((c) => `<section class="tpl-section"><div class="tpl-section-head"><div><h2>${esc(L(c, lang))}</h2><p>${esc(L(c.desc, lang))}</p></div><a href="${url(lang, c.slug)}">${isEn(lang) ? 'Open category →' : '进入分类 →'}</a></div><div class="tpl-grid">${templates.filter((x) => x.category === c.id).map((x) => tplCard(x, lang)).join('')}</div></section>`).join('')}` + foot(lang);
}
function detailPage(t, lang) {
  const T = labels(lang);
  const c = CAT[t.category];
  const files = [];
  for (const f of t.formats) {
    const rel = path.join('files', t.slug, lang + '.' + f);
    files.push({ f, href: '/' + rel.split(path.sep).join('/'), size: sizeOf(rel) });
  }
  const ld = [{
    '@type': 'DigitalDocument', name: L(t, lang), description: L(t.desc, lang), url: abs(lang, 't/' + t.slug),
    inLanguage: isEn(lang) ? 'en' : 'zh-CN', isAccessibleForFree: true,
    encodingFormat: t.formats.map((f) => f === 'pdf' ? 'application/pdf' : 'text/html'),
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'CNY' }
  }, faqLd(t.faq, lang), crumbLd(lang, [['', T.home], ['templates', T.all], [c.slug, L(c, lang)], ['t/' + t.slug, L(t, lang)]])];
  return head(lang, 't/' + t.slug, `${L(t, lang)} · ${isEn(lang) ? 'free download' : '免费下载'} | netcn ${isEn(lang) ? 'Resources' : '素材库'}`, L(t.desc, lang), ld) +
    crumbs(lang, [['', T.home], ['templates', T.all], [c.slug, L(c, lang)], ['t/' + t.slug, L(t, lang)]]) +
    `<div class="tpl-detail-head"><div class="tpl-meta"><span class="tpl-tag accent">${esc(L(c, lang))}</span><span class="tpl-tag">${T.free}</span><span class="tpl-tag">${T.bilingual}</span><span class="tpl-tag">${T.print}</span></div><h1>${esc(L(t, lang))}</h1><p>${esc(L(t.desc, lang))}</p></div>
<div class="tpl-detail">
  <div class="tpl-preview"><div class="tpl-preview-bar"><i></i><i></i><i></i><span>${T.preview} · A4</span></div><iframe src="/files/${t.slug}/${lang}.html" title="${esc(L(t, lang))}" loading="lazy" sandbox></iframe></div>
  <div class="tpl-side">
    <div class="tpl-panel"><h2>${T.quick}</h2><p class="tpl-note">${isEn(lang) ? 'Direct download. No signup, no email, no uploads.' : '直接下载，免登录、不要邮箱、不上传文件。'}</p><div class="tpl-filelist">${files.map((x) => `<a class="tpl-file" href="${x.href}" download><span class="ic">${x.f === 'pdf' ? 'PDF' : 'HTML'}</span><span><b>${isEn(lang) ? 'Download' : '下载'} ${x.f.toUpperCase()}</b><br><small>${fmtSize(x.size)}</small></span><small>↓</small></a>`).join('')}</div></div>
    <div class="tpl-panel"><h2>${isEn(lang) ? 'What is inside' : '包含内容'}</h2><ul class="tpl-prose" style="margin:0;padding-left:18px">${L(t.contents, lang).map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="tpl-panel"><h2>${isEn(lang) ? 'Fields' : '字段'}</h2><ul class="tpl-prose" style="margin:0;padding-left:18px">${t.fields.map((x) => `<li>${esc(L(x, lang))}</li>`).join('')}</ul></div>
  </div>
</div>
<section class="tpl-section"><div class="tpl-prose"><h2>${isEn(lang) ? 'How to use' : '使用步骤'}</h2><ol>${L(t.steps, lang).map((x) => `<li>${esc(x)}</li>`).join('')}</ol><h3>${isEn(lang) ? 'Compatibility' : '兼容性'}</h3><p>${esc(L(t.compatibility, lang))}</p></div></section>
<section class="tpl-section"><div class="tpl-prose"><h2>${isEn(lang) ? 'FAQ' : '常见问题'}</h2>${faqBlock(t.faq, lang)}</div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${T.related}</h2></div></div><div class="tpl-grid">${t.related.map((id) => TPL[id]).filter(Boolean).map((x) => tplCard(x, lang)).join('')}</div></section>
<section class="tpl-section"><p class="tpl-note">${isEn(lang) ? 'License: CC BY 4.0. Free for personal and commercial use; you may modify and redistribute with credit to netcn.org and a link to the license. ' : '许可：CC BY 4.0。可免费用于个人和商业项目；可修改和再分发，但必须署名 netcn.org 并链接许可。'}<a href="${url(lang, 'license')}">${isEn(lang) ? 'Read the license' : '查看许可'}</a>${isEn(lang) ? ' · ' : ' · '}<a href="${url(lang, 'terms')}">${isEn(lang) ? 'Terms' : '使用条款'}</a>${isEn(lang) ? ' · ' : ' · '}<a href="${url(lang, 'privacy')}">${isEn(lang) ? 'Privacy' : '隐私政策'}</a></p></section>` + foot(lang);
}
function searchPage(lang) {
  const t = labels(lang);
  const html = head(lang, 'search', isEn(lang) ? 'Search templates · netcn Resources' : '搜索模板 · netcn 素材库', isEn(lang) ? 'Search free resume, office and study templates.' : '搜索免费简历、办公和学习模板。', []) +
    `<div class="tpl-detail-head"><h1>${isEn(lang) ? 'Search templates' : '搜索模板'}</h1><p>${isEn(lang) ? 'Type a name, format or use case.' : '输入名称、格式或用途。'}</p></div>
<div class="tpl-form" style="margin-bottom:16px"><input class="tpl-input" data-tpl-search placeholder="${t.search}" aria-label="${t.search}" autofocus><a class="tpl-btn" href="${url(lang, 'templates')}">${isEn(lang) ? 'Browse all' : '全部模板'}</a></div>
<div class="tpl-list" id="tplResults"></div><div class="tpl-empty" id="tplEmpty" hidden>${isEn(lang) ? 'No templates found. Try another word.' : '没有找到模板，换个关键词试试。'}</div>` + foot(lang);
  return html.replace('</head>', '<meta name="robots" content="noindex"></head>');
}
function licensePage(lang) {
  const t = labels(lang);
  return head(lang, 'license', isEn(lang) ? 'License · netcn Resources' : '许可 · netcn 素材库', isEn(lang) ? 'How you may use netcn resources.' : 'netcn 素材库的使用范围。', []) +
    crumbs(lang, [['', t.home], ['license', t.license]]) +
    `<div class="tpl-license"><div class="tpl-detail-head"><h1>${t.license}</h1><p>${isEn(lang) ? 'Free for personal and commercial use, including modifications and redistribution, with attribution.' : '可免费用于个人和商业项目，也允许修改和再分发，但必须署名。'}</p></div>
<div class="tpl-panel tpl-prose"><h2>${isEn(lang) ? 'You may' : '你可以'}</h2><ul><li>${isEn(lang) ? 'Use the templates for personal or commercial projects.' : '把模板用于个人或商业项目。'}</li><li>${isEn(lang) ? 'Edit, remix and build derivative works.' : '修改、混编和创作衍生作品。'}</li><li>${isEn(lang) ? 'Redistribute and share the templates or derivatives, including commercially.' : '再分发和分享模板或衍生作品，包括商业用途。'}</li><li>${isEn(lang) ? 'Print and share the finished documents.' : '打印和分享完成后的文档。'}</li></ul>
<h2>${isEn(lang) ? 'You must' : '你必须'}</h2><ul><li>${isEn(lang) ? 'Credit netcn.org with a visible link to https://res.netcn.org/.' : '以可见方式署名 netcn.org，并链接 https://res.netcn.org/。'}</li><li>${isEn(lang) ? 'Link to the CC BY 4.0 license and keep the attribution notice.' : '链接 CC BY 4.0 许可，并保留署名声明。'}</li><li>${isEn(lang) ? 'Indicate whether you changed the template.' : '说明你是否修改了模板。'}</li><li>${isEn(lang) ? 'Keep the original design attribution; do not claim the original template design as your own.' : '保留原始设计署名，不得声称原始模板设计是你原创。'}</li></ul>
<h2>${isEn(lang) ? 'You may not' : '你不可以'}</h2><ul><li>${isEn(lang) ? 'Use the netcn name or logo to endorse a product; trademark rights are not granted.' : '用 netcn 名称或标识为产品背书；本许可不授予商标权。'}</li><li>${isEn(lang) ? 'Remove attribution or misrepresent the origin of the templates.' : '移除署名或歪曲模板来源。'}</li></ul>
<h2>${isEn(lang) ? 'License' : '许可协议'}</h2><p>${isEn(lang) ? 'All original material on this site — templates, data, preview images, page text and source code — is licensed under ' : '本站的全部原创内容——模板、数据、预览图、页面文字与源代码——均采用 '}<a href="https://creativecommons.org/licenses/by/4.0/" rel="license">Creative Commons Attribution 4.0 International (CC BY 4.0)</a>${isEn(lang) ? '.' : '。'}</p>
<p><b>${isEn(lang) ? 'Attribution example' : '署名示例'}:</b> ${isEn(lang) ? '“Based on netcn Resources (https://res.netcn.org/), licensed under CC BY 4.0. Changes were made.”' : '“基于 netcn 素材库（https://res.netcn.org/），采用 CC BY 4.0 许可。已作修改。”'}</p>
<h2>${isEn(lang) ? 'No professional advice' : '不构成专业建议'}</h2><p>${isEn(lang) ? 'Templates are general-purpose documents, not legal, tax, medical or financial advice.' : '模板是通用文档，不构成法律、税务、医疗或财务建议。'}</p>
<h2>${isEn(lang) ? 'Privacy' : '隐私'}</h2><p>${isEn(lang) ? 'No account, no uploads, no email gate. Downloads are static files.' : '不需要账号、不上传文件、不要求邮箱；下载的是静态文件。'}</p>
<h2>${isEn(lang) ? 'Terms and privacy' : '条款与隐私'}</h2><p>${isEn(lang) ? 'Use of the templates is also subject to our ' : '使用模板还受我们的 '}<a href="${url(lang, 'terms')}">${isEn(lang) ? 'Terms of use' : '使用条款'}</a>${isEn(lang) ? ' and ' : ' 与 '}<a href="${url(lang, 'privacy')}">${isEn(lang) ? 'Privacy policy' : '隐私政策'}</a>${isEn(lang) ? '.' : ' 约束。'}</p></div></div>` + foot(lang);
}
function legalPage(lang, pagePath, title, desc, sections) {
  const t = labels(lang);
  const crumbText = pagePath === 'terms' ? t.terms : t.privacy;
  return head(lang, pagePath, title, desc, []) +
    crumbs(lang, [['', t.home], [pagePath, crumbText]]) +
    `<div class="tpl-license"><div class="tpl-detail-head"><h1>${esc(crumbText)}</h1><p class="tpl-legal-meta">${isEn(lang) ? 'Last updated: 2026-12-10 · Applies to res.netcn.org and netcn resource downloads' : '最后更新：2026-12-10 · 适用于 res.netcn.org 及 netcn 素材下载'}</p></div>
<div class="tpl-panel tpl-prose tpl-legal">${sections.map(([h, body]) => `<h2>${h}</h2>${body}`).join('')}
<p class="tpl-legal-note">${isEn(lang) ? 'This page is a general site policy, not legal advice. If you need advice for a specific situation, consult a qualified professional.' : '本页为一般性站点政策，不构成法律意见。如你需要针对具体情况的建议，请咨询有资质的专业人士。'}</p></div></div>` + foot(lang);
}
function termsPage(lang) {
  const T = (zh, en) => isEn(lang) ? en : zh;
  const sections = [
    [T('一、服务说明与接受', '1. Service and acceptance'), T(
      `<p>netcn 素材库（res.netcn.org）提供免费、免登录的静态素材浏览与下载服务。本站不要求注册，不收集邮箱，不接收用户上传的文件。</p><p>访问或使用本站，即表示你已阅读、理解并同意本条款。如果你不同意其中任何内容，请停止使用本站。</p>`,
      `<p>netcn Resources (res.netcn.org) is a free, no-signup library of static materials. We do not require an account, collect email addresses, or accept user file uploads.</p><p>By accessing or using this site, you confirm that you have read, understood and agree to these terms. If you do not agree, please stop using the site.</p>`
    )],
    [T('二、模板许可', '2. Template license'), T(
      `<p>本站的模板、数据、预览图、页面文字与源代码以 Creative Commons Attribution 4.0 International（CC BY 4.0）发布：你可以免费用于个人和商业项目，也可以修改、转售、再分发和创作衍生作品，但必须署名 netcn.org、链接 https://res.netcn.org/ 和 CC BY 4.0 许可，并说明是否修改。不得使用 netcn 名称或标识为产品背书，不得移除署名或声称原始设计是你原创。完整说明见<a href="${url(lang, 'license')}">许可页</a>。</p><p>如果你将模板用于客户项目，你仍需对最终文档的内容、合法性和准确性负责。</p>`,
      `<p>All original material on this site — templates, data, preview images, page text and source code — is licensed under Creative Commons Attribution 4.0 International (CC BY 4.0): you may use it for personal and commercial projects, modify it, sell it, redistribute it and build derivative works, provided you credit netcn.org, link to https://res.netcn.org/ and the CC BY 4.0 license, and indicate whether changes were made. You may not use the netcn name or logo to endorse a product, remove attribution, or claim the original design as your own. See the <a href="${url(lang, 'license')}">license page</a> for details.</p><p>If you use a template in client work, you remain responsible for the content, legality and accuracy of the final document.</p>`
    )],
    [T('三、用户责任', '3. Your responsibilities'), T(
      `<p>你应在使用前检查并修改模板中的占位内容、数字、日期、联系方式、条款和格式，确保最终文档真实、准确、完整，并符合适用的法律、法规、行业规范和第三方要求。</p><p>不得利用本站或模板从事违法、欺诈、虚假招聘、伪造证件、侵犯他人权益或其他不当行为。因你修改、发布、提交或使用最终文档产生的责任，由你自行承担。</p>`,
      `<p>Before use, you must review and replace placeholders, numbers, dates, contact details, clauses and formatting so that the final document is accurate, complete and compliant with applicable laws, regulations, industry rules and third-party requirements.</p><p>You may not use this site or the templates for illegal activity, fraud, fake recruitment, document forgery, infringement or other improper purposes. You are responsible for any consequences of editing, publishing, submitting or using the final document.</p>`
    )],
    [T('四、不构成专业建议', '4. No professional advice'), T(
      `<p>模板是通用文档范例，不构成法律、税务、医疗、财务、投资、就业、移民或其他专业建议。简历模板不保证面试或录用结果；预算、财务和计算类模板不构成财务或投资建议；任何涉及合同、条款或权利义务的模板都应由合格专业人士审核后再使用。</p>`,
      `<p>Templates are general-purpose document examples. They are not legal, tax, medical, financial, investment, employment, immigration or other professional advice. Resume templates do not guarantee interviews or job offers; budget and finance templates are not financial or investment advice; any template involving contracts, clauses or legal rights should be reviewed by a qualified professional before use.</p>`
    )],
    [T('五、文件兼容性与使用风险', '5. Files, compatibility and risk'), T(
      `<p>本站提供 PDF 和 HTML 文件。不同浏览器、PDF 阅读器、打印机、纸张、字体和操作系统可能导致排版、分页、字体替换或打印边距差异。你应在正式使用前自行预览、打印测试并检查文件完整性。</p><p>本站会尽力生成可用文件，但不对任何设备、软件、打印机或第三方平台的兼容性作出保证。我们不会故意在文件中放置恶意代码，但无法保证你的软件或网络环境绝对安全；下载后请自行评估并按需进行安全检查。下载和使用文件的决定及风险由你自行承担。</p>`,
      `<p>We provide PDF and HTML files. Different browsers, PDF readers, printers, paper sizes, fonts and operating systems may cause differences in layout, pagination, font substitution or print margins. You should preview, test-print and check file integrity before formal use.</p><p>We try to generate usable files but do not guarantee compatibility with any device, software, printer or third-party platform. We do not intentionally place malicious code in the files, but we cannot guarantee that your software or network environment is absolutely secure; assess and, if needed, scan downloaded files. You download and use the files at your own risk.</p>`
    )],
    [T('六、知识产权与权利通知', '6. Intellectual property and notices'), T(
      `<p>本站的模板设计、页面设计、原创文字和自有图形，其权利归本站运营者或相应权利人所有。第三方名称、商标、标识和内容归各自权利人所有，本站不声称与其存在授权、合作或关联关系。</p><p>如你认为本站内容侵犯你的合法权益，请通过<a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">公开反馈渠道</a>提交具体网址、权属证明和处理要求。我们收到有效通知并核实后，将依法及时处理。</p>`,
      `<p>The template designs, page designs, original text and original graphics on this site are owned by the site operator or the relevant rights holders. Third-party names, trademarks, logos and content belong to their respective owners; we do not claim any authorization, partnership or affiliation.</p><p>If you believe that content on this site infringes your rights, please use the <a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">public feedback channel</a> and provide the specific URL, proof of ownership and your request. We will review valid notices and take appropriate action.</p>`
    )],
    [T('七、第三方链接与服务', '7. Third-party links and services'), T(
      `<p>本站可能链接到 netcn 站群的其他站点或第三方网站。第三方网站的内容、服务、隐私政策、安全性和可用性由该第三方负责，本站不作保证，也不承担因你访问或使用第三方网站产生的责任。</p>`,
      `<p>This site may link to other netcn sites or third-party websites. Third-party content, services, privacy policies, security and availability are the responsibility of that third party. We make no warranty and are not responsible for your access to or use of third-party sites.</p>`
    )],
    [T('八、责任限制', '8. Limitation of liability'), T(
      `<p>本站按“现状”和“现有”基础提供，不保证不间断、无错误、完全安全或适合特定用途。在法律允许的最大范围内，本站不对因使用或无法使用本站、下载或使用模板、依赖模板内容、文件兼容性问题或第三方服务中断等产生的任何直接、间接、附带、特殊或后果性损失承担责任。</p><p>若适用法律不允许上述全部限制，则本站责任以法律允许的最低限度为限；本条不排除或限制依法不能排除或限制的责任。</p>`,
      `<p>The site is provided on an “as is” and “as available” basis. We do not warrant that it will be uninterrupted, error-free, completely secure or fit for a particular purpose. To the maximum extent permitted by law, we are not liable for any direct, indirect, incidental, special or consequential loss arising from your use of or inability to use the site, downloading or using templates, reliance on template content, file compatibility issues or third-party service interruptions.</p><p>If applicable law does not allow all of these limitations, our liability is limited to the minimum permitted by law. Nothing in these terms excludes or limits liability that cannot legally be excluded or limited.</p>`
    )],
    [T('九、服务变更与终止', '9. Changes and availability'), T(
      `<p>本站可根据运营、法律或技术需要，随时增加、修改、下架或停止部分模板、页面或功能，恕不另行通知。因服务变更、暂停或终止产生的不便或损失，本站不承担责任。</p>`,
      `<p>We may add, modify, remove or discontinue templates, pages or features at any time for operational, legal or technical reasons without prior notice. We are not liable for any inconvenience or loss resulting from such changes, suspension or discontinuation.</p>`
    )],
    [T('十、未成年人', '10. Minors'), T(
      `<p>本站不是专门面向未成年人的服务。未成年人应在监护人指导下使用本站和模板；监护人应对未成年人的使用行为进行指导，并对最终文档的内容和用途负责。</p>`,
      `<p>This site is not specifically directed to minors. Minors should use the site and templates under the guidance of a parent or guardian, who is responsible for supervising use and for the content and purpose of the final document.</p>`
    )],
    [T('十一、适用法律与争议解决', '11. Governing law and disputes'), T(
      `<p>本条款适用中华人民共和国法律（不含冲突法规则）。因本站产生的争议，双方应先行友好协商；协商不成的，提交本站运营者所在地有管辖权的人民法院处理。你从其他司法辖区访问本站时，应自行确保遵守当地法律。</p>`,
      `<p>These terms are governed by the laws of the People's Republic of China, excluding conflict-of-law rules. Disputes arising from this site should first be resolved through friendly negotiation; if negotiation fails, they will be submitted to the competent court at the site operator's location. If you access the site from another jurisdiction, you are responsible for complying with local law.</p>`
    )],
    [T('十二、联系我们', '12. Contact'), T(
      `<p>如对本条款有疑问，或需要提交权利通知、纠错或安全反馈，请通过<a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">netcn 公开反馈渠道</a>联系。请勿在公开反馈中提交身份证件、联系方式等敏感个人信息。</p>`,
      `<p>For questions about these terms, rights notices, corrections or security reports, please use the <a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">netcn public feedback channel</a>. Do not post ID documents, contact details or other sensitive personal information in public feedback.</p>`
    )]
  ];
  return legalPage(lang, 'terms', isEn(lang) ? 'Terms of use · netcn Resources' : '使用条款 · netcn 素材库', isEn(lang) ? 'Terms for using netcn Resources: license, responsibilities, disclaimers and liability.' : 'netcn 素材库的使用条款：许可、用户责任、免责声明与责任限制。', sections);
}
function privacyPage(lang) {
  const T = (zh, en) => isEn(lang) ? en : zh;
  const sections = [
    [T('一、适用范围', '1. Scope'), T(
      `<p>本政策适用于 netcn.org 及其子域名，包括 ask.netcn.org、quiz.netcn.org、game.netcn.org、sky.netcn.org、tools.netcn.org 和 res.netcn.org。不同站点的功能不同，但都遵循本政策所述的最小化原则。</p>`,
      `<p>This policy applies to netcn.org and its subdomains, including ask.netcn.org, quiz.netcn.org, game.netcn.org, sky.netcn.org, tools.netcn.org and res.netcn.org. The sites have different functions but follow the same data-minimization principles described here.</p>`
    )],
    [T('二、我们不收集什么', '2. What we do not collect'), T(
      `<p>本站不要求注册，不收集姓名、邮箱、电话、支付信息或身份证件，不建立用户账号，也不接收用户上传的文件。模板下载是静态文件直链，不要求留下邮箱。</p><p>工具站的单位换算、日期、文本、图片和 PDF 处理在浏览器本地完成；文件内容不会发送到本站服务器。</p>`,
      `<p>We do not require registration, collect names, email addresses, phone numbers, payment details or identity documents, create user accounts, or accept user file uploads. Template downloads are direct static links and do not require an email address.</p><p>Unit, date, text, image and PDF tools run locally in your browser. File contents are not sent to our servers.</p>`
    )],
    [T('三、本地存储与 Cookie', '3. Local storage and cookies'), T(
      `<p>为记住主题、语言和部分工具设置，本站使用浏览器 localStorage 和少量第一方 Cookie（如 ncn_theme、ncn_lang）。游戏进度、工具偏好等也只保存在你的设备上。这些信息通常不包含可识别个人身份的内容。</p><p>你可以通过浏览器设置清除 Cookie 和 localStorage；清除后主题、语言或进度偏好可能重置，但不影响核心功能。</p>`,
      `<p>To remember theme, language and some tool settings, we use browser localStorage and a small number of first-party cookies such as ncn_theme and ncn_lang. Game progress and tool preferences are also stored only on your device. This information generally does not contain personally identifying content.</p><p>You can clear cookies and localStorage through your browser settings. Doing so may reset theme, language or progress preferences but does not affect core functionality.</p>`
    )],
    [T('四、服务器日志', '4. Server logs'), T(
      `<p>本站托管在 GitHub Pages。托管服务商可能按运维和安全需要记录常规访问日志，例如 IP 地址、访问时间、请求路径、浏览器类型和来源页面，用于安全防护、故障排查和站点维护。我们不会将这些日志用于广告画像或出售给第三方。</p><p>托管服务商可能在不同国家和地区处理这些日志，适用其自身隐私政策。</p>`,
      `<p>This site is hosted on GitHub Pages. The hosting provider may keep standard access logs for operational and security purposes, such as IP address, time, request path, browser type and referrer, for security, troubleshooting and site maintenance. We do not use these logs for advertising profiles or sell them to third parties.</p><p>The hosting provider may process these logs in different countries and regions under its own privacy policy.</p>`
    )],
    [T('五、第三方请求', '5. Third-party requests'), T(
      `<p>部分功能需要浏览器直接请求第三方公开服务：火烧云会请求天气、云量和定位服务（如 Open-Meteo、met.no 和 IP 定位服务）；工具站的汇率功能会请求公开汇率数据源。这些请求会向相应服务商传输你的 IP 地址、大致位置或查询参数，但不包含你在本地处理的文件内容。</p><p>第三方服务对数据的处理适用其自身隐私政策。你可以通过浏览器或网络设置阻止这些请求，但相关实时数据功能可能无法使用。</p>`,
      `<p>Some features make direct browser requests to public third-party services: Sky Watch requests weather, cloud and geolocation services (such as Open-Meteo, met.no and IP geolocation); Tools currency features request public exchange-rate sources. These requests send your IP address, approximate location or query parameters to those providers, but not the contents of files processed locally.</p><p>Third-party data handling is governed by their own privacy policies. You can block these requests through your browser or network settings, but live-data features may then be unavailable.</p>`
    )],
    [T('六、模板下载', '6. Template downloads'), T(
      `<p>模板文件由本站静态托管。下载时，托管服务商可能像处理普通网页请求一样记录访问日志；本站不要求邮箱、不设置下载次数限制，也不会把下载行为与你的身份关联。</p>`,
      `<p>Template files are hosted statically. When you download, the hosting provider may record access logs like any normal web request; we do not require an email, impose download limits, or link downloads to your identity.</p>`
    )],
    [T('七、广告与统计', '7. Advertising and analytics'), T(
      `<p>当前版本未接入第三方广告脚本或第三方访问统计脚本。如未来接入广告或隐私友好统计，我们会更新本政策，并在需要时提供相应的告知或选择机制。</p>`,
      `<p>The current version does not include third-party advertising scripts or third-party analytics scripts. If we add advertising or privacy-friendly analytics in the future, we will update this policy and provide appropriate notice or choices where required.</p>`
    )],
    [T('八、儿童隐私', '8. Children’s privacy'), T(
      `<p>本站不是专门面向儿童的服务，也不会有意收集儿童的个人信息。未成年人应在监护人指导下使用本站；如监护人认为未成年人向我们提供了个人信息，请通过公开反馈渠道联系，我们会协助处理。</p>`,
      `<p>This site is not specifically directed to children and does not knowingly collect children’s personal information. Minors should use the site under guardian guidance. If a guardian believes a child has provided personal information to us, please contact us through the public feedback channel and we will help address it.</p>`
    )],
    [T('九、数据安全', '9. Security'), T(
      `<p>本站通过 HTTPS 提供页面和下载，并尽量减少数据收集。但任何互联网传输和静态托管都无法保证绝对安全；请在使用公共设备后清除浏览数据，并自行评估下载文件的风险。</p>`,
      `<p>We serve pages and downloads over HTTPS and minimize data collection. However, no internet transmission or static hosting can be guaranteed absolutely secure. Clear browser data when using a shared device and assess downloaded files at your own risk.</p>`
    )],
    [T('十、你的选择', '10. Your choices'), T(
      `<p>你可以清除本站的 Cookie 和 localStorage、阻止第三方请求、使用隐私模式或调整浏览器隐私设置。由于本站不建立账号，通常不存在需要注销的账号数据。</p><p>如你所在司法辖区赋予你访问、更正、删除、限制或反对处理个人信息的权利，可通过下方公开反馈渠道提出；我们会根据适用法律和实际数据情况处理。</p>`,
      `<p>You can clear our cookies and localStorage, block third-party requests, use private browsing or adjust browser privacy settings. Because we do not create accounts, there is normally no account data to delete.</p><p>If your jurisdiction gives you rights to access, correct, delete, restrict or object to the processing of personal information, you may contact us through the public feedback channel below; we will respond according to applicable law and the data we actually hold.</p>`
    )],
    [T('十一、政策更新', '11. Changes'), T(
      `<p>我们可能根据功能、法律或监管变化更新本政策。更新后的版本在本页公布，自公布之日起生效；重大变化会在合理范围内提示。</p>`,
      `<p>We may update this policy as features, laws or regulations change. The updated version will be published on this page and takes effect when published; we will provide reasonable notice of significant changes.</p>`
    )],
    [T('十二、联系我们', '12. Contact'), T(
      `<p>如对本政策有疑问，或希望行使与个人信息相关的权利，请通过<a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">netcn 公开反馈渠道</a>联系。请勿在公开反馈中提交敏感个人信息。</p>`,
      `<p>For questions about this policy or to exercise privacy-related rights, please use the <a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">netcn public feedback channel</a>. Do not post sensitive personal information in public feedback.</p>`
    )]
  ];
  return legalPage(lang, 'privacy', isEn(lang) ? 'Privacy policy · netcn Resources' : '隐私政策 · netcn 素材库', isEn(lang) ? 'How netcn Resources handles data: local storage, hosting logs, third-party requests and your choices.' : 'netcn 素材库如何处理数据：本地存储、托管日志、第三方请求与你的选择。', sections);
}
function aboutPage(lang) {
  const t = labels(lang);
  return head(lang, 'about', isEn(lang) ? 'About · netcn Resources' : '关于 · netcn 素材库', isEn(lang) ? 'What netcn Resources is and how the files are made.' : 'netcn 素材库是什么，以及文件是怎么制作的。', []) +
    crumbs(lang, [['', t.home], ['about', t.about]]) +
    `<div class="tpl-license"><div class="tpl-detail-head"><h1>${isEn(lang) ? 'About netcn Resources' : '关于 netcn 素材库'}</h1><p>${isEn(lang) ? 'A small, free resource library. No signup, no uploads, no dark patterns.' : '一个免费的小型素材库；免登录、不上传、不玩套路。'}</p></div>
<div class="tpl-panel tpl-prose"><h2>${isEn(lang) ? 'Why' : '为什么做'}</h2><p>${isEn(lang) ? 'Most template sites gate downloads behind email or accounts. We wanted a clean library where you can preview, download and use a file in under a minute.' : '很多模板站用邮箱或账号挡住下载。我们想做一个干净的素材库：预览、下载、使用，一分钟内完成。'}</p>
<h2>${isEn(lang) ? 'How the files are made' : '文件怎么制作'}</h2><p>${isEn(lang) ? 'Templates are written as HTML/CSS, rendered to PDF, and checked for links and file integrity. No third-party template files are redistributed.' : '模板以 HTML/CSS 编写，渲染为 PDF，并检查链接与文件完整性；不分发第三方模板文件。'}</p>
<h2>${isEn(lang) ? 'Contact' : '联系'}</h2><p>${isEn(lang) ? 'For corrections, rights notices or suggestions, use the ' : '如需纠错、权利通知或建议，请通过 '}<a href="https://github.com/netcn/curated-web-directory/issues" rel="noopener">${isEn(lang) ? 'netcn public feedback channel' : 'netcn 公开反馈渠道'}</a>${isEn(lang) ? '. Do not post sensitive personal information in public.' : '。请勿在公开渠道提交敏感个人信息。'}</p>
<h2>${isEn(lang) ? 'Legal' : '法律条款'}</h2><p>${isEn(lang) ? 'Read the ' : '请阅读 '}<a href="${url(lang, 'license')}">${isEn(lang) ? 'license' : '许可'}</a>${isEn(lang) ? ', ' : '、'}<a href="${url(lang, 'terms')}">${isEn(lang) ? 'terms of use' : '使用条款'}</a>${isEn(lang) ? ' and ' : ' 与 '}<a href="${url(lang, 'privacy')}">${isEn(lang) ? 'privacy policy' : '隐私政策'}</a>${isEn(lang) ? '.' : '。'}</p></div></div>` + foot(lang);
}

for (const lang of ['zh', 'en']) {
  writePage(path.join(isEn(lang) ? 'en' : '', ''), homePage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'templates'), allPage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'search'), searchPage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'license'), licensePage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'terms'), termsPage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'privacy'), privacyPage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'about'), aboutPage(lang));
  for (const c of categories) writePage(path.join(isEn(lang) ? 'en' : '', c.slug), categoryPage(c, lang));
  for (const t of templates) writePage(path.join(isEn(lang) ? 'en' : '', 't', t.slug), detailPage(t, lang));
}
write('404.html', e404('zh'));

/* search index */
const searchIndex = {
  updated: UPDATED,
  items: templates.map((t, i) => ({
    slug: t.slug, zh: L(t, 'zh'), en: L(t, 'en'), aliases: t.aliases || [], desc: t.desc,
    url: { zh: url('zh', 't/' + t.slug), en: url('en', 't/' + t.slug) },
    formats: t.formats, rank: i + 1
  }))
};
write('search-index.json', JSON.stringify(searchIndex));

/* sitemap */
const urls = [];
for (const lang of ['zh', 'en']) {
  const base = isEn(lang) ? '/en/' : '/';
  urls.push(base);
  for (const p of ['templates', 'license', 'terms', 'privacy', 'about'].concat(categories.map((c) => c.slug), templates.map((t) => 't/' + t.slug))) urls.push(base + p + '/');
}
const today = '2026-12-10';
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('llms.txt', `# netcn 素材库 / netcn Resources\n\n> 免费、免登录、可直接下载的原创素材库；当前内容线为模板，中英双语，PDF + HTML。\n\n## 模板\n${templates.map((t) => `- ${L(t, 'zh')} / ${L(t, 'en')}: ${SITE}${url('zh', 't/' + t.slug)}`).join('\n')}\n\n## 许可\n模板、数据、预览图与源代码均采用 CC BY 4.0：可免费商用、可修改和再分发，但必须署名 netcn.org 并链接许可。\n\n## 法律\n使用条款: ${SITE}/terms/\n隐私政策: ${SITE}/privacy/\n许可: ${SITE}/license/\n`);

/* PWA */
write('manifest.webmanifest', JSON.stringify({
  name: 'netcn 素材库 · 免费素材下载', short_name: 'netcn 素材',
  description: '免费、免登录的简历、办公、学习模板，中英双语。',
  start_url: '/', scope: '/', display: 'standalone',
  background_color: '#05080d', theme_color: '#b45309',
  icons: [{ src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' }]
}, null, 2));
write('sw.js', `const CACHE='free-resources-${ASSET}';
const CORE=['/','/en/','/templates/','/search/','/license/','/terms/','/privacy/','/assets/template.css?v=${ASSET}','/assets/template.js?v=${ASSET}','/shell/netcn-shell.css?v=${ASSET}','/shell/netcn-ui.css?v=${ASSET}','/shell/shell.js?v=${ASSET}','/manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});return res;}).catch(()=>caches.match('/offline.html'))));});
`);
write('offline.html', `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>离线 · netcn 素材库</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#05080d;color:#e9eff6;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;text-align:center;padding:24px}a{display:inline-block;margin-top:14px;padding:10px 16px;border-radius:10px;background:#fbbf24;color:#1a1205;text-decoration:none;font-weight:800}p{color:#98a6b7;line-height:1.7}</style></head><body><div><h1>暂时离线</h1><p>netcn 素材库需要网络才能加载新页面；已缓存的首页仍可打开。</p><a href="/">回到首页</a></div></body></html>`);

console.log(JSON.stringify({ templates: templates.length, categories: categories.length, pages: urls.length, files: templates.length * 2 }, null, 2));
