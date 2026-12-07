import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BUILD_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(BUILD_DIR, '..');
const SITE = 'https://template.netcn.org';
const ASSET = '20261207t1';
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, 'data', p), 'utf8'));
const categories = read('categories.json').categories;
const templates = read('templates.json').templates;
templates.forEach((t) => { t.formats = t.formats || ['pdf', 'html']; });
const CAT = Object.fromEntries(categories.map((c) => [c.id, c]));
const TPL = Object.fromEntries(templates.map((t) => [t.id, t]));
const UPDATED = '2026-12-07';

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
    site: 'Templates', tagline: 'Free templates. Download. Use.',
    nav: [['/', 'nav', 'Nav'], ['https://ask.netcn.org/', 'ask', 'Science Q&A'], ['https://quiz.netcn.org/', 'quiz', 'Brain Teasers'], ['https://tools.netcn.org/', 'tools', 'Tools'], ['/en/', 'template', 'Templates'], ['https://sky.netcn.org/', 'sky', 'Sky Watch'], ['https://game.netcn.org/', 'game', 'Games']],
    search: 'Search templates…', home: 'Home', all: 'All templates', license: 'License', about: 'About',
    download: 'Download', quick: 'Quick download', preview: 'Preview', related: 'Related templates',
    free: 'Free · no signup', bilingual: 'Bilingual', print: 'Print-ready'
  } : {
    site: '模板', tagline: '免费模板，直接下载，马上能用。',
    nav: [['/', 'nav', '导航'], ['https://ask.netcn.org/', 'ask', '科学问答'], ['https://quiz.netcn.org/', 'quiz', '头脑体操'], ['https://tools.netcn.org/', 'tools', '工具箱'], ['/', 'template', '模板库'], ['https://sky.netcn.org/', 'sky', '火烧云'], ['https://game.netcn.org/', 'game', '玩游戏']],
    search: '搜索模板，如 简历、发票、计划表…', home: '首页', all: '全部模板', license: '许可', about: '关于',
    download: '下载', quick: '直接下载', preview: '预览', related: '相关模板',
    free: '免费 · 免登录', bilingual: '中英双语', print: '适合打印'
  };
}
function shell(lang) {
  const t = labels(lang);
  const isSelf = (k) => k === 'template' ? ' aria-current="page"' : '';
  const nav = t.nav.map(([href, k, text]) => `<a href="${href}" data-nc-to="${k}"${isSelf(k)}>${esc(text)}</a>`).join('');
  return `<nav class="nc-shell" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">
<a class="nc-brand" href="${url(lang)}" aria-label="${isEn(lang) ? 'Home' : '返回首页'}"><span class="nc-mk" aria-hidden="true"></span><span class="nc-brand-txt">${isEn(lang) ? 'Templates' : '模板'}</span></a>
<nav class="nc-sw" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">${nav}</nav>
<form class="nc-search has-icon" action="${url(lang, 'search')}" method="get"><span class="search-icon" aria-hidden="true">⌕</span><input type="search" name="q" placeholder="${esc(t.search)}" aria-label="${isEn(lang) ? 'Search' : '搜索'}"></form>
<div class="nc-tools"><button class="nc-tool" id="ncTheme" type="button" aria-label="${isEn(lang) ? 'Toggle theme' : '切换明暗'}">☾</button><button class="nc-tool" id="ncLang" type="button" aria-label="${isEn(lang) ? 'Switch language' : '切换语言'}">${isEn(lang) ? 'ZH' : 'EN'}</button></div>
</nav>`;
}
function footer(lang) {
  const t = labels(lang);
  const links = t.nav.map(([href, k, text]) => `<a href="${href}" data-nc-to="${k}"${k === 'template' ? ' aria-current="page"' : ''}>${esc(text)}</a>`).join('');
  return `<footer class="nc-foot"><nav class="nc-foot-nav" aria-label="${isEn(lang) ? 'netcn sites' : 'netcn 站点'}">${links}</nav>
<span class="nc-foot-note">© 2011–2026 netcn.org</span>
<a class="nc-foot-legal" href="https://netcn.org/disclaimer/">${isEn(lang) ? 'Disclaimer' : '免责声明'}</a>
<span class="nc-foot-site">${isEn(lang) ? 'Free templates · local downloads' : '免费模板 · 本地下载'}</span></footer>`;
}
function head(lang, pagePath, title, desc, jsonld = []) {
  const canonical = abs(lang, pagePath);
  const other = isEn(lang) ? '' : 'en/';
  const otherPath = isEn(lang) ? String(pagePath).replace(/^en\//, '') : 'en/' + String(pagePath || '').replace(/^\/+/, '');
  const graph = [{ '@type': 'WebSite', name: isEn(lang) ? 'netcn Templates' : 'netcn 模板', url: SITE, inLanguage: isEn(lang) ? 'en' : 'zh-CN' }].concat(jsonld);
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
<meta property="og:site_name" content="${isEn(lang) ? 'netcn Templates' : 'netcn 模板'}">
<meta name="theme-color" content="#0e7490">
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
  return `<a class="tpl-card" href="${url(lang, 't/' + t.slug)}">
<div class="tpl-card-prev"><span class="tpl-paper" aria-hidden="true"><i class="dark"></i><i></i><i class="short"></i><i></i><i class="amber"></i><i></i><i class="short"></i><i class="tiny"></i></span></div>
<div class="tpl-card-body"><h3>${esc(L(t, lang))}</h3><p>${esc(L(t.desc, lang))}</p><div class="tpl-meta">${t.formats.map((f) => `<span class="tpl-tag">${f.toUpperCase()}</span>`).join('')}<span class="tpl-tag accent">${isEn(lang) ? 'Bilingual' : '中英双语'}</span></div></div></a>`;
}
function categoryCard(c, lang) {
  return `<a class="tpl-cat" href="${url(lang, c.slug)}"><b>${esc(L(c, lang))}</b><span>${esc(L(c.desc, lang))}</span></a>`;
}
function faqBlock(items, lang) {
  return `<div class="tpl-faq">${items.map((f) => `<details><summary>${esc(L(f.q, lang))}</summary><p>${esc(L(f.a, lang))}</p></details>`).join('')}</div>`;
}
function e404(lang) {
  return head(lang, '404', isEn(lang) ? 'Page not found · netcn Templates' : '页面不存在 · netcn 模板', isEn(lang) ? 'The template page you requested does not exist.' : '你访问的模板页面不存在。') +
    `<div class="tpl-prose"><h1>404</h1><p>${isEn(lang) ? 'This page does not exist. Try the template library.' : '这个页面不存在，去模板库看看吧。'}</p><p><a class="tpl-btn primary" href="${url(lang)}">${isEn(lang) ? 'Back to templates' : '返回模板首页'}</a></p></div>` + foot(lang);
}

/* ---------- template document files ---------- */
const docCss = `@page{size:A4;margin:16mm}*{box-sizing:border-box}body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;color:#1c2330;line-height:1.55;font-size:10.5pt}h1,h2,h3,p{margin:0}.doc{max-width:100%}.top{display:flex;justify-content:space-between;gap:18px;border-bottom:2px solid #1f2937;padding-bottom:10px;margin-bottom:14px}.top h1{font-size:24pt;line-height:1.1;letter-spacing:-.03em}.top .sub{font-size:9pt;color:#5b6575;margin-top:4px}.contact{font-size:9pt;color:#4b5563;text-align:right;line-height:1.6}.sec{margin:13px 0}.sec h2{font-size:9.5pt;letter-spacing:.12em;text-transform:uppercase;color:#b45309;border-bottom:1px solid #e5e7eb;padding-bottom:4px;margin-bottom:7px}.sec p,.sec li{font-size:9.8pt;color:#374151}.sec ul{margin:0;padding-left:15px}.row{display:grid;grid-template-columns:1fr 90px;gap:12px;margin:7px 0}.row b{font-size:10pt}.row small{color:#6b7280;font-size:8.5pt}.muted{color:#6b7280}.lines .ln{height:20px;border-bottom:1px solid #e5e7eb}.meta{display:grid;grid-template-columns:1fr 1fr;gap:7px 16px;font-size:9pt;margin:10px 0}.meta div{border-bottom:1px solid #e5e7eb;padding:4px 0}.table{width:100%;border-collapse:collapse;font-size:9pt}.table th{background:#f6f1e8;color:#6b4b12;text-align:left;font-size:8.3pt;letter-spacing:.06em;text-transform:uppercase}.table th,.table td{border:1px solid #e5e7eb;padding:6px 7px;vertical-align:top}.check{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;font-size:9.3pt}.check div{display:flex;gap:6px;align-items:flex-start;padding:2px 0}.check i{width:10px;height:10px;border:1.2px solid #9ca3af;border-radius:2px;flex:0 0 auto;margin-top:2px}.week{width:100%;border-collapse:collapse;table-layout:fixed;font-size:8pt}.week th,.week td{border:1px solid #dfe3e9;padding:5px;height:44px;vertical-align:top}.week th{background:#f6f1e8;color:#6b4b12;font-size:7.5pt;height:auto}.week td small{color:#9ca3af}.foot{margin-top:18px;border-top:1px solid #e5e7eb;padding-top:6px;font-size:7.5pt;color:#9ca3af;display:flex;justify-content:space-between}`;
function docHtml(title, lang, body, landscape = false) {
  return `<!doctype html><html lang="${isEn(lang) ? 'en' : 'zh-CN'}"><head><meta charset="utf-8"><title>${esc(title)}</title><style>${docCss}${landscape ? '@page{size:A4 landscape;margin:12mm}' : ''}</style></head><body><div class="doc">${body}</div></body></html>`;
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
  const title = isEn(lang) ? 'Free Templates · Resumes, Office & Study | netcn Templates' : '免费模板库 · 简历、办公、学习模板下载 | netcn 模板';
  const desc = isEn(lang) ? 'Free, no-signup resume, office, finance, study and life templates. Download PDF or editable HTML, in Chinese and English.' : '免费、免登录的简历、办公、财务、学习和生活模板；提供 PDF 与可编辑 HTML，中英双语。';
  const ld = [{ '@type': 'CollectionPage', name: L({ zh: 'netcn 模板库', en: 'netcn Templates' }, lang), url: abs(lang), isFamilyFriendly: true }, {
    '@type': 'ItemList', itemListElement: featured.map((x, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(lang, 't/' + x.slug), name: L(x, lang) }))
  }];
  return head(lang, '', title, desc, ld) + `
<section class="tpl-hero">
  <div><span class="tpl-kicker">${isEn(lang) ? 'NETCN TEMPLATES' : 'NETCN 模板库'}</span>
  <h1>${isEn(lang) ? 'Free templates.<br><em>Download. Use.</em>' : '免费模板，<br><em>下载就能用。</em>'}</h1>
  <p>${isEn(lang) ? 'Resumes, meeting notes, budgets, checklists and study plans. Clean, print-ready and bilingual. No signup, no email gate, no uploads.' : '简历、会议纪要、预算、清单和学习计划。版式干净、适合打印、中英双语；免登录、不要邮箱、不上传文件。'}</p>
  <div class="tpl-actions"><a class="tpl-btn primary" href="${url(lang, 'templates')}">${isEn(lang) ? 'Browse all templates' : '浏览全部模板'}</a><a class="tpl-btn" href="${url(lang, 'search')}">${isEn(lang) ? 'Search templates' : '搜索模板'}</a></div>
  <div class="tpl-stats"><div><b>${templates.length}</b><span>${isEn(lang) ? 'templates' : '个模板'}</span></div><div><b>${categories.length}</b><span>${isEn(lang) ? 'categories' : '个分类'}</span></div><div><b>${isEn(lang) ? 'ZH / EN' : '中 / 英'}</b><span>${isEn(lang) ? 'bilingual' : '双语'}</span></div><div><b>0</b><span>${isEn(lang) ? 'signup' : '注册'}</span></div></div></div>
  <div class="tpl-hero-stack" aria-hidden="true"><div class="tpl-sheet back"><i class="line dark"></i><i class="line"></i><i class="line short"></i><i class="line"></i><i class="line tiny"></i><div class="grid"><i class="box"></i><i class="box"></i></div></div><div class="tpl-sheet"><i class="line dark"></i><i class="line"></i><i class="line short"></i><i class="bar"></i><i class="line"></i><i class="line"></i><i class="line short"></i><div class="grid"><i class="box"></i><i class="box"></i></div></div><span class="tpl-badge-float">${isEn(lang) ? 'Free · no signup' : '免费 · 免登录'}</span></div>
</section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'Browse by category' : '按分类浏览'}</h2><p>${isEn(lang) ? 'Start from the job you need to do.' : '从你要完成的事情开始。'}</p></div><a href="${url(lang, 'templates')}">${isEn(lang) ? 'All templates →' : '全部模板 →'}</a></div><div class="tpl-cats">${categories.map((c) => categoryCard(c, lang)).join('')}</div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'Popular templates' : '热门模板'}</h2><p>${isEn(lang) ? 'Direct downloads, no email required.' : '直接下载，不需要邮箱。'}</p></div><a href="${url(lang, 'templates')}">${isEn(lang) ? 'View all →' : '查看全部 →'}</a></div><div class="tpl-grid">${featured.map((x) => tplCard(x, lang)).join('')}</div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'How it works' : '怎么用'}</h2><p>${isEn(lang) ? 'Three steps, no account.' : '三步完成，不需要账号。'}</p></div></div><div class="tpl-cats"><div class="tpl-cat"><b>01 · ${isEn(lang) ? 'Pick' : '选模板'}</b><span>${isEn(lang) ? 'Choose a template and preview it in the browser.' : '选一个模板，在浏览器里先预览。'}</span></div><div class="tpl-cat"><b>02 · ${isEn(lang) ? 'Download' : '下载'}</b><span>${isEn(lang) ? 'Download PDF or editable HTML directly.' : '直接下载 PDF 或可编辑 HTML。'}</span></div><div class="tpl-cat"><b>03 · ${isEn(lang) ? 'Make it yours' : '改成你的'}</b><span>${isEn(lang) ? 'Replace placeholders and print or share.' : '替换占位内容，打印或分享。'}</span></div></div></section>
<section class="tpl-section"><div class="tpl-section-head"><div><h2>${isEn(lang) ? 'Questions' : '常见问题'}</h2></div></div>${faqBlock([
    { q: { zh: '真的免费吗？', en: 'Is it really free?' }, a: { zh: '是。模板可免费用于个人和商业项目；不要转售或再分发模板文件。', en: 'Yes. Templates are free for personal and commercial use. Do not resell or redistribute the files.' } },
    { q: { zh: '需要注册或登录吗？', en: 'Do I need an account?' }, a: { zh: '不需要。下载是直接链接，不收集邮箱，也不需要上传任何文件。', en: 'No. Downloads are direct links. We do not collect email addresses or ask you to upload files.' } },
    { q: { zh: '可以编辑吗？', en: 'Can I edit them?' }, a: { zh: '可以。HTML 版可以直接在浏览器或编辑器里修改；PDF 适合直接打印。', en: 'Yes. Edit the HTML in a browser or editor; the PDF is ready to print.' } },
    { q: { zh: '为什么现在只有 PDF 和 HTML？', en: 'Why only PDF and HTML for now?' }, a: { zh: '首版先保证文件真实可用；DOCX/XLSX 会在后续批次补齐。', en: 'The first release focuses on files that work everywhere. DOCX/XLSX will follow in later batches.' } }
  ], lang)}</section>` + foot(lang);
}

