/* ============================================================
   config.js —— 新站唯一要改的“内容配置”
   （生成器会把 {{...}} 换成真实值，也可以手改）
   ============================================================ */
window.LG_SITE = {
    nameZh: '{{SITE_NAME_ZH}}',
    nameEn: '{{SITE_NAME_EN}}',
    logo: '{{LOGO_PATH}}',            // 建议 40×40 的 svg/png；留空则用首字母
    home: 'index.html',
    // 顶栏第一行的动作按钮（越靠后越先被移动端隐藏）
    actions: [
        { zh: '📖 文档', en: '📖 Docs', href: 'docs.html' },
        { zh: 'ℹ️ 关于', en: 'ℹ️ About', href: 'about.html' },
        { zh: '✉️ 投稿', en: '✉️ Submit', href: 'submit.html' }
    ],
    // 顶栏第二行的分类（列表页据 ?cat= 过滤）
    categories: [
        { zh: '全部', en: 'All', key: 'all' },
        { zh: '精选', en: 'Featured', key: 'featured' },
        { zh: '科普', en: 'Science', key: 'science' },
        { zh: '短视频', en: 'Shorts', key: 'shorts' }
    ],
    // 灵动岛展开后的快捷入口
    more: [
        { zh: '📖 文档', en: '📖 Docs', href: 'docs.html' },
        { zh: '🏠 工作室', en: '🏠 Studio', href: 'https://leleleling.site' },
        { zh: '⚙️ 设置', en: '⚙️ Settings', href: 'settings.html' }
    ],
    // 页脚左段品牌 + 法务链接（顺序对齐了了了游）
    footerLinks: [
        { zh: '游戏守则', en: 'Rules', href: 'rules.html' },
        { zh: '用户协议', en: 'User Agreement', href: 'terms.html' },
        { zh: '隐私政策', en: 'Privacy', href: 'privacy.html' },
        { zh: '服务条款', en: 'Terms of Service', href: 'service.html' },
        { zh: '版权投诉', en: 'Copyright', href: 'copyright.html' }
    ],
    footerBrandZh: '© 2026 {{STUDIO_ZH}} · {{SITE_NAME_ZH}}',
    footerBrandEn: '© 2026 {{STUDIO_EN}} · {{SITE_NAME_EN}}',
    repo: '{{REPO_URL}}'
};
