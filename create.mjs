#!/usr/bin/env node
/**
 * create.mjs —— 从空壳生成一个新站（纯静态、零依赖）
 *
 * node create.mjs --name="了了了科学" --name-en="Lelele Science" \
 *   --out=../lelele-science --pages=portal,list,detail --theme=sky \
 *   --studio="了了了岭工作室" --studio-en="Leleleling Studio" --repo="https://github.com/..."
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));

function arg(name, def = '') {
    const hit = process.argv.find(a => a.startsWith('--' + name + '='));
    return hit ? hit.split('=').slice(1).join('=') : def;
}

const zh = arg('name');
const en = arg('name-en', zh);
const out = path.resolve(ROOT, arg('out', '../site-' + Date.now()));
const pagesArg = arg('pages', 'portal,list,detail');
const theme = arg('theme', 'paper');
const studioZh = arg('studio', '了了了岭工作室');
const studioEn = arg('studio-en', 'Leleleling Studio');
const logo = arg('logo', '');
const repo = arg('repo', '');
const withDemo = arg('demo', '1') === '1';

if (!zh) {
    console.error('必填：--name="站点中文名"');
    process.exit(1);
}

const PAGE_MAP = {
    portal: 'index.html',
    list: 'list.html',
    detail: 'detail.html',
    reader: 'reader.html',
    tool: 'tool.html'
};

const VARS = {
    '{{SITE_NAME_ZH}}': zh,
    '{{SITE_NAME_EN}}': en,
    '{{SITE_SUB_ZH}}': arg('sub', '内容与作品'),
    '{{SITE_SUB_EN}}': arg('sub-en', 'Content & works'),
    '{{STUDIO_ZH}}': studioZh,
    '{{STUDIO_EN}}': studioEn,
    '{{LOGO_PATH}}': logo,
    '{{REPO_URL}}': repo
};

function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => {
        const p = path.join(dir, d.name);
        return d.isDirectory() ? walk(p) : [p];
    });
}

function write(p, text) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
}

function fill(text) {
    return Object.entries(VARS).reduce((s, [k, v]) => s.split(k).join(v), text);
}

if (fs.existsSync(out) && fs.readdirSync(out).length) {
    console.error('目标目录已存在且非空：' + out);
    process.exit(1);
}

// 1) 内核 + 主题
for (const f of walk(path.join(ROOT, 'core'))) {
    const rel = path.relative(ROOT, f);
    write(path.join(out, rel), fill(fs.readFileSync(f, 'utf8')));
}
for (const f of walk(path.join(ROOT, 'themes'))) {
    const rel = path.relative(ROOT, f);
    write(path.join(out, rel), fs.readFileSync(f, 'utf8'));
}

// 2) 页面（模板里用 ../core/ 相对路径，落到根目录后改成 core/）
const chosen = pagesArg.split(',').map(s => s.trim()).filter(Boolean);
for (const key of chosen) {
    if (!PAGE_MAP[key]) { console.warn('跳过未知页面：' + key); continue; }
    const src = path.join(ROOT, 'pages', key, 'index.html');
    let html = fill(fs.readFileSync(src, 'utf8'));
    html = html.replaceAll('../core/', 'core/').replaceAll('../data/', 'data/').replaceAll('../themes/', 'themes/');
    // 主题：页面模板里默认引用 paper.css，这里按 --theme 实际替换
    html = html.replace(/themes\/paper\.css/g, 'themes/' + theme + '.css')
               .replace(/themes\/sky\.css/g, 'themes/' + theme + '.css');
    write(path.join(out, PAGE_MAP[key]), html);
}

// 2.5) 占位页：config.js 里导航/页脚引用的二级页面，先给出可用空壳，避免点进去 404
//      （内容由站点主人自己替换；不要让它们变成死链）
const STUBS = [
    ['about.html', '关于', 'About'],
    ['docs.html', '文档', 'Docs'],
    ['submit.html', '投稿', 'Submit'],
    ['settings.html', '设置', 'Settings'],
    ['rules.html', '社区守则', 'Rules'],
    ['terms.html', '用户协议', 'User Agreement'],
    ['privacy.html', '隐私政策', 'Privacy'],
    ['service.html', '服务条款', 'Terms of Service'],
    ['copyright.html', '版权投诉', 'Copyright']
];

function stubPage(file, zhTitle, enTitle) {
    return `<!DOCTYPE html>
<html lang="zh" data-lang="zh">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${zhTitle} · {{SITE_NAME_ZH}}</title>
<link rel="stylesheet" href="core/tokens.css">
<link rel="stylesheet" href="core/base.css">
<link rel="stylesheet" href="core/nav.css">
<link rel="stylesheet" href="themes/${theme}.css">
<script src="core/theme-init.js"></script>
<script src="core/config.js"></script>
</head>
<body>
<header class="top-bar">
  <div class="wrap">
    <div class="top-bar-row">
      <a class="brand" href="index.html">
        <span class="brand__logo" style="display:flex;align-items:center;justify-content:center;background:var(--primary);color:#fff;font-weight:800;font-size:1.1rem">了</span>
        <span class="brand__text">
          <span class="brand__name"><span class="zh-inline">{{SITE_NAME_ZH}}</span><span class="en-inline">{{SITE_NAME_EN}}</span></span>
          <span class="brand__sub"><span class="zh-inline">{{SITE_SUB_ZH}}</span><span class="en-inline">{{SITE_SUB_EN}}</span></span>
        </span>
      </a>
      <span class="spacer"></span>
      <div class="lang-switch" role="group" aria-label="Language">
        <button class="lang-btn" data-lang-btn="zh" type="button">中文</button>
        <button class="lang-btn" data-lang-btn="en" type="button">English</button>
      </div>
      <div class="nav-actions">
        <a class="pill" href="docs.html"><span class="zh-inline">📖 文档</span><span class="en-inline">📖 Docs</span></a>
        <a class="pill" href="about.html"><span class="zh-inline">ℹ️ 关于</span><span class="en-inline">ℹ️ About</span></a>
      </div>
    </div>
  </div>
</header>
<main class="wrap wrap--narrow" style="padding:32px 20px 96px">
  <h1 style="font-size:1.6rem;margin-bottom:10px"><span class="zh-inline">${zhTitle}</span><span class="en-inline">${enTitle}</span></h1>
  <p style="color:var(--text-muted)">
    <span class="zh-inline">此页是空壳占位页：替换掉这段文字即可。导航与页脚由 core 自动生成。</span>
    <span class="en-inline">This is a placeholder page: replace this text. Nav and footer are injected by core.</span>
  </p>
</main>
<script src="core/i18n.js"></script>
<script src="core/nav.js"></script>
<script src="core/footer.js"></script>
</body>
</html>
`;
}
for (const [file, zhTitle, enTitle] of STUBS) {
    const target = path.join(out, file);
    if (!fs.existsSync(target)) write(target, fill(stubPage(file, zhTitle, enTitle)));
}

// 3) 数据骨架
if (withDemo) {
    for (const f of walk(path.join(ROOT, 'data'))) {
        const rel = path.relative(ROOT, f);
        write(path.join(out, rel), fs.readFileSync(f, 'utf8'));
    }
} else {
    write(path.join(out, 'data/content.json'), '[]\n');
    write(path.join(out, 'data/items/.gitkeep'), '');
}

// 4) 杂项
write(path.join(out, 'robots.txt'),
    'User-agent: *\nAllow: /\nSitemap: ' + (repo ? repo.replace(/\/$/, '') + '/sitemap.xml' : '') + '\n');
write(path.join(out, '.nojekyll'), '');

console.log('✔ 已生成：' + out);
console.log('  页面：' + chosen.map(k => PAGE_MAP[k]).join(', '));
console.log('  主题：themes/' + theme + '.css（已写进页面引用；换风格只改这一行）');
console.log('  下一步：cd ' + path.basename(out) + ' && python3 -m http.server 8080');
