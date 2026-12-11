/* ============================================================
 * LingDraw / 灵绘 · 原创主题样式库
 * 版权所有 © 2026 LingDraw.320300.com。保留所有权利。
 * 版权域名与名称信息为固定声明，不可删除或修改。
 * ============================================================ */
/* ==========================================================================
   LingDraw / 灵绘 · Theme Runtime  v1.0.0
   --------------------------------------------------------------------------
   零依赖、零构建、框架无关。把「主题」抽象成一组 --ld-* 变量值：
     构建期静态： <link rel="stylesheet" href="lib/themes/lingdraw-v1.css">
     运行期全局： LingDraw.use('lingdraw-v1')
     组件级局部： LingDraw.scoped(el, 'midnight')

   同时兼容：
     浏览器全局   <script src="lingdraw.bundle.js"></script> → window.LingDraw
     CommonJS/AMD UMD 包装，可被模块加载器加载
     服务端 SSR   无 document 时只提供 tokens()/list()/css()/prompt()，不触碰 DOM

   动效引擎已内置于本 bundle（LingDraw.motion），由 data-ld-* 属性驱动。
   ========================================================================== */

(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LingDraw = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var hasDOM = typeof document !== 'undefined' && !!document.documentElement;

  var themes = Object.create(null);   /* id -> theme 对象 */
  var order = [];                    /* 注册顺序，供 list() 与画廊 */
  var currentId = null;
  var defaultTheme = null;
  var appliedTarget = null;          /* 上一次写入的元素 */
  var appliedKeys = [];              /* 上一次写入的变量名，切换时精确清理 */
  var motionStarted = false;
  var listeners = Object.create(null);

  function warn(msg, err) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[LingDraw] ' + msg, err || '');
  }

  function emit(name, payload) {
    var arr = listeners[name];
    if (!arr) return;
    arr.slice().forEach(function (fn) {
      try { fn(payload); } catch (e) { warn('事件回调 ' + name + ' 抛错', e); }
    });
  }

  /* ---------------- 注册 ---------------- */

  function register(id, theme) {
    if (!id || !theme || typeof theme !== 'object') { warn('register 需要 (id, theme对象)'); return api; }
    if (!theme.tokens || typeof theme.tokens !== 'object') { warn('主题 ' + id + ' 缺少 tokens'); return api; }
    var t = {};
    for (var k in theme) if (Object.prototype.hasOwnProperty.call(theme, k)) t[k] = theme[k];
    t.id = t.id || id;
    if (order.indexOf(id) === -1) order.push(id);
    themes[id] = t;
    emit('register', { id: id, theme: t });
    return api;
  }

  /** 注册本文件末尾内置的全部主题数据 */
  function registerBundled(data) {
    if (!data) return api;
    if (Array.isArray(data)) data.forEach(function (t) { register(t.id, t); });
    else Object.keys(data).forEach(function (id) { register(id, data[id]); });
    if (data.defaultTheme) defaultTheme = data.defaultTheme;
    return api;
  }

  /** 运行期从 URL 加载单个主题 JSON（异步，非必需路径） */
  function load(url, id) {
    if (!hasDOM || typeof fetch !== 'function') return Promise.reject(new Error('当前环境不支持 fetch'));
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' ' + url);
      return r.json();
    }).then(function (t) {
      register(id || t.id, t);
      return t;
    });
  }

  function get(id) { return themes[id || currentId] || null; }

  function list() {
    return order.map(function (id) {
      var t = themes[id];
      return {
        id: id, name: t.name || id, nameEn: t.nameEn || '', description: t.description || '',
        tags: t.tags || [], mode: t.mode || 'light', version: t.version || '', source: t.source || ''
      };
    });
  }

  function tokens(id) {
    var t = themes[id || currentId];
    if (!t) { warn('未找到主题：' + (id || currentId)); return {}; }
    var out = {};
    Object.keys(t.tokens).forEach(function (k) { out[k] = t.tokens[k]; });
    return out;
  }

  /** 生成可复制的静态 CSS（供构建期引入或粘贴进项目） */
  function css(id) {
    var t = tokens(id);
    var lines = Object.keys(t).map(function (k) { return '  ' + k + ': ' + t[k] + ';'; });
    return ':root {\n' + lines.join('\n') + '\n}\n';
  }

  function prompt(id, lang) {
    var t = themes[id || currentId];
    if (!t || !t.prompt) return '';
    return t.prompt[lang || 'zh'] || t.prompt.zh || '';
  }

  /* ---------------- 应用变量 ---------------- */

  function applyTokens(el, id) {
    var t = tokens(id);
    Object.keys(t).forEach(function (k) { el.style.setProperty(k, t[k]); });
    el.setAttribute('data-ld-theme', id);
    return Object.keys(t);
  }

  function clearTokens(el, keys) {
    (keys || []).forEach(function (k) { el.style.removeProperty(k); });
    if (el.getAttribute('data-ld-theme')) el.removeAttribute('data-ld-theme');
  }

  function injectFonts(t) {
    if (!hasDOM || !t || !t.font || !t.font.webfonts || !t.font.webfonts.length) return;
    t.font.webfonts.forEach(function (url, i) {
      var key = 'ld-font-' + t.id.replace(/[^a-z0-9_-]/gi, '') + '-' + i;
      if (document.getElementById(key)) return;
      var link = document.createElement('link');
      link.id = key;
      link.rel = 'stylesheet';
      link.href = url;
      link.media = 'print';                     /* 异步加载，不阻塞首屏 */
      link.onload = function () { link.media = 'all'; };
      link.onerror = function () { warn('Web Font 加载失败，已回退系统字体：' + url); link.remove(); };
      document.head.appendChild(link);
    });
  }

  /* 主题切换后同步点阵配色：改写 data-ld-dots 的 JSON 配置，再择机重启动效 */
  function syncDotColors() {
    if (!hasDOM) return;
    var t = themes[currentId];
    var colors = t && t.motion && t.motion.dotColors;
    if (!colors || !colors.length) return;
    var els = document.querySelectorAll('[data-ld-dots]');
    Array.prototype.forEach.call(els, function (el) {
      var cfg = {};
      var raw = el.getAttribute('data-ld-dots');
      if (raw) {
        try { cfg = JSON.parse(raw) || {}; }
        catch (e) { warn('无法解析 data-ld-dots，已使用默认配置：' + raw, e); cfg = {}; }
      }
      cfg.colors = colors.slice();
      el.setAttribute('data-ld-dots', JSON.stringify(cfg));
    });
  }

  /** 全局切换主题（写入 <html> 内联样式，优先级高于任何 CSS 规则） */
  function use(id, target) {
    if (!themes[id]) { warn('未知主题：' + id + '；可用：' + order.join(', ')); return api; }
    currentId = id;
    if (!hasDOM) return api;
    var el = target || document.documentElement;
    if (appliedTarget && appliedTarget !== el) clearTokens(appliedTarget, appliedKeys);
    clearTokens(el, appliedKeys);
    appliedKeys = applyTokens(el, id);
    appliedTarget = el;
    injectFonts(themes[id]);
    syncDotColors();
    if (motionStarted && api.motion && typeof api.motion.destroy === 'function') {
      try {
        api.motion.destroy();
        api.motion.init();
      } catch (e) { warn('切换主题后重启动效失败（视觉样式不受影响）', e); }
    }
    emit('change', { id: id, theme: themes[id], target: el });
    return api;
  }

  /** 组件级换肤：把令牌写到指定元素上，同页可并存多个主题。返回 restore() */
  function scoped(el, id) {
    if (!el || !el.style) { warn('scoped 需要有效的 DOM 元素'); return function () {}; }
    if (!themes[id]) { warn('未知主题：' + id); return function () {}; }
    var keys = applyTokens(el, id);
    return function restore() { clearTokens(el, keys); };
  }

  /** 移除全局主题（回到 lingdraw.css 默认令牌） */
  function reset() {
    if (appliedTarget && hasDOM) clearTokens(appliedTarget, appliedKeys);
    appliedTarget = null; appliedKeys = []; currentId = null;
    emit('change', { id: null, theme: null, target: null });
    return api;
  }

  function current() { return currentId; }

  /* ---------------- 事件 ---------------- */

  function on(name, fn) {
    if (typeof fn !== 'function') return api;
    (listeners[name] || (listeners[name] = [])).push(fn);
    return api;
  }
  function off(name, fn) {
    var arr = listeners[name];
    if (!arr) return api;
    listeners[name] = fn ? arr.filter(function (f) { return f !== fn; }) : [];
    return api;
  }

  /* ---------------- 配置与一站式初始化 ---------------- */

  function configure(opt) {
    opt = opt || {};
    if (opt.defaultTheme) defaultTheme = opt.defaultTheme;
    if (opt.themes) registerBundled(opt.themes);
    return api;
  }

  /**
   * init({ theme, target, motion, motionOptions, themes })
   * theme 缺省顺序：显式参数 > configure.defaultTheme > <html data-ld-theme> > 第一个已注册主题
   */
  function init(opt) {
    opt = opt || {};
    if (typeof console !== 'undefined' && console.info) {
      console.info('[LingDraw] © 2026 LingDraw.320300.com · MIT + 附加署名条款：请保留文件顶部版权头 · github.com/lichuxin90/LingDraw');
    }
    if (opt.themes) registerBundled(opt.themes);
    if (!order.length) warn('尚未注册任何主题。请引入 lingdraw.bundle.js，或调用 LingDraw.register() / load()');
    var fromAttr = hasDOM ? document.documentElement.getAttribute('data-ld-theme') : null;
    var id = opt.theme || defaultTheme || fromAttr || order[0];
    if (id && themes[id]) use(id, opt.target);
    if (opt.motion !== false && api.motion && typeof api.motion.init === 'function') {
      api.motion.init(opt.motionOptions || {});
      motionStarted = true;
    } else if (opt.motion !== false && !api.motion) {
      warn('未检测到动效引擎；如需 data-ld-* 动效，请额外引入 lingdraw.motion.js（或直接用 bundle）');
    }
    return api;
  }

  /** 手动重启动效（用于动态插入 DOM 后） */
  function refreshMotion() {
    if (!api.motion || typeof api.motion.destroy !== 'function') return api;
    try { api.motion.destroy(); api.motion.init(); motionStarted = true; }
    catch (e) { warn('重启动效失败', e); }
    return api;
  }

  var api = {
    version: VERSION,
    register: register,
    registerBundled: registerBundled,
    load: load,
    configure: configure,
    init: init,
    use: use,
    scoped: scoped,
    reset: reset,
    current: current,
    get: get,
    list: list,
    tokens: tokens,
    css: css,
    prompt: prompt,
    on: on,
    off: off,
    refreshMotion: refreshMotion,
    motion: null
  };

  /* 若动效引擎先于本文件加载，自动接管（factory 作用域与外层 UMD 参数不共享） */
  var g = typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : null);
  if (g && g.LingDrawMotion) api.motion = g.LingDrawMotion;

  return api;
});