function categoryPage(c, lang) {
  const list = templates.filter((t) => t.category === c.id);
  const title = `${L(c, lang)} · ${isEn(lang) ? 'free templates' : '免费模板'} | netcn ${isEn(lang) ? 'Templates' : '模板'}`;
  const desc = L(c.desc, lang);
  return head(lang, c.slug, title, desc, [{ '@type': 'CollectionPage', name: L(c, lang), url: abs(lang, c.slug) }, crumbLd(lang, [['', labels(lang).home], [c.slug, L(c, lang)]])]) +
    crumbs(lang, [['', labels(lang).home], ['templates', labels(lang).all], [c.slug, L(c, lang)]]) +
    `<div class="tpl-detail-head"><h1>${esc(L(c, lang))}</h1><p>${esc(L(c.desc, lang))}</p></div><div class="tpl-grid">${list.map((t) => tplCard(t, lang)).join('')}</div>` + foot(lang);
}
function allPage(lang) {
  const t = labels(lang);
  return head(lang, 'templates', isEn(lang) ? 'All templates · netcn Templates' : '全部模板 · netcn 模板', isEn(lang) ? 'All free templates by category.' : '按分类浏览全部免费模板。', [{ '@type': 'CollectionPage', name: t.all, url: abs(lang, 'templates') }]) +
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
  return head(lang, 't/' + t.slug, `${L(t, lang)} · ${isEn(lang) ? 'free download' : '免费下载'} | netcn ${isEn(lang) ? 'Templates' : '模板'}`, L(t.desc, lang), ld) +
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
<section class="tpl-section"><p class="tpl-note">${isEn(lang) ? 'License: free for personal and commercial use. Do not resell or redistribute the files. ' : '许可：可免费用于个人和商业项目；不得转售或再分发模板文件。'}<a href="${url(lang, 'license')}">${isEn(lang) ? 'Read the license' : '查看许可'}</a></p></section>` + foot(lang);
}
function searchPage(lang) {
  const t = labels(lang);
  const html = head(lang, 'search', isEn(lang) ? 'Search templates · netcn Templates' : '搜索模板 · netcn 模板', isEn(lang) ? 'Search free resume, office and study templates.' : '搜索免费简历、办公和学习模板。', []) +
    `<div class="tpl-detail-head"><h1>${isEn(lang) ? 'Search templates' : '搜索模板'}</h1><p>${isEn(lang) ? 'Type a name, format or use case.' : '输入名称、格式或用途。'}</p></div>
<div class="tpl-form" style="margin-bottom:16px"><input class="tpl-input" data-tpl-search placeholder="${t.search}" aria-label="${t.search}" autofocus><a class="tpl-btn" href="${url(lang, 'templates')}">${isEn(lang) ? 'Browse all' : '全部模板'}</a></div>
<div class="tpl-list" id="tplResults"></div><div class="tpl-empty" id="tplEmpty" hidden>${isEn(lang) ? 'No templates found. Try another word.' : '没有找到模板，换个关键词试试。'}</div>` + foot(lang);
  return html.replace('</head>', '<meta name="robots" content="noindex"></head>');
}
function licensePage(lang) {
  const t = labels(lang);
  return head(lang, 'license', isEn(lang) ? 'License · netcn Templates' : '许可 · netcn 模板', isEn(lang) ? 'How you may use netcn templates.' : 'netcn 模板的使用范围。', []) +
    crumbs(lang, [['', t.home], ['license', t.license]]) +
    `<div class="tpl-license"><div class="tpl-detail-head"><h1>${t.license}</h1><p>${isEn(lang) ? 'Free for personal and commercial use, with a few limits.' : '可免费用于个人和商业项目，但有几条限制。'}</p></div>
<div class="tpl-panel tpl-prose"><h2>${isEn(lang) ? 'You may' : '你可以'}</h2><ul><li>${isEn(lang) ? 'Use the templates for personal or commercial projects.' : '把模板用于个人或商业项目。'}</li><li>${isEn(lang) ? 'Edit the text, layout and colors.' : '修改文字、版式和颜色。'}</li><li>${isEn(lang) ? 'Print and share the finished documents.' : '打印和分享完成后的文档。'}</li></ul>
<h2>${isEn(lang) ? 'You may not' : '你不可以'}</h2><ul><li>${isEn(lang) ? 'Resell or redistribute the template files as templates.' : '转售或再分发模板文件本身。'}</li><li>${isEn(lang) ? 'Claim the original template design as your own.' : '声称原始模板设计是你原创。'}</li><li>${isEn(lang) ? 'Use the netcn name or logo to endorse a product.' : '用 netcn 名称或标识为产品背书。'}</li></ul>
<h2>${isEn(lang) ? 'No professional advice' : '不构成专业建议'}</h2><p>${isEn(lang) ? 'Templates are general-purpose documents, not legal, tax, medical or financial advice.' : '模板是通用文档，不构成法律、税务、医疗或财务建议。'}</p>
<h2>${isEn(lang) ? 'Privacy' : '隐私'}</h2><p>${isEn(lang) ? 'No account, no uploads, no email gate. Downloads are static files.' : '不需要账号、不上传文件、不要求邮箱；下载的是静态文件。'}</p></div></div>` + foot(lang);
}
function aboutPage(lang) {
  const t = labels(lang);
  return head(lang, 'about', isEn(lang) ? 'About · netcn Templates' : '关于 · netcn 模板', isEn(lang) ? 'What netcn Templates is and how the files are made.' : 'netcn 模板是什么，以及文件是怎么制作的。', []) +
    crumbs(lang, [['', t.home], ['about', t.about]]) +
    `<div class="tpl-license"><div class="tpl-detail-head"><h1>${isEn(lang) ? 'About netcn Templates' : '关于 netcn 模板'}</h1><p>${isEn(lang) ? 'A small, free template library. No signup, no uploads, no dark patterns.' : '一个免费的小型模板库；免登录、不上传、不玩套路。'}</p></div>
<div class="tpl-panel tpl-prose"><h2>${isEn(lang) ? 'Why' : '为什么做'}</h2><p>${isEn(lang) ? 'Most template sites gate downloads behind email or accounts. We wanted a clean library where you can preview, download and use a file in under a minute.' : '很多模板站用邮箱或账号挡住下载。我们想做一个干净的模板库：预览、下载、使用，一分钟内完成。'}</p>
<h2>${isEn(lang) ? 'How the files are made' : '文件怎么制作'}</h2><p>${isEn(lang) ? 'Templates are written as HTML/CSS, rendered to PDF, and checked for links and file integrity. No third-party template files are redistributed.' : '模板以 HTML/CSS 编写，渲染为 PDF，并检查链接与文件完整性；不分发第三方模板文件。'}</p>
<h2>${isEn(lang) ? 'Contact' : '联系'}</h2><p>${isEn(lang) ? 'For corrections or suggestions, use the netcn contact page.' : '如需纠错或建议，请通过 netcn 的联系页面反馈。'}</p></div></div>` + foot(lang);
}

for (const lang of ['zh', 'en']) {
  writePage(path.join(isEn(lang) ? 'en' : '', ''), homePage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'templates'), allPage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'search'), searchPage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'license'), licensePage(lang));
  writePage(path.join(isEn(lang) ? 'en' : '', 'about'), aboutPage(lang));
  for (const c of categories) writePage(path.join(isEn(lang) ? 'en' : '', c.slug), categoryPage(c, lang));
  for (const t of templates) writePage(path.join(isEn(lang) ? 'en' : '', 't', t.slug), detailPage(t, lang));
}
write('404.html', e404('zh'));

/* search index */
const searchIndex = {
  updated: UPDATED,
  items: templates.map((t, i) => ({
    zh: L(t, 'zh'), en: L(t, 'en'), aliases: t.aliases || [], desc: t.desc,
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
  for (const p of ['templates', 'license', 'about'].concat(categories.map((c) => c.slug), templates.map((t) => 't/' + t.slug))) urls.push(base + p + '/');
}
const today = '2026-12-07';
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
write('llms.txt', `# netcn 模板 / netcn Templates\n\n> 免费、免登录、可直接下载的原创模板库；中英双语，PDF + HTML。\n\n## 模板\n${templates.map((t) => `- ${L(t, 'zh')} / ${L(t, 'en')}: ${SITE}${url('zh', 't/' + t.slug)}`).join('\n')}\n\n## 许可\n免费用于个人和商业项目；不得转售或再分发模板文件。\n`);

/* PWA */
write('manifest.webmanifest', JSON.stringify({
  name: 'netcn 模板 · 免费模板库', short_name: 'netcn 模板',
  description: '免费、免登录的简历、办公、学习模板，中英双语。',
  start_url: '/', scope: '/', display: 'standalone',
  background_color: '#05080d', theme_color: '#0e7490',
  icons: [{ src: '/assets/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/assets/icon-512.png', sizes: '512x512', type: 'image/png' }]
}, null, 2));
write('sw.js', `const CACHE='netcn-template-${ASSET}';
const CORE=['/','/en/','/templates/','/search/','/assets/template.css?v=${ASSET}','/assets/template.js?v=${ASSET}','/shell/netcn-shell.css?v=${ASSET}','/shell/netcn-ui.css?v=${ASSET}','/shell/shell.js?v=${ASSET}','/manifest.webmanifest'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).catch(()=>{}));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{});return res;}).catch(()=>caches.match('/offline.html'))));});
`);
write('offline.html', `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>离线 · netcn 模板</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#05080d;color:#e9eff6;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;text-align:center;padding:24px}a{display:inline-block;margin-top:14px;padding:10px 16px;border-radius:10px;background:#fbbf24;color:#1a1205;text-decoration:none;font-weight:800}p{color:#98a6b7;line-height:1.7}</style></head><body><div><h1>暂时离线</h1><p>netcn 模板需要网络才能加载新页面；已缓存的首页仍可打开。</p><a href="/">回到首页</a></div></body></html>`);

console.log(JSON.stringify({ templates: templates.length, categories: categories.length, pages: urls.length, files: templates.length * 2 }, null, 2));
