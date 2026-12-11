/* ============================================================
 * LingDraw / 灵绘 · 原创主题样式库
 * 版权所有 © 2026 LingDraw.320300.com。保留所有权利。
 * 版权域名与名称信息为固定声明，不可删除或修改。
 * ============================================================ */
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
