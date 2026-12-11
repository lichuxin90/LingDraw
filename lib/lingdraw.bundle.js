/* ============================================================
 * LingDraw / 灵绘 · 原创主题样式库
 * 版权所有 © 2026 LingDraw.320300.com。保留所有权利。
 * 版权域名与名称信息为固定声明，不可删除或修改。
 * ============================================================ */
/* LingDraw / 灵绘 · Bundle v1.0.0
   内容：动效引擎 + 主题运行时 + 全部主题数据。零依赖、可离线。
   用法：<script src="lingdraw.bundle.js"></script>
        <script>LingDraw.init({ theme: 'lingdraw-v1' })</script>
*/

/* ==========================================================================
   LingDraw / 灵绘 · Motion Engine  v1.0.0
   零依赖动效引擎（契约层动效实现，全部由 data-ld-* 属性驱动）
   已内置于本 bundle，与主题运行时一起加载。
   全局: LingDrawMotion ；若 LingDraw 已加载，自动挂到 LingDraw.motion
   模块: dotField / reveal / tilt / parallax / scrollRotate / flow /
         mascot / header / autoPlayVideos / sparkline / init / destroy
   尊重 prefers-reduced-motion；所有模块返回 destroy()。
   ========================================================================== */

(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.LingDrawMotion = api;
  if (root.LingDraw && !root.LingDraw.motion) root.LingDraw.motion = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ---------------- 基础工具 ---------------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { a = a === undefined ? 0 : a; b = b === undefined ? 1 : b; return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var small = function () { return window.innerWidth < 980; };
  var reduce = function () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  };
  var warn = function (msg, err) {
    if (typeof console !== 'undefined' && console.warn) console.warn('[LingDraw Motion] ' + msg, err || '');
  };
  var readJSON = function (raw, fallback, label) {
    if (!raw) return fallback;
    try { return JSON.parse(raw); }
    catch (e) { warn('无法解析 ' + label + '，已使用默认值：' + raw, e); return fallback; }
  };

  /* 全局指针位置，供 3D 模块共用（pointermove 只注册一次） */
  var mx = 0, my = 0, pointerBound = false;
  function bindPointer() {
    if (pointerBound || typeof window.addEventListener !== 'function') return;
    pointerBound = true;
    window.addEventListener('pointermove', function (e) {
      mx = e.clientX / window.innerWidth * 2 - 1;
      my = e.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });
  }

  /* ---------------- 1. 像素吉祥物（LingDraw 灵绘） ---------------- */
  var PAL = { B: '#F2B21B', D: '#C98B0B', L: '#5DBB46', S: '#3E8E2F', K: '#2A2622', F: '#C98B0B', E: '#E9A21A' };
  var LEAF = ['....L..LL...', '..LLL.LLLL..', '.LLL..L.LL..', '.....SS.....'];
  var EARS = ['.....EE.....', '....EEEE....', '...EE.EE....', '....EEEE....', '...EE.EE....', '....EEEE....', '.....SS.....', '..LL.SS.LL..'];
  var BODY = ['...BBBBBB...', '..BBBBBBBB..', '.BBBBBBBBBB.', '.BBBBBBBBBB.', '.BBBBBBBBBB.', '.BBBBBBBBBB.', '..DDDDDDDD..'];
  var EYES = {
    n: [[3, 2], [3, 3], [8, 2], [8, 3]],
    happy: [[2, 3], [3, 2], [4, 3], [7, 3], [8, 2], [9, 3]]
  };

  function mascot(opt) {
    opt = opt || {};
    var px = opt.px || 8;
    var top = opt.ear ? EARS : LEAF;
    var eyes = EYES[opt.eyes] || EYES.n;
    var P = [];
    top.forEach(function (r, y) {
      Array.prototype.forEach.call(r, function (c, x) { if (c !== '.') P.push([x, y, c]); });
    });
    var o = top.length;
    BODY.forEach(function (r, y) {
      Array.prototype.forEach.call(r, function (c, x) { if (c !== '.') P.push([x, y + o, c]); });
    });
    eyes.forEach(function (p) { P.push([p[0], p[1] + o, 'K']); });
    [[3, 2], [8, 2]].forEach(function (a) {
      for (var r = 0; r < a[1]; r++) P.push([a[0], o + BODY.length + r, 'F']);
    });
    var H = o + BODY.length + 2;
    var rects = P.map(function (p) {
      return '<rect x="' + p[0] + '" y="' + p[1] + '" width="1.04" height="1.04" fill="' + PAL[p[2]] + '"/>';
    }).join('');
    return '<svg viewBox="0 0 12 ' + H + '" width="' + (12 * px) + '" height="' + (H * px) +
      '" shape-rendering="crispEdges" aria-label="LingDraw 像素吉祥物" role="img">' + rects + '</svg>';
  }

  /* 点阵里画吉祥物的 12×13 掩码 */
  var MM_MASK = (function () {
    var s = ['....X..XX...', '..XXX.XXXX..', '.XXX..X.XX..', '.....XX.....', '...XXXXXX...',
      '..XXXXXXXX..', '.XX.XXXX.XX.', '.XX.XXXX.XX.', '.XXXXXXXXXX.', '.XXXXXXXXXX.',
      '..XXXXXXXX..', '...X....X...', '...X....X...'];
    return s.map(function (r) { return Array.prototype.map.call(r, function (c) { return c === 'X'; }); });
  })();

  /* ---------------- 2. 点阵画布 ---------------- */
  var DEFAULT_COLS = ['#2f6bff', '#7b5cff', '#ff3e9a', '#f2b21b', '#2fcf5a'];

  function dotField(canvas, opt) {
    if (!canvas || !canvas.getContext) { warn('dotField: 无效的 canvas 元素'); return null; }
    opt = opt || {};
    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, cols = 0, rows = 0, cells = [], dpr = 1;
    var S = opt.spacing || 16;
    var weight = opt.weight || function (edge, fx, fy) { return fx > .45 ? .22 * (1 - Math.abs(fy - .5)) * (fx - .3) : .015; };
    var colors = opt.colors || DEFAULT_COLS;
    var colorFn = typeof opt.color === 'function'
      ? opt.color
      : function (fx, fy) { return colors[Math.floor((fx * 3 + fy * 2) * 1.2) % colors.length]; };
    var solid = opt.color && typeof opt.color !== 'function' ? opt.color : null;
    var api = { burst: 0, draw: draw, destroy: destroy };
    var last = 0;
    var ro = null;

    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.max(1, W * dpr); canvas.height = Math.max(1, H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.floor(W / S); rows = Math.floor(H / S);
      cells = Array.from({ length: Math.max(0, cols * rows) }, function () { return { a: 0, t: 0 }; });
    }

    function draw(now) {
      now = now === undefined ? performance.now() : now;
      if (!reduce() && now - last < 45) return;   // ~22fps，省电
      last = now;
      ctx.clearRect(0, 0, W, H);
      var ox = (W - (cols - 1) * S) / 2, oy = (H - (rows - 1) * S) / 2;
      var mmc = opt.mascot ? [cols - 17, rows - 18] : null;
      for (var y = 0; y < rows; y++) {
        for (var x = 0; x < cols; x++) {
          var c = cells[y * cols + x];
          if (!c) continue;
          var edge = Math.min(x, y, cols - 1 - x, rows - 1 - y) / Math.max(1, Math.min(cols, rows) / 2);
          var p = weight(edge, x / cols, y / rows) + api.burst * .25;
          if (mmc) {
            var dx = x - mmc[0], dy = y - mmc[1];
            if (dy >= -1 && dy <= MM_MASK.length && dx >= -1 && dx <= 12) {
              var on = dy >= 0 && dy < MM_MASK.length && dx >= 0 && dx < 12 && MM_MASK[dy][dx];
              c.t = on ? 1 : 0; c.a += (c.t - c.a) * .35;
              if (c.a >= .03) {
                ctx.globalAlpha = c.a; ctx.fillStyle = '#fff';
                var rm = (opt.r || 2.2) * 1.5;
                ctx.fillRect(ox + x * S - rm, oy + y * S - rm, rm * 2, rm * 2);
              }
              continue;
            }
          }
          if (Math.random() < .06) c.t = Math.random() < p ? 1 : 0;
          c.a += (c.t - c.a) * .35;
          if (c.a < .03) continue;
          ctx.globalAlpha = c.a * (opt.alpha === undefined ? 1 : opt.alpha);
          ctx.fillStyle = solid || colorFn(x / cols, y / rows);
          var r = opt.r || 2.2;
          ctx.fillRect(ox + x * S - r, oy + y * S - r, r * 2, r * 2);
        }
      }
      ctx.globalAlpha = 1;
      api.burst *= .9;
    }

    function destroy() { if (ro) ro.disconnect(); window.removeEventListener('resize', size); }
    size();
    if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(size); ro.observe(canvas); }
    else window.addEventListener('resize', size, { passive: true });
    if (reduce()) draw(performance.now());   // 降级：静态渲染一帧
    return api;
  }

  /* ---------------- 3. 滚动进场 reveal ---------------- */
  function reveal(target, opt) {
    opt = opt || {};
    var els = typeof target === 'string' ? $$(target) : (target.length !== undefined ? Array.prototype.slice.call(target) : [target]);
    els = els.filter(Boolean);
    var cls = opt.inClass || 'in';
    if (reduce() || typeof IntersectionObserver !== 'function') {
      els.forEach(function (el) { el.classList.add('rv', cls); el.style.opacity = ''; el.style.transform = ''; });
      return { destroy: function () {} };
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add(cls); io.unobserve(e.target); }
      });
    }, { threshold: opt.threshold === undefined ? .12 : opt.threshold });
    els.forEach(function (el) { el.classList.add('rv'); io.observe(el); });
    return { destroy: function () { io.disconnect(); } };
  }

  /* ---------------- 4. 鼠标倾斜 tilt ---------------- */
  function tilt(target, opt) {
    opt = opt || {};
    var els = typeof target === 'string' ? $$(target) : (target.length !== undefined ? Array.prototype.slice.call(target) : [target]);
    if (reduce()) return { destroy: function () {} };
    var deg = opt.deg || 9;
    var offs = [];
    els.filter(Boolean).forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-ld-tilt-deg')) || deg;
      var onMove = function (e) {
        var b = el.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        el.style.transform = 'rotateY(' + (x * d) + 'deg) rotateX(' + (-y * d) + 'deg) translateY(-4px)';
      };
      var onLeave = function () { el.style.transform = ''; };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', onLeave);
      offs.push(function () { el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); });
    });
    return { destroy: function () { offs.forEach(function (f) { f(); }); } };
  }

  /* ---------------- 5. 3D 视差舞台 parallax ---------------- */
  function parallax(stage, opt) {
    if (!stage) { warn('parallax: 缺少舞台元素'); return null; }
    opt = opt || {};
    bindPointer();
    var main = opt.main || $('[data-ld-parallax-main]', stage);
    var layers = opt.layers || $$('[data-ld-depth]', stage);
    var ry0 = opt.ry0 === undefined ? -16 : opt.ry0;
    var ry1 = opt.ry1 === undefined ? -4 : opt.ry1;
    var rx0 = opt.rx0 === undefined ? 8 : opt.rx0;
    var rx1 = opt.rx1 === undefined ? 2 : opt.rx1;
    var api = { frame: frame, destroy: function () {} };

    function frame() {
      var rect = stage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;   // 离屏不计算
      var p = clamp(window.scrollY / window.innerHeight);
      var ry = lerp(ry0, ry1, p) + mx * 7;
      var rx = lerp(rx0, rx1, p) - my * 5;
      if (main) main.style.transform = 'rotateY(' + ry + 'deg) rotateX(' + rx + 'deg) translateZ(' + lerp(0, 60, p) + 'px)';
      if (reduce()) return;
      layers.forEach(function (el, i) {
        var z = parseFloat(el.getAttribute('data-ld-depth')) || 100;
        var t = performance.now() / 1000 + i * 1.7;
        el.style.transform = 'translate3d(' + (mx * z * .08) + 'px,' +
          (my * z * .06 + Math.sin(t) * 6) + 'px,' + z + 'px) rotateY(' + (ry * .5) + 'deg)';
      });
    }
    return api;
  }

  /* ---------------- 6. 滚动旋转（手机 3D） ---------------- */
  function scrollRotate(el, opt) {
    if (!el) return null;
    opt = opt || {};
    bindPointer();
    var from = opt.from === undefined ? 30 : opt.from;
    var to = opt.to === undefined ? -26 : opt.to;
    var amp = opt.amp === undefined ? 3 : opt.amp;
    var period = opt.period || 1700;
    var area = opt.area || el.parentElement || el;
    function frame() {
      var r = area.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = clamp(1 - (r.top + r.height / 2) / (window.innerHeight + r.height / 2));
      var wobble = reduce() ? 0 : Math.sin(performance.now() / period) * amp;
      el.style.transform = 'rotateY(' + (lerp(from, to, p) + wobble + mx * 5) + 'deg) rotateX(' + (6 - my * 4) + 'deg)';
    }
    return { frame: frame, destroy: function () {} };
  }

  /* ---------------- 7. 3D Cover Flow ---------------- */
  function flow(container, opt) {
    if (!container) { warn('flow: 缺少容器'); return null; }
    opt = opt || {};
    bindPointer();
    var slabs = opt.slabs || $$('[data-ld-slab]', container);
    if (!slabs.length) slabs = Array.prototype.slice.call(container.children);
    var nav = opt.nav ? $$(opt.nav) : $$('[data-ld-flow-nav] button', document);
    var cap = opt.caption ? $(opt.caption) : $('[data-ld-flow-caption]', document);
    var captions = opt.captions || [];
    var interval = opt.interval || 5200;
    var rotate = opt.rotate || 32, depth = opt.depth || 260;
    var i = 0, timer = null, x0 = null, destroyed = false;

    function layout() {
      var w = container.clientWidth, sw = slabs[0] ? slabs[0].offsetWidth : w;
      var gap = sw * (small() ? .62 : .5);
      slabs.forEach(function (el, k0) {
        var k = k0 - i;
        if (k > 2) k -= slabs.length;
        if (k < -2) k += slabs.length;
        var a = Math.abs(k);
        el.style.transform = 'translateX(calc(-50% + ' + (k * gap) + 'px)) translateZ(' + (-a * depth) + 'px) rotateY(' + (-k * rotate) + 'deg)';
        el.style.zIndex = String(10 - a);
        el.style.opacity = a > 1 ? (small() ? 0 : .35) : 1;
        el.style.filter = a ? 'saturate(.7) brightness(.96)' : 'none';
        var v = el.querySelector('video');
        if (v && opt.playVideos !== false) {
          if (a === 0) {
            var pr = v.play();
            /* 浏览器自动播放策略拒绝属预期行为，保留 poster 静帧作为降级，不视为错误 */
            if (pr && pr.catch) pr.catch(function () { /* poster 静帧兜底 */ });
          } else v.pause();
        }
      });
      nav.forEach(function (b, n) { b.classList.toggle('on', n === i); });
      if (cap && captions[i]) cap.textContent = captions[i];
    }

    function go(n) {
      i = (n + slabs.length) % slabs.length;
      layout();
      clearTimeout(timer);
      if (!reduce() && interval > 0) timer = setTimeout(function () { if (!destroyed) go(i + 1); }, interval);
    }
    function onNav(e) {
      var b = e.target.closest('button');
      if (b && b.dataset.i !== undefined) go(+b.dataset.i);
    }
    function onClick(e) {
      var node = e.target;
      while (node && node !== container) {
        var idx = slabs.indexOf(node);
        if (idx !== -1) { if (idx !== i) go(idx); return; }
        node = node.parentElement;
      }
    }
    function onDown(e) { x0 = e.clientX; }
    function onUp(e) {
      if (x0 === null) return;
      var d = e.clientX - x0;
      if (Math.abs(d) > 40) go(i + (d < 0 ? 1 : -1));
      x0 = null;
    }
    function onResize() { layout(); }
    function onNavDelegate(e) {
      if (e.target.closest('[data-ld-flow-nav] button')) onNav(e);
    }
    container.addEventListener('click', onClick);
    container.addEventListener('pointerdown', onDown);
    container.addEventListener('pointerup', onUp);
    window.addEventListener('resize', onResize, { passive: true });
    if (nav.length) document.addEventListener('click', onNavDelegate);
    go(0);
    return {
      go: go, layout: layout,
      destroy: function () {
        destroyed = true; clearTimeout(timer);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('click', onNavDelegate);
        container.removeEventListener('click', onClick);
        container.removeEventListener('pointerdown', onDown);
        container.removeEventListener('pointerup', onUp);
      }
    };
  }

  /* ---------------- 8. 顶栏滚动态 ---------------- */
  function header(el, opt) {
    el = el || $('[data-ld-header]');
    if (!el) return { destroy: function () {} };
    opt = opt || {};
    var cls = opt.class || 'sc', at = opt.at === undefined ? 10 : opt.at;
    function onScroll() { el.classList.toggle(cls, window.scrollY > at); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return { destroy: function () { window.removeEventListener('scroll', onScroll); } };
  }

  /* ---------------- 9. 视频仅在可见时播放 ---------------- */
  function autoPlayVideos(target, opt) {
    opt = opt || {};
    var vids = target ? $$(target) : $$('video');
    if (typeof IntersectionObserver !== 'function') return { destroy: function () {} };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          var pr = v.play();
          if (pr && pr.catch) pr.catch(function () { /* 自动播放被策略拒绝，保留静帧，属预期降级 */ });
        } else v.pause();
      });
    }, { rootMargin: opt.rootMargin || '150px' });
    vids.forEach(function (v) { io.observe(v); });
    return { destroy: function () { io.disconnect(); } };
  }

  /* ---------------- 10. 迷你折线图 ---------------- */
  function sparkline(pts, color, opt) {
    opt = opt || {};
    var max = Math.max.apply(null, pts), min = Math.min.apply(null, pts);
    var w = opt.width || 300, h = opt.height || 46;
    var d = pts.map(function (v, i) {
      return (i ? 'L' : 'M') + (i / (pts.length - 1)) * w + ',' + (h - 2 - ((v - min) / (max - min || 1)) * (h - 8));
    }).join('');
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5"/>' +
      '<path d="' + d + 'L' + w + ',' + h + 'L0,' + h + 'Z" fill="' + color + '" opacity=".12"/></svg>';
  }

  /* ---------------- 11. 自动初始化 ---------------- */
  var started = false, frames = [], teardowns = [];

  function init(opt) {
    opt = opt || {};
    if (started) return instance;
    started = true;
    bindPointer();

    /* 像素吉祥物 */
    $$('[data-ld-mascot]').forEach(function (el) {
      el.innerHTML = mascot(readJSON(el.getAttribute('data-ld-mascot'), {}, 'data-ld-mascot'));
    });

    /* 点阵画布 */
    $$('[data-ld-dots]').forEach(function (c) {
      var cfg = readJSON(c.getAttribute('data-ld-dots'), {}, 'data-ld-dots') || {};
      var field = dotField(c, {
        spacing: cfg.spacing || parseFloat(c.getAttribute('data-ld-dots-space')) || 22,
        r: cfg.r || 2,
        alpha: cfg.alpha === undefined ? .55 : cfg.alpha,
        color: cfg.color,
        colors: cfg.colors,
        mascot: !!(cfg.mascot || c.hasAttribute('data-ld-dots-mascot')),
        weight: cfg.weight
      });
      if (field) { frames.push(field.draw); teardowns.push(field.destroy); }
    });

    /* 滚动进场 */
    var revealSel = opt.revealSelector || '[data-ld-reveal]';
    if (opt.legacyReveal) revealSel += ',.shead,.ed,.line,.ghcard,.points li';
    if ($$(revealSel).length) teardowns.push(reveal(revealSel).destroy);

    /* 鼠标倾斜 */
    if ($$('[data-ld-tilt]').length) teardowns.push(tilt('[data-ld-tilt]').destroy);

    /* 顶栏 */
    if ($('[data-ld-header]')) teardowns.push(header().destroy);

    /* 3D 视差 / 滚动旋转 */
    $$('[data-ld-parallax]').forEach(function (s) {
      var p = parallax(s); if (p) { frames.push(p.frame); teardowns.push(p.destroy); }
    });
    $$('[data-ld-scrollrotate]').forEach(function (s) {
      var p = scrollRotate(s, readJSON(s.getAttribute('data-ld-scrollrotate'), {}, 'data-ld-scrollrotate'));
      if (p) { frames.push(p.frame); teardowns.push(p.destroy); }
    });

    /* Cover flow */
    $$('[data-ld-flow]').forEach(function (f) {
      var cfg = readJSON(f.getAttribute('data-ld-flow'), {}, 'data-ld-flow') || {};
      var inst = flow(f, cfg);
      if (inst) teardowns.push(inst.destroy);
    });

    /* 视频可见播放（默认关闭，避免与 cover flow 争抢播放控制） */
    if (opt.autoPlayVideos) teardowns.push(autoPlayVideos(opt.videoSelector || 'video').destroy);

    /* 统一 rAF 主循环：只在有逐帧模块时启动 */
    if (frames.length && !reduce()) {
      (function loop(now) {
        for (var k = 0; k < frames.length; k++) frames[k](now);
        requestAnimationFrame(loop);
      })(performance.now());
    } else if (frames.length) {
      frames.forEach(function (f) { f(performance.now()); });   // 降级：只渲染一帧
    }
    return instance;
  }

  var instance = {
    version: '1.0.0',
    init: init,
    mascot: mascot,
    dotField: dotField,
    reveal: reveal,
    tilt: tilt,
    parallax: parallax,
    scrollRotate: scrollRotate,
    flow: flow,
    header: header,
    autoPlayVideos: autoPlayVideos,
    sparkline: sparkline,
    utils: { clamp: clamp, lerp: lerp, small: small, reduceMotion: reduce },
    destroy: function () {
      teardowns.forEach(function (f) { try { f(); } catch (e) { warn('destroy 异常', e); } });
      teardowns = []; frames = []; started = false;
    }
  };
  return instance;
});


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


