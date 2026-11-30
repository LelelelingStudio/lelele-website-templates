# lelele-website-templates · 纯静态网站空壳

> ## ⚠️ 源码仅用于在线阅览参考
> **禁止下载、克隆、复制、编译、运行、修改、衍生、分发；任何形式的使用（含个人、教学、非商业用途）都必须先联系作者取得书面授权。**
>
> 本仓库**不是开源项目**：它使用《仅阅览许可 / Reference-Only License》，不符合 OSI 开源定义，GitHub 也不会点亮 License 徽章 —— 这是刻意的。
> 完整条款见 [`LICENSE`](./LICENSE)。

从「了了了游」等站抽出来的**前端空壳**：只有骨架、组件、双语、数据分层与交互，
**不含任何产品内容、账号体系、后端调用、埋点**。用来 30 秒起一个新站。

> 只做纯静态（无框架）。React / Vite / Supabase 那类项目不在本仓库范围内。

---

## 目录

```
core/               内核（所有站共用，只改变量）
  tokens.css        设计变量：颜色 / 圆角 / 阴影 / 字号
  base.css          reset + 排版 + 组件（卡片 chip 按钮 输入 空态 弹窗遮罩 页脚）
  nav.css           三段式顶栏 + 浮动灵动岛
  config.js         站点配置（站名、导航、分类、页脚链接）——新站唯一要改的 JS
  i18n.js           双语：data-lang + .zh-inline/.en-inline
  nav.js            灵动岛：出现阈值 / 回顶复位 / 渐进 morph
  footer.js         页脚注入（embed 模式不注入）
  data.js           数据层（瘦列表 + 按需详情 + 24h 缓存），可换适配器
  theme-init.js     首屏语言防闪
pages/              页面模板（挑需要的）
  portal/           首页：整幅主视觉 + 精选卡
  list/             列表：分类 + 搜索 + 网格 + 空态
  detail/           详情：大图 + 正文 + 侧栏
  reader/           阅读器：目录 + 正文 + 翻页
  tool/             工具型：左输入 / 中结果 / 右说明
data/               示例数据（生成新站时可选择带或不带）
  content.json      列表用瘦索引
  items/<id>.json    详情用完整内容；阅读器用 doc-<id>.json
themes/             主题：paper（米黄纸感）/ sky（星空蓝紫）
create.mjs          生成器（零依赖）：--theme 会真的改写页面里的主题引用
```

## 生成一个新站

```bash
node create.mjs \
  --name="了了了科学" --name-en="Lelele Science" \
  --out=../lelele-science \
  --pages=portal,list,detail \
  --theme=sky \
  --studio="了了了岭工作室" --studio-en="Leleleling Studio"
```

生成后直接看：

```bash
cd ../lelele-science && python3 -m http.server 8080   # → http://localhost:8080
```

## 四条硬规则（改的时候别破）

1. **只改 tokens / config**：颜色改 `core/tokens.css` 或换主题文件；文案与导航改 `core/config.js`。不要往 `base.css` 里塞产品样式。
2. **数据分两层**：列表只读 `data/content.json`（瘦索引），详情才拉 `data/items/<id>.json`；主表永远不放正文。
3. **双语靠双 span**：`<span class="zh-inline">中文</span><span class="en-inline">English</span>`，跨页链接带 `?lang=`；不要引入 i18n 框架。
4. **不接后端**：所有数据都是静态 JSON；真要接，只替换 `core/data.js` 里的 `ADAPTER`，页面代码不动。

## 交互约定

- 顶栏不 fixed；滚出后出浮动岛；回到顶部（y≤0）无条件收起。
- 岛随滚动变透明/变糊/变小：`--lg-morph` 0→1 驱动 alpha、blur、scale。
- 弹窗遮罩统一 6px 弱高斯模糊：用 `.modal-mask` 或加 `data-overlay-blur`。
- 全局不开 `scroll-behavior: smooth`；局部需要时单次 `scrollIntoView({behavior:'smooth'})`。


---

## 生成器做了什么（`create.mjs`）

| 步骤 | 说明 |
|---|---|
| 1 | 拷贝 `core/` 并替换 `{{SITE_NAME_ZH}}` 等占位 |
| 2 | 拷贝 `themes/`，并把页面里引用的 `themes/*.css` 改成 `--theme` 指定的那份 |
| 3 | 只拷贝 `--pages=` 里点名的页面，路径从 `../core/` 改写成 `core/` |
| 4 | 自动补齐 9 个二级占位页：`about / docs / submit / settings / rules / terms / privacy / service / copyright`，避免导航、页脚点进去 404 |
| 5 | `--demo=1`（默认）带示例数据；`--demo=0` 只留空 `data/content.json` |

## 四条硬规则

1. **只改 `core/tokens.css` 与 `core/config.js`**：颜色、站名、导航、页脚都在两处；主题换 `themes/*.css`。改 `base.css` 会污染所有站。
2. **数据分两层**：列表用 `data/content.json`（瘦索引），详情按需拉 `data/items/<id>.json`。不要把详情塞进列表 JSON。
3. **双语只用两套 span**：`<span class="zh-inline">` / `<span class="en-inline">`，别再写第三套机制；语言状态只在 `html[data-lang]`。
4. **不接后端**：本仓库是纯静态空壳，不要引入登录、数据库、埋点、Supabase 调用。

## 已验证（2026-11-30）

- 生成 `了了了科学` 演示站（5 页 + 9 个占位页，sky 主题），本地 `python3 -m http.server` 打开：
  首页 3 张精选卡、列表 6 条、`?lang=en` 切换正常、详情/阅读器/工具页数据正常、灵动岛滚动出现与回顶复位正常、页脚注入正常、全站 0 个 404。

---

## 许可（License）

本仓库采用 **仅阅览许可 / Reference-Only License**：

- 允许：**在线浏览**源码，用于个人学习参考。
- 禁止：下载、克隆、复制、编译、运行、修改、衍生、分发、商用/非商用使用、用于训练模型。
- 授权：任何使用行为（包括个人、教学、内部用途）都必须**事先取得书面授权**，按项目、范围、期限授予，且可撤回。

这不是开源协议（OSI 不认），也不是「不加 LICENSE 的 All rights reserved」：它明确授予了「浏览」这一项权利，其余权利全部保留，边界更清楚。

版权归 **了了了岭工作室 / Leleleling Studio** 所有，完整法律条款见 `LICENSE`。
