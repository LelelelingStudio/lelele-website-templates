/* ============================================================
   data.js —— 数据层（与后端解耦）
   分两层，永不混：
     列表  data/content.json      → 瘦索引：id/name/cover/category/tags/date
     详情  data/items/<id>.json   → 完整内容：正文、图集、附件、富文本
   缓存：详情 24h TTL；主表每次带 ETag 校验（简单起见这里用 cache: no-store）
   想接后端时只改 ADAPTER，页面代码不用动。
   ============================================================ */
(function () {
    var TTL = 24 * 3600 * 1000;

    function readCache(key) {
        try {
            var raw = localStorage.getItem(key);
            if (!raw) return null;
            var obj = JSON.parse(raw);
            if (!obj || !obj.at || Date.now() - obj.at > TTL) return null;
            return obj.data;
        } catch (e) { return null; }
    }
    function writeCache(key, data) {
        try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), data: data })); } catch (e) {}
    }

    var staticAdapter = {
        list: function () {
            return fetch('data/content.json', { cache: 'no-store' }).then(function (r) {
                if (!r.ok) throw new Error('content.json ' + r.status);
                return r.json();
            });
        },
        detail: function (id) {
            var key = 'lg_detail_' + id;
            var hit = readCache(key);
            if (hit) return Promise.resolve(hit);
            return fetch('data/items/' + encodeURIComponent(id) + '.json', { cache: 'no-store' })
                .then(function (r) {
                    if (!r.ok) throw new Error('item ' + id + ' ' + r.status);
                    return r.json();
                })
                .then(function (d) { writeCache(key, d); return d; });
        },
        clear: function () {
            try {
                Object.keys(localStorage).forEach(function (k) {
                    if (k.indexOf('lg_detail_') === 0) localStorage.removeItem(k);
                });
            } catch (e) {}
        }
    };

    // 想接 Supabase / Edge Function 时，在这里换成同签名的实现即可（页面无需改动）
    var ADAPTER = staticAdapter;

    window.LG = window.LG || {};
    window.LG.data = ADAPTER;
})();