;LingDraw.registerBundled({"lingdraw-v1":{"id":"lingdraw-v1","name":"灵绘-初版","nameEn":"LingDraw Origin","version":"1.0.0","description":"白底明艳 · 纯白高对比 + 8 色点缀 + 渐变只点亮标题里的几个字","tags":["light","high-contrast","gradient","glass","3d"],"mode":"light","source":"LingDraw original","sourceNote":"本主题为 LingDraw 原创自制主题样式：配色、字体、动效参数、设计令牌、组件与提示词均为自主设计，不依赖任何外部样式来源。","site":{"order":1,"edition":"L1","series":"L","status":"stable","releaseDate":"2026-12-11","headline":"纯白为纸，渐变为笔","subhead":"灵绘风格样式正式问世的第一套视觉语言：高对比、大留白，把颜色留给最该被看见的那几个字。","intro":["灵绘-初版是 LingDraw 的第一套正式风格，也是整套变量契约的参照实现。它用纯白底与近黑字建立极高对比，8 个强调色只占约 8% 的画面，主渐变仅出现在标题中的少数文字上，并带 8 秒流光。","所有视觉参数都以 --ld-* 变量表达：换一组值就是另一套风格，业务侧写的 ld-* 类名与组件完全不用改。因此它可以被原生 HTML、Vue、React、Web Component 直接针对性调用，也能在同一页面只给某个容器换肤。"],"features":[{"no":"01","title":"纯白高对比","desc":"#ffffff 底 / #0f1115 字 / #e7e7e2 发丝描边，大留白让内容自己说话。"},{"no":"02","title":"渐变只点亮几个字","desc":"100deg 蓝、紫、粉、黄依次过渡，8s 流光，绝不铺满背景。"},{"no":"03","title":"8 色语义槽","desc":"8 个强调色只作点缀，每个都有明确语义与可替换的变量名。"},{"no":"04","title":"克制的动效","desc":"conic 光晕、canvas 点阵、±9° 倾斜、3D cover flow，全部响应 reduced-motion。"}],"specs":[{"group":"颜色","label":"页面底色","value":"#ffffff"},{"group":"颜色","label":"主文字","value":"#0f1115"},{"group":"颜色","label":"描边","value":"#e7e7e2"},{"group":"颜色","label":"主强调色","value":"#7b5cff"},{"group":"渐变","label":"主渐变","value":"100deg 蓝、紫、粉、黄依次过渡"},{"group":"字体","label":"中文标题","value":"800 / 1.06 / -.03em"},{"group":"字体","label":"等宽标签","value":"JetBrains Mono 11px / .12em"},{"group":"形状","label":"卡片圆角","value":"22px · 按钮 999px"},{"group":"效果","label":"玻璃模糊","value":"blur(14px)"},{"group":"动效","label":"滚动进场","value":".9s cubic-bezier(.2,.7,.2,1)"},{"group":"布局","label":"内容最大宽","value":"1360px"}],"useCases":["产品落地页","文档与博客","SaaS 控制台","个人作品集"],"changelog":[{"version":"1.0.0","date":"2026-12-11","text":"灵绘风格样式正式问世：作为 LingDraw 契约的首个参照实现发布，纳入灵绘品牌并定名「灵绘-初版」。"}],"accent":"#7b5cff"},"tokens":{"--ld-bg":"#ffffff","--ld-bg-2":"#f6f6f3","--ld-fg":"#0f1115","--ld-muted":"#5f6470","--ld-border":"#e7e7e2","--ld-on-accent":"#ffffff","--ld-accent-1":"#f2b21b","--ld-accent-2":"#2fcf5a","--ld-accent-3":"#7b5cff","--ld-accent-4":"#2f6bff","--ld-accent-5":"#ff6a2b","--ld-accent-6":"#ff3e9a","--ld-accent-7":"#12b8e9","--ld-accent-8":"#12b886","--ld-primary":"#7b5cff","--ld-success":"#2fcf5a","--ld-info":"#2f6bff","--ld-warn":"#f2b21b","--ld-danger":"#ff3e9a","--ld-gradient":"linear-gradient(100deg,#2f6bff 0%,#7b5cff 35%,#ff3e9a 65%,#f2b21b 100%)","--ld-gradient-conic":"conic-gradient(from 200deg at 50% 50%,#2f6bff,#7b5cff,#ff3e9a,#f2b21b,#2fcf5a,#2f6bff)","--ld-gradient-soft":"linear-gradient(150deg,#f1ecff,#ffe9f3 60%,#fff6dc)","--ld-font-zh":"\"PingFang SC\",\"Hiragino Sans GB\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif","--ld-font-mono":"\"JetBrains Mono\",ui-monospace,\"SF Mono\",Menlo,Consolas,monospace","--ld-font-serif":"\"Instrument Serif\",Georgia,\"Times New Roman\",serif","--ld-font-pixel":"\"Silkscreen\",\"JetBrains Mono\",monospace","--ld-fs-hero":"clamp(38px,5vw,78px)","--ld-fs-h2":"clamp(34px,4.4vw,64px)","--ld-fs-body":"18px","--ld-ls-tight":"-.03em","--ld-ls-mono":".12em","--ld-r-pill":"999px","--ld-r-sm":"8px","--ld-r-md":"12px","--ld-r-lg":"22px","--ld-r-xl":"28px","--ld-shadow-hover":"0 8px 20px rgba(15,17,21,.08)","--ld-shadow-card":"0 20px 40px -30px rgba(15,17,21,.25)","--ld-shadow-float":"0 20px 40px -10px rgba(15,17,21,.18)","--ld-glass":"rgba(255,255,255,.72)","--ld-glass-strong":"rgba(255,255,255,.88)","--ld-blur":"blur(14px)","--ld-d-fast":".2s","--ld-d-mid":".3s","--ld-d-card":".55s","--ld-d-flow":".8s","--ld-d-reveal":".9s","--ld-d-sheen":"8s","--ld-d-aura":"24s","--ld-d-pulse":"1.8s","--ld-d-bob":"3s","--ld-e-out":"cubic-bezier(.2,.7,.2,1)","--ld-e-flow":"cubic-bezier(.2,.8,.2,1)","--ld-e-pop":"cubic-bezier(.2,.9,.25,1.2)","--ld-aura-blur":"90px","--ld-aura-opacity":".28","--ld-tilt-deg":"9deg","--ld-flow-ry":"32deg","--ld-flow-z":"260px","--ld-dot-spacing":"22px","--ld-dot-r":"2px","--ld-dot-alpha":".55","--ld-max":"1360px","--ld-pad":"24px","--ld-gap":"20px"},"swatches":[{"key":"--ld-bg","label":"BG","desc":"页面底色 · 纯白"},{"key":"--ld-bg-2","label":"BG2","desc":"次级面 · 微暖浅灰"},{"key":"--ld-fg","label":"INK","desc":"主文字 · 近黑带蓝"},{"key":"--ld-muted","label":"MUTE","desc":"次要文字 · 冷灰"},{"key":"--ld-border","label":"LINE","desc":"1px 描边 / 分隔线"},{"key":"--ld-accent-1","label":"A1","desc":"黄 · 品牌主色"},{"key":"--ld-accent-2","label":"A2","desc":"绿 · 成功 / 增长"},{"key":"--ld-accent-3","label":"A3","desc":"紫 · 焦点 / 链接"},{"key":"--ld-accent-4","label":"A4","desc":"蓝 · 渐变起点"},{"key":"--ld-accent-5","label":"A5","desc":"橙 · 复盘 / 提醒"},{"key":"--ld-accent-6","label":"A6","desc":"粉 · 转化"},{"key":"--ld-accent-7","label":"A7","desc":"青 · 状态提醒"},{"key":"--ld-accent-8","label":"A8","desc":"墨绿 · 辅助"}],"font":{"webfonts":["https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Silkscreen&display=swap"],"note":"中文走系统字体栈，不加载中文 Web Font；西文三款异步加载并带系统回退。"},"motion":{"dotColors":["#2f6bff","#7b5cff","#ff3e9a","#f2b21b","#2fcf5a"],"params":{"dotSpacing":22,"dotRadius":2,"dotAlpha":0.55,"auraBlur":"90px","auraOpacity":0.28,"tiltDeg":9,"flowRotateY":32,"flowTranslateZ":260}},"prompt":{"zh":"纯白底 #ffffff、近黑字 #0f1115、极浅描边 #e7e7e2，高对比大留白；8 色强调仅作点缀（约 8%），主渐变 100deg 蓝、紫、粉、黄依次过渡，只用于标题中的少数文字并带 8s 流光。中文系统字体栈，标题 800 字重 / -.03em / 1.06 行高；JetBrains Mono 11px 大写字距 .12em 作标签；Instrument Serif 仅用于价格。药丸按钮 999px、卡片 22px + 1px 描边、顶栏 blur(14px) 毛玻璃、极淡投影、内容最大宽 1360px。动效：conic 光晕 blur(90px) 24s 旋转、canvas 彩色点阵、±9deg 鼠标倾斜、3D cover flow、.9s 滚动进场。禁用框架 / 图标库 / emoji 主视觉 / 中文 Web Font / 满屏渐变；必须响应 prefers-reduced-motion。","en":"Pure white #ffffff canvas, near-black #0f1115 text, hairline #e7e7e2 borders, generous whitespace. Eight accent colors used sparingly (~8%); the 100deg blue-violet-pink-yellow gradient highlights only a few words in headings with an 8s sheen. Chinese system font stack, headings at weight 800 / -.03em / 1.06 line-height; JetBrains Mono 11px uppercase labels at .12em tracking; Instrument Serif for prices only. 999px pill buttons, 22px cards with 1px borders, blur(14px) glass header, very soft shadows, 1360px max width. Motion: conic aura blur(90px) spinning 24s, canvas dot field, +/-9deg tilt, 3D cover flow, .9s scroll reveal. No frameworks, icon libraries, emoji as hero, Chinese webfonts or full-bleed gradients; honor prefers-reduced-motion."}},"midnight":{"id":"midnight","name":"午夜霓虹","nameEn":"Midnight Neon","version":"1.0.0","description":"深底霓虹 · 近黑蓝底 + 冷色高饱和强调 + 玻璃面板与霓虹描边","tags":["dark","neon","glass","gradient"],"mode":"dark","source":"LingDraw original","sourceNote":"灵绘原创主题，用于演示「同一套契约下并列多个风格」。","tokens":{"--ld-bg":"#0b0d12","--ld-bg-2":"#151a24","--ld-fg":"#eef1f7","--ld-muted":"#98a2b3","--ld-border":"#2a3140","--ld-on-accent":"#0b0d12","--ld-accent-1":"#ffd166","--ld-accent-2":"#4ade80","--ld-accent-3":"#a78bfa","--ld-accent-4":"#60a5fa","--ld-accent-5":"#fb923c","--ld-accent-6":"#f472b6","--ld-accent-7":"#22d3ee","--ld-accent-8":"#2dd4bf","--ld-primary":"#a78bfa","--ld-success":"#4ade80","--ld-info":"#60a5fa","--ld-warn":"#ffd166","--ld-danger":"#f472b6","--ld-gradient":"linear-gradient(100deg,#22d3ee 0%,#a78bfa 40%,#f472b6 70%,#ffd166 100%)","--ld-gradient-conic":"conic-gradient(from 200deg at 50% 50%,#22d3ee,#a78bfa,#f472b6,#ffd166,#4ade80,#22d3ee)","--ld-gradient-soft":"linear-gradient(150deg,#1a1740,#2a1436 60%,#10202a)","--ld-font-zh":"\"PingFang SC\",\"Hiragino Sans GB\",\"Noto Sans SC\",\"Microsoft YaHei\",system-ui,sans-serif","--ld-font-mono":"\"JetBrains Mono\",ui-monospace,\"SF Mono\",Menlo,Consolas,monospace","--ld-font-serif":"\"Instrument Serif\",Georgia,\"Times New Roman\",serif","--ld-font-pixel":"\"Silkscreen\",\"JetBrains Mono\",monospace","--ld-fs-hero":"clamp(38px,5vw,78px)","--ld-fs-h2":"clamp(34px,4.4vw,64px)","--ld-fs-body":"18px","--ld-ls-tight":"-.03em","--ld-ls-mono":".12em","--ld-r-pill":"999px","--ld-r-sm":"8px","--ld-r-md":"12px","--ld-r-lg":"22px","--ld-r-xl":"28px","--ld-shadow-hover":"0 8px 24px rgba(0,0,0,.55)","--ld-shadow-card":"0 20px 50px -30px rgba(0,0,0,.9)","--ld-shadow-float":"0 24px 50px -12px rgba(0,0,0,.7)","--ld-glass":"rgba(11,13,18,.72)","--ld-glass-strong":"rgba(11,13,18,.88)","--ld-blur":"blur(14px)","--ld-d-fast":".2s","--ld-d-mid":".3s","--ld-d-card":".55s","--ld-d-flow":".8s","--ld-d-reveal":".9s","--ld-d-sheen":"8s","--ld-d-aura":"24s","--ld-d-pulse":"1.8s","--ld-d-bob":"3s","--ld-e-out":"cubic-bezier(.2,.7,.2,1)","--ld-e-flow":"cubic-bezier(.2,.8,.2,1)","--ld-e-pop":"cubic-bezier(.2,.9,.25,1.2)","--ld-aura-blur":"100px","--ld-aura-opacity":".34","--ld-tilt-deg":"9deg","--ld-flow-ry":"32deg","--ld-flow-z":"260px","--ld-dot-spacing":"22px","--ld-dot-r":"2px","--ld-dot-alpha":".6","--ld-max":"1360px","--ld-pad":"24px","--ld-gap":"20px"},"swatches":[{"key":"--ld-bg","label":"BG","desc":"页面底色 · 近黑蓝"},{"key":"--ld-bg-2","label":"BG2","desc":"次级面 · 深蓝灰"},{"key":"--ld-fg","label":"INK","desc":"主文字 · 冷白"},{"key":"--ld-muted","label":"MUTE","desc":"次要文字 · 石板灰"},{"key":"--ld-border","label":"LINE","desc":"1px 描边 / 分隔线"},{"key":"--ld-accent-1","label":"A1","desc":"琥珀 · 品牌主色"},{"key":"--ld-accent-2","label":"A2","desc":"薄荷 · 成功"},{"key":"--ld-accent-3","label":"A3","desc":"薰衣草 · 焦点"},{"key":"--ld-accent-4","label":"A4","desc":"湖蓝 · 渐变起点"},{"key":"--ld-accent-5","label":"A5","desc":"珊瑚 · 提醒"},{"key":"--ld-accent-6","label":"A6","desc":"霓虹粉 · 转化"},{"key":"--ld-accent-7","label":"A7","desc":"青 · 信息"},{"key":"--ld-accent-8","label":"A8","desc":"青绿 · 辅助"}],"font":{"webfonts":["https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Silkscreen&display=swap"],"note":"与灵绘-初版共用一个字体契约，仅换色；证明「换肤不改业务代码」。"},"motion":{"dotColors":["#22d3ee","#a78bfa","#f472b6","#ffd166","#4ade80"],"params":{"dotSpacing":22,"dotRadius":2,"dotAlpha":0.6,"auraBlur":"100px","auraOpacity":0.34,"tiltDeg":9,"flowRotateY":32,"flowTranslateZ":260}},"site":{"order":2,"edition":"L2","series":"L","status":"stable","releaseDate":"2026-12-11","headline":"把白昼关掉，让霓虹说话","subhead":"同一套 --ld-* 契约下的深色变体：不动一行业务代码，只换一组变量值。","intro":["午夜霓虹是灵绘系列的第二套风格，用来证明「主题即数据」不是口号：它与灵绘-初版共用完全相同的 ld-* 组件和 65 个变量槽，只把颜色、玻璃透明度、阴影与光晕参数换掉。","在业务侧，从白底切到深底只需要 LingDraw.use('midnight')；若只想让某个容器变深，调用 LingDraw.scoped(el, 'midnight') 即可同页并存。"],"features":[{"no":"01","title":"近黑蓝底","desc":"#0b0d12 底 / #eef1f7 冷白字，深色不等于低对比。"},{"no":"02","title":"冷调霓虹","desc":"青、薰衣草、霓虹粉、琥珀依次过渡，8 色高饱和强调只作点缀。"},{"no":"03","title":"深色玻璃","desc":"半透明面板 + blur(14px)，纯黑大扩散投影托起层次。"},{"no":"04","title":"契约不变","desc":"组件类名、字号阶梯、动效模块与灵绘-初版完全一致。"}],"specs":[{"group":"颜色","label":"页面底色","value":"#0b0d12"},{"group":"颜色","label":"主文字","value":"#eef1f7"},{"group":"颜色","label":"描边","value":"#2a3140"},{"group":"颜色","label":"主强调色","value":"#a78bfa"},{"group":"渐变","label":"主渐变","value":"100deg 青、薰衣草、霓虹粉、琥珀依次过渡"},{"group":"字体","label":"中文标题","value":"800 / 1.06 / -.03em"},{"group":"形状","label":"卡片圆角","value":"22px · 按钮 999px"},{"group":"效果","label":"玻璃模糊","value":"blur(14px)"},{"group":"效果","label":"光晕","value":"blur(100px) / opacity .34"},{"group":"布局","label":"内容最大宽","value":"1360px"}],"useCases":["开发者工具","数据看板","夜间模式","游戏与社区"],"changelog":[{"version":"1.0.0","date":"2026-12-11","text":"作为灵绘系列第 2 套风格发布，用于验证同一契约下并列多个风格。"}],"accent":"#a78bfa"},"prompt":{"zh":"近黑蓝底 #0b0d12、冷白字 #eef1f7、石板灰次要文字 #98a2b3、深蓝灰描边 #2a3140；大留白高对比，8 色冷调高饱和强调仅作点缀，主渐变 100deg 青、薰衣草、霓虹粉、琥珀依次过渡，只点亮标题中少数文字并带 8s 流光。玻璃面板使用深色半透明 + blur(14px)，卡片 22px 圆角配霓虹描边，阴影用纯黑大扩散。字体与字号阶梯沿用灵绘契约；动效增加光晕模糊至 100px、透明度 .34。必须响应 prefers-reduced-motion。","en":"Near-black blue #0b0d12 canvas, cool white #eef1f7 text, slate #98a2b3 secondary, deep blue-grey #2a3140 hairlines; generous whitespace and high contrast. Eight cool saturated accents used sparingly; 100deg cyan-lavender-neon-pink-amber gradient highlights only a few words with an 8s sheen. Dark translucent glass panels with blur(14px), 22px cards with neon borders, pure-black diffused shadows. Typography follows the LingDraw contract; aura blur increased to 100px at .34 opacity. Honor prefers-reduced-motion."}}});
;LingDraw.configure({ defaultTheme: "lingdraw-v1" });
