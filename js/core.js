/* ============================================================
   Win7 网页仿真桌面 —— 核心引擎
   窗口管理器 / 任务栏 / 开始菜单 / 桌面 / 系统设置
   ============================================================ */
(function (global) {
  'use strict';

  var W = global.Win7 = global.Win7 || {};
  W.version = '1.0';
  W.apps = {};
  W.windows = {};
  W.zTop = 100;
  W.winSeq = 0;
  W.activeWin = null;
  W.desktopMode = false;

  /* ---------- 通用工具 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pad(n) { return String(n).padStart(2, '0'); }
  W.$ = $; W.$$ = $$; W.el = el; W.clamp = clamp;

  /* ---------- 图标库（内联 SVG） ---------- */
  function s(inner, extra) {
    return '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg"' + (extra || '') + '>' + inner + '</svg>';
  }
  var ICONS = {
    computer: s('<rect x="5" y="8" width="38" height="27" rx="2" fill="#dfe9f3" stroke="#7b8fa5" stroke-width="2"/><rect x="8" y="11" width="32" height="21" fill="#2b7fc4"/><path d="M2 38h44l-3 4H5z" fill="#9db2c8"/><rect x="17" y="36" width="14" height="3" fill="#9db2c8"/><path d="M12 26q5-9 10 0t10 0" stroke="#bfe3ff" stroke-width="2" fill="none"/>'),
    recycle: s('<path d="M14 13h20l-2 27H16z" fill="#bcd3e6" stroke="#6f8aa3" stroke-width="2"/><path d="M11 9h26v5H11z" fill="#7fb2dd" stroke="#4d7ba3" stroke-width="2"/><path d="M19 9V6h10v3" stroke="#4d7ba3" stroke-width="2" fill="none"/><path d="M20 20v13m8-13v13" stroke="#6f8aa3" stroke-width="2"/>'),
    explorer: s('<path d="M4 12h15l4 5h21v22H4z" fill="#f7c948" stroke="#c99a1f" stroke-width="2"/><path d="M4 18h40v21H4z" fill="#ffd85e" stroke="#d4a52a" stroke-width="2"/><path d="M8 22h32v3H8z" fill="#fff3c4" opacity=".8"/>'),
    notepad: s('<rect x="9" y="5" width="30" height="38" rx="2" fill="#fff" stroke="#7b8fa5" stroke-width="2"/><rect x="9" y="5" width="7" height="38" fill="#4a90d9"/><path d="M21 15h13M21 21h13M21 27h13M21 33h9" stroke="#9bb6cf" stroke-width="2"/>'),
    calculator: s('<rect x="8" y="4" width="32" height="40" rx="3" fill="#dde6ee" stroke="#71879c" stroke-width="2"/><rect x="12" y="8" width="24" height="9" rx="1" fill="#b9d4ea"/><g fill="#8fa6bb"><rect x="12" y="21" width="6" height="5" rx="1"/><rect x="21" y="21" width="6" height="5" rx="1"/><rect x="30" y="21" width="6" height="5" rx="1"/><rect x="12" y="29" width="6" height="5" rx="1"/><rect x="21" y="29" width="6" height="5" rx="1"/><rect x="30" y="29" width="6" height="5" rx="1"/><rect x="12" y="37" width="15" height="5" rx="1"/><rect x="30" y="37" width="6" height="5" rx="1" fill="#e08a3c"/></g>'),
    paint: s('<path d="M24 5C13 5 5 13 5 23s8 20 16 20c4 0 6-3 6-6 0-4-3-5-3-8 0-2 2-3 5-3h7c5 0 8-4 8-10C44 10 35 5 24 5z" fill="#f0c04a" stroke="#b9841a" stroke-width="2"/><circle cx="16" cy="18" r="3" fill="#e34b4b"/><circle cx="26" cy="14" r="3" fill="#4a90d9"/><circle cx="34" cy="19" r="3" fill="#57b85a"/><circle cx="15" cy="29" r="3" fill="#9b59b6"/>'),
    mines: s('<circle cx="24" cy="24" r="14" fill="#4a4a4a" stroke="#222" stroke-width="2"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" stroke="#222" stroke-width="3"/><circle cx="19" cy="19" r="3" fill="#fff" opacity=".8"/>'),
    browser: s('<circle cx="24" cy="24" r="19" fill="#2e86de"/><circle cx="24" cy="24" r="19" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/><path d="M28 9c-9 0-16 7-16 16 0 7 5 12 12 12 8 0 14-7 14-15 0-1 0-2-1-3-4 1-7-1-7-4 0-2 1-4 3-5-1-1-3-1-5-1z" fill="#f4f9ff"/><path d="M18 28c3-4 8-6 13-5" stroke="#2e86de" stroke-width="2" fill="none"/>'),
    control: s('<path d="M20 4h8l2 6 6 2 5-4 6 6-4 5 2 6 6 2v8l-6 2-2 6 4 5-6 6-5-4-6 2-2 6h-8l-2-6-6-2-5 4-6-6 4-5-2-6-6-2v-8l6-2 2-6-4-5 6-6 5 4 6-2z" fill="#d7e2ec" stroke="#7b8fa5" stroke-width="1.5"/><circle cx="24" cy="24" r="8" fill="#4a90d9"/><circle cx="24" cy="24" r="4" fill="#dce9f5"/>'),
    cmd: s('<rect x="4" y="7" width="40" height="34" rx="2" fill="#1a1a1a" stroke="#666" stroke-width="2"/><path d="M10 16l7 5-7 5M20 28h14" stroke="#7ee081" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
    expert: s('<rect x="8" y="10" width="32" height="26" rx="4" fill="#5bc0de" stroke="#2a8fa8" stroke-width="2"/><circle cx="18" cy="23" r="3.5" fill="#fff"/><circle cx="30" cy="23" r="3.5" fill="#fff"/><path d="M18 30q6 5 12 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M24 10V5m-2 0h4" stroke="#2a8fa8" stroke-width="2"/>'),
    folder: s('<path d="M4 12h15l4 5h21v22H4z" fill="#f7c948" stroke="#c99a1f" stroke-width="2"/>'),
    file: s('<path d="M11 5h18l9 9v29H11z" fill="#fff" stroke="#8aa0b4" stroke-width="2"/><path d="M29 5v9h9" fill="#dbe6f0" stroke="#8aa0b4" stroke-width="2"/><path d="M16 24h16M16 30h16M16 36h11" stroke="#a8bccd" stroke-width="2"/>'),
    help: s('<circle cx="24" cy="24" r="19" fill="#4a90d9" stroke="#2b6fb0" stroke-width="2"/><path d="M18 17a6 6 0 1 1 9 5c-2 1.5-3 2.5-3 5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="24" cy="34" r="2.5" fill="#fff"/>'),
    run: s('<circle cx="24" cy="24" r="19" fill="#6fb1e8" stroke="#2c6fb0" stroke-width="2"/><path d="M18 14l16 10-16 10z" fill="#fff"/>')
  };
  W.ICONS = ICONS;
  W.icon = function (id) { return ICONS[id] || ICONS.file; };

  /* ---------- 应用注册 ---------- */
  W.registerApp = function (def) {
    W.apps[def.id] = def;
    return def;
  };

  var ALIASES = {
    'computer':'computer','计算机':'computer','我的电脑':'computer',
    'recycle':'recyclebin','recyclebin':'recyclebin','回收站':'recyclebin',
    'explorer':'explorer','资源管理器':'explorer','文件夹':'explorer',
    'notepad':'notepad','记事本':'notepad','np':'notepad',
    'calc':'calculator','calculator':'calculator','计算器':'calculator',
    'paint':'paint','mspaint':'paint','画图':'paint',
    'mines':'minesweeper','minesweeper':'minesweeper','扫雷':'minesweeper',
    'browser':'browser','ie':'browser','internet':'browser','iexplore':'browser','浏览器':'browser',
    'control':'control','controlpanel':'control','控制面板':'control',
    'cmd':'cmd','command':'cmd','命令提示符':'cmd','终端':'cmd',
    'expert':'expert','专家':'expert','助手':'expert',
    'help':'help','帮助':'help'
  };
  W.launch = function (name, args) {
    var key = String(name || '').toLowerCase().trim();
    var id = ALIASES[key] || key;
    if (!W.apps[id]) return false;
    wm.open(id, args);
    return true;
  };

  /* ---------- 设置（持久化） ---------- */
  var DEFAULT_SETTINGS = {
    themeColor: '#1a5fb4',
    wallpaper: 'default',
    taskbarOpaque: false,
    clock24: true,
    iconSize: 'normal'
  };
  function loadSettings() {
    try {
      var raw = localStorage.getItem('win7_desktop_settings');
      if (raw) return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (e) {}
    return Object.assign({}, DEFAULT_SETTINGS);
  }
  W.settings = loadSettings();
  W.saveSettings = function () {
    try { localStorage.setItem('win7_desktop_settings', JSON.stringify(W.settings)); } catch (e) {}
  };

  W.applySettings = function () {
    var root = document.documentElement;
    var c = W.settings.themeColor;
    var hex = c.replace('#', '');
    function mix(hex2, t) {
      var r = parseInt(hex.substring(0,2),16), g = parseInt(hex.substring(2,4),16), b = parseInt(hex.substring(4,6),16);
      var r2 = parseInt(hex2.substring(0,2),16), g2 = parseInt(hex2.substring(2,4),16), b2 = parseInt(hex2.substring(4,6),16);
      function h(a,bb){ return Math.round(a + (bb-a)*t).toString(16).padStart(2,'0'); }
      return '#' + h(r,r2) + h(g,g2) + h(b,b2);
    }
    root.style.setProperty('--theme', c);
    root.style.setProperty('--theme-light', mix('ffffff', .32));
    root.style.setProperty('--theme-lighter', mix('ffffff', .55));
    root.style.setProperty('--theme-dark', mix('000000', .32));
    document.body.classList.toggle('taskbar-opaque', !!W.settings.taskbarOpaque);
    var wp = $('#wallpaper');
    wp.className = 'wallpaper wall-' + W.settings.wallpaper;
    W.saveSettings();
  };

  /* ---------- 窗口管理器 ---------- */
  var wm = W.wm = {};

  function makeTitleBtn(cls, label, svg, title) {
    var b = el('button', 'win-btn ' + cls);
    b.title = title; b.setAttribute('aria-label', title);
    b.innerHTML = svg || label;
    return b;
  }
  var MIN_SVG = '<svg viewBox="0 0 12 12"><path d="M2 9h8"/></svg>';
  var MAX_SVG = '<svg viewBox="0 0 12 12"><rect x="2" y="2" width="8" height="8"/></svg>';
  var RESTORE_SVG = '<svg viewBox="0 0 12 12"><rect x="1" y="3" width="7" height="7"/><path d="M4 3V1h7v7H9"/></svg>';
  var CLOSE_SVG = '<svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 2l-8 8"/></svg>';

  wm.open = function (appId, args) {
    var app = W.apps[appId];
    if (!app) { W.toast('未找到应用：' + appId, 'err'); return null; }
    if (app.single !== false) {
      for (var k in W.windows) {
        if (W.windows[k].appId === appId) {
          if (W.windows[k].minimized) wm.restore(W.windows[k]);
          wm.focus(W.windows[k]);
          if (app.onReopen) app.onReopen(W.windows[k], args);
          return W.windows[k];
        }
      }
    }
    var id = 'win' + (++W.winSeq);
    var node = el('div', 'win');
    node.dataset.id = id;
    var w = Math.min(app.width || 720, global.innerWidth - 20);
    var h = Math.min(app.height || 480, global.innerHeight - 70);
    if (global.innerWidth <= 760) { w = Math.min(w, global.innerWidth - 8); h = Math.min(h, global.innerHeight - 60); }
    var offset = (W.winSeq % 6) * 22;
    var left = clamp(Math.round((global.innerWidth - w) / 2) + offset - 40, 4, Math.max(4, global.innerWidth - w - 4));
    var top = clamp(Math.round((global.innerHeight - 70 - h) / 2) + offset - 30, 4, Math.max(4, global.innerHeight - 70 - h - 4));
    node.style.cssText = 'left:' + left + 'px;top:' + top + 'px;width:' + w + 'px;height:' + h + 'px;z-index:' + (++W.zTop);

    var title = el('div', 'win-title');
    title.innerHTML = '<span class="t-ico">' + W.icon(app.icon || appId) + '</span><span class="t-text"></span>';
    var controls = el('div', 'win-controls');
    var bMin = makeTitleBtn('min', '', MIN_SVG, '最小化');
    var bMax = makeTitleBtn('max', '', MAX_SVG, '最大化');
    var bClose = makeTitleBtn('close', '', CLOSE_SVG, '关闭');
    controls.appendChild(bMin); controls.appendChild(bMax); controls.appendChild(bClose);
    title.appendChild(controls);
    node.appendChild(title);

    var body = el('div', 'win-body');
    node.appendChild(body);
    ['n','s','w','e','nw','ne','sw','se'].forEach(function (d) {
      node.appendChild(el('div', 'rsz rsz-' + d));
    });
    $('#windows').appendChild(node);

    var winObj = {
      id: id, appId: appId, el: node, body: body, titleEl: $('.t-text', node),
      minimized: false, maximized: false, prevRect: null, cleanup: null,
      args: args || {}, titleBase: app.name || '窗口'
    };
    wm.setTitle(winObj, app.name || 'Windows');
    W.windows[id] = winObj;

    bMin.addEventListener('click', function (e) { e.stopPropagation(); wm.minimize(winObj); });
    bMax.addEventListener('click', function (e) { e.stopPropagation(); wm.toggleMax(winObj); });
    bClose.addEventListener('click', function (e) { e.stopPropagation(); wm.close(winObj); });
    title.addEventListener('dblclick', function (e) { if (e.target === title || e.target.classList.contains('t-text') || e.target.classList.contains('t-ico')) wm.toggleMax(winObj); });
    bindDrag(winObj, title);
    bindResize(winObj, node);
    node.addEventListener('pointerdown', function () { wm.focus(winObj); }, true);

    try {
      if (app.create) winObj.cleanup = app.create(winObj, body, args || {});
    } catch (err) {
      body.innerHTML = '<div style="padding:24px;color:#c33;font-family:monospace">应用启动失败：' + (err && err.message ? err.message : err) + '</div>';
      console.error(err);
    }
    renderTaskbar();
    wm.focus(winObj);
    return winObj;
  };

  wm.setTitle = function (w, t) {
    w.titleBase = t;
    if (w && w.titleEl) w.titleEl.textContent = t;
    var tb = $('.task-app[data-id="' + w.id + '"] .ta-name');
    if (tb) tb.textContent = t;
  };

  wm.focus = function (w) {
    if (!w || w.closed) return;
    if (W.activeWin === w) return;
    if (W.activeWin) W.activeWin.el.classList.remove('active');
    W.activeWin = w;
    w.el.classList.add('active');
    w.el.style.zIndex = ++W.zTop;
    $$('.task-app').forEach(function (b) { b.classList.toggle('active', b.dataset.id === w.id); });
    if (W.desktopMode) W.toggleDesktop(false);
  };

  wm.minimize = function (w) {
    if (!w || w.closed) return;
    w.minimized = true;
    w.el.classList.add('minimized');
    w.el.classList.remove('active');
    if (W.activeWin === w) W.activeWin = null;
    var b = $('.task-app[data-id="' + w.id + '"]');
    if (b) b.classList.remove('active');
  };

  wm.restore = function (w) {
    if (!w || w.closed) return;
    w.minimized = false;
    w.el.classList.remove('minimized');
    var b = $('.task-app[data-id="' + w.id + '"]');
    if (b) { b.classList.remove('flash'); }
    wm.focus(w);
  };

  wm.toggleMax = function (w) {
    if (!w || w.closed) return;
    if (!w.maximized) {
      w.prevRect = { left: w.el.offsetLeft, top: w.el.offsetTop, width: w.el.offsetWidth, height: w.el.offsetHeight };
      w.el.style.cssText = 'left:0;top:0;width:100%;height:calc(100% - var(--taskbar-h));z-index:' + (++W.zTop);
      w.el.classList.add('maximized');
      w.maximized = true;
      $('.win-btn.max', w.el).innerHTML = RESTORE_SVG;
      $('.win-btn.max', w.el).title = '还原';
    } else {
      var r = w.prevRect || { left: 40, top: 40, width: 720, height: 480 };
      w.el.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;z-index:' + (++W.zTop);
      w.el.classList.remove('maximized');
      w.maximized = false;
      $('.win-btn.max', w.el).innerHTML = MAX_SVG;
      $('.win-btn.max', w.el).title = '最大化';
    }
    wm.focus(w);
    if (w.onResize) w.onResize();
  };

  wm.close = function (w) {
    if (!w || w.closed) return;
    if (w.cleanup) { try { w.cleanup(); } catch (e) {} }
    w.closed = true;
    w.el.remove();
    delete W.windows[w.id];
    if (W.activeWin === w) {
      W.activeWin = null;
      var keys = Object.keys(W.windows);
      if (keys.length) wm.focus(W.windows[keys[keys.length - 1]]);
    }
    renderTaskbar();
  };

  wm.byApp = function (id) {
    var r = [];
    for (var k in W.windows) if (W.windows[k].appId === id) r.push(W.windows[k]);
    return r;
  };

  /* ---------- 拖拽与缩放 ---------- */
  function bindDrag(w, handle) {
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    handle.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('.win-controls')) return;
      if (w.maximized) return;
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      ox = w.el.offsetLeft; oy = w.el.offsetTop;
      handle.setPointerCapture(e.pointerId);
      wm.focus(w);
      e.preventDefault();
    });
    handle.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var nx = clamp(ox + e.clientX - sx, -w.el.offsetWidth + 90, global.innerWidth - 90);
      var ny = clamp(oy + e.clientY - sy, 0, global.innerHeight - 60);
      w.el.style.left = nx + 'px';
      w.el.style.top = ny + 'px';
    });
    function end(e) {
      if (!dragging) return;
      dragging = false;
      try { handle.releasePointerCapture(e.pointerId); } catch (err) {}
    }
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  function bindResize(w, node) {
    $$('.rsz', node).forEach(function (h) {
      var dir = h.className.split('rsz-')[1];
      var resizing = false, sx = 0, sy = 0, r = null;
      h.addEventListener('pointerdown', function (e) {
        if (w.maximized) return;
        resizing = true; sx = e.clientX; sy = e.clientY;
        r = { x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight };
        h.setPointerCapture(e.pointerId); wm.focus(w); e.preventDefault(); e.stopPropagation();
      });
      h.addEventListener('pointermove', function (e) {
        if (!resizing) return;
        var dx = e.clientX - sx, dy = e.clientY - sy, nx = r.x, ny = r.y, nw = r.w, nh = r.h;
        if (dir.indexOf('e') >= 0) nw = clamp(r.w + dx, 260, global.innerWidth - r.x);
        if (dir.indexOf('s') >= 0) nh = clamp(r.h + dy, 160, global.innerHeight - varTaskbar() - r.y);
        if (dir.indexOf('w') >= 0) { nw = clamp(r.w - dx, 260, r.x + r.w); nx = r.x + (r.w - nw); }
        if (dir.indexOf('n') >= 0) { nh = clamp(r.h - dy, 160, r.y + r.h); ny = r.y + (r.h - nh); }
        node.style.cssText += ';left:' + nx + 'px;top:' + ny + 'px;width:' + nw + 'px;height:' + nh + 'px';
      });
      function end(e) {
        if (!resizing) return;
        resizing = false;
        try { h.releasePointerCapture(e.pointerId); } catch (err) {}
        if (w.onResize) w.onResize();
      }
      h.addEventListener('pointerup', end);
      h.addEventListener('pointercancel', end);
    });
  }
  function varTaskbar() { return global.innerWidth <= 760 ? 50 : 42; }

  /* ---------- 任务栏 ---------- */
  function renderTaskbar() {
    var box = $('#taskbar-apps');
    box.innerHTML = '';
    Object.keys(W.windows).forEach(function (id) {
      var w = W.windows[id], app = W.apps[w.appId] || {};
      var b = el('button', 'task-app' + (W.activeWin === w && !w.minimized ? ' active' : ''));
      b.dataset.id = id;
      b.title = w.titleBase;
      b.innerHTML = '<span class="ta-ico">' + W.icon(app.icon || w.appId) + '</span><span class="ta-name"></span>';
      $('.ta-name', b).textContent = w.titleBase;
      b.addEventListener('click', function () {
        if (W.activeWin === w && !w.minimized) wm.minimize(w);
        else wm.restore(w);
      });
      box.appendChild(b);
    });
  }
  W.renderTaskbar = renderTaskbar;

  /* ---------- 桌面图标 ---------- */
  var DESKTOP_ICONS = [
    { app: 'computer', label: '计算机' },
    { app: 'recyclebin', label: '回收站' },
    { app: 'explorer', label: '文件资源管理器' },
    { app: 'browser', label: 'Internet Explorer' },
    { app: 'notepad', label: '记事本' },
    { app: 'calculator', label: '计算器' },
    { app: 'paint', label: '画图' },
    { app: 'minesweeper', label: '扫雷' },
    { app: 'cmd', label: '命令提示符' },
    { app: 'expert', label: '专家系统' }
  ];
  function renderDesktop() {
    var box = $('#desktop');
    box.innerHTML = '';
    DESKTOP_ICONS.forEach(function (d) {
      var n = el('div', 'desk-icon');
      n.dataset.app = d.app;
      n.innerHTML = '<div class="ico">' + W.icon(W.apps[d.app] && W.apps[d.app].icon || d.app) + '</div><div class="lbl"></div>';
      $('.lbl', n).textContent = d.label;
      n.addEventListener('click', function (e) {
        e.stopPropagation();
        $$('.desk-icon.selected').forEach(function (x) { x.classList.remove('selected'); });
        n.classList.add('selected');
      });
      n.addEventListener('dblclick', function () { W.launch(d.app); });
      var lastTouch = 0;
      n.addEventListener('touchstart', function () {
        var now = Date.now();
        if (now - lastTouch < 350) W.launch(d.app);
        lastTouch = now;
      }, { passive: true });
      box.appendChild(n);
    });
  }
  W.renderDesktop = renderDesktop;

  /* ---------- 时钟 ---------- */
  function tickClock() {
    var d = new Date();
    var h = d.getHours(), m = d.getMinutes();
    var time = W.settings.clock24 ? pad(h) + ':' + pad(m) : pad((h % 12) || 12) + ':' + pad(m) + (h < 12 ? ' AM' : ' PM');
    $('#clock-time').textContent = time;
    $('#clock-date').textContent = d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate();
  }
  W.tickClock = tickClock;

  /* ---------- Toast ---------- */
  W.toast = function (msg, type, ms) {
    var t = el('div', 'toast' + (type ? ' ' + type : ''));
    t.textContent = msg;
    $('#toast-area').appendChild(t);
    setTimeout(function () {
      t.style.transition = 'opacity .3s,transform .3s';
      t.style.opacity = '0'; t.style.transform = 'translateX(24px)';
      setTimeout(function () { t.remove(); }, 320);
    }, ms || 2600);
  };

  /* ---------- 开始菜单 ---------- */
  var sm = {
    pinned: ['browser','explorer','notepad','calculator','paint','minesweeper','cmd','expert'],
    quick: ['browser','explorer','cmd'],
    searchResults: [], searchSel: -1
  };

  function renderStartMenu() {
    var pin = $('#sm-pinned'); pin.innerHTML = '';
    sm.pinned.forEach(function (id) {
      var a = W.apps[id]; if (!a) return;
      var b = el('button', 'sm-pin');
      b.innerHTML = '<span class="pi">' + W.icon(a.icon || id) + '</span><span></span>';
      $('span:last-child', b).textContent = a.name;
      b.addEventListener('click', function () { W.launch(id); W.toggleStart(false); });
      pin.appendChild(b);
    });
    var q = $('#sm-quick'); q.innerHTML = '';
    sm.quick.forEach(function (id) {
      var a = W.apps[id]; if (!a) return;
      var b = el('button', 'sm-qbtn');
      b.title = a.name; b.innerHTML = W.icon(a.icon || id);
      b.addEventListener('click', function () { W.launch(id); W.toggleStart(false); });
      q.appendChild(b);
    });
    var ap = $('#ap-list'); ap.innerHTML = '';
    var groups = [
      { name:'附件', ids:['notepad','calculator','paint','cmd','explorer'] },
      { name:'游戏', ids:['minesweeper'] },
      { name:'系统工具', ids:['control','computer','recyclebin','browser','expert','help'] }
    ];
    groups.forEach(function (g) {
      ap.appendChild(el('div', 'ap-group', g.name));
      g.ids.forEach(function (id) {
        var a = W.apps[id]; if (!a) return;
        var b = el('button', 'ap-item');
        b.innerHTML = '<span class="pi">' + W.icon(a.icon || id) + '</span><span></span>';
        $('span:last-child', b).textContent = a.name;
        b.addEventListener('click', function () { W.launch(id); $('#all-programs').classList.add('hidden'); W.toggleStart(false); });
        ap.appendChild(b);
      });
    });
    var ql = $('#quick-launch'); ql.innerHTML = '';
    sm.quick.forEach(function (id) {
      var a = W.apps[id]; if (!a) return;
      var b = el('button', 'quick-btn');
      b.title = a.name; b.innerHTML = W.icon(a.icon || id);
      b.addEventListener('click', function () { W.launch(id); });
      ql.appendChild(b);
    });
    $$('.sm-right-row[data-app]').forEach(function (b) {
      var a = W.apps[b.dataset.app];
      if (a) $('.sm-ri', b).innerHTML = W.icon(a.icon || b.dataset.app);
    });
    var helpIco = $('.sm-right-row[data-action="help"] .sm-ri');
    if (helpIco) helpIco.innerHTML = W.icon('help');
  }
  W.renderStartMenu = renderStartMenu;

  W.toggleStart = function (force) {
    var m = $('#start-menu');
    var show = typeof force === 'boolean' ? force : m.classList.contains('hidden');
    m.classList.toggle('hidden', !show);
    $('#start-button').classList.toggle('active', show);
    if (!show) { $('#sm-power-menu').classList.add('hidden'); $('#sm-power').setAttribute('aria-expanded','false'); }
  };

  function doSearch(q) {
    var box = $('#sm-search-results');
    box.innerHTML = '';
    if (!q.trim()) { box.classList.add('hidden'); return; }
    var keys = Object.keys(W.apps).filter(function (id) {
      var a = W.apps[id];
      return (a.name + ' ' + id + ' ' + (a.keywords || '')).toLowerCase().indexOf(q.trim().toLowerCase()) >= 0;
    });
    if (!keys.length) {
      box.innerHTML = '<div style="padding:12px;color:#888;font-size:12px">没有找到匹配的程序</div>';
      box.classList.remove('hidden'); return;
    }
    sm.searchResults = keys; sm.searchSel = -1;
    keys.forEach(function (id, i) {
      var a = W.apps[id];
      var b = el('button', 'sm-result');
      b.innerHTML = W.icon(a.icon || id) + ' <span></span>';
      $('span', b).textContent = a.name;
      b.dataset.i = i;
      b.addEventListener('click', function () { W.launch(id); W.toggleStart(false); });
      box.appendChild(b);
    });
    box.classList.remove('hidden');
  }

  W.showRunDialog = function (show) {
    var d = $('#run-dialog');
    d.classList.toggle('hidden', !show);
    if (show) { $('#run-input').value = ''; setTimeout(function () { $('#run-input').focus(); }, 30); }
  };

  /* ---------- 关机 ---------- */
  W.shutdown = function (mode) {
    W.toggleStart(false);
    var s = $('#shutdown-screen'), txt = $('#shutdown-text'), boot = $('#shutdown-boot');
    s.classList.remove('hidden'); boot.classList.add('hidden');
    var labels = { shutdown:'正在关机...', restart:'正在重新启动...', logout:'正在注销...', lock:'正在锁定...', switch:'正在切换用户...' };
    txt.textContent = labels[mode] || '正在关机...';
    setTimeout(function () {
      if (mode === 'shutdown' || mode === 'restart' || mode === 'switch') {
        txt.textContent = mode === 'restart' ? '系统已准备好重新启动。' : '现在可以安全地关闭计算机。';
        boot.textContent = mode === 'shutdown' ? '重新启动系统' : '返回桌面';
        boot.classList.remove('hidden');
        boot.onclick = function () { location.reload(); };
      } else {
        s.classList.add('hidden');
        if (mode === 'logout') W.toast('已注销（演示）', 'ok');
        if (mode === 'lock') W.toast('已锁定（演示）', 'ok');
      }
    }, 1200);
  };

  /* ---------- 显示桌面 ---------- */
  W.toggleDesktop = function (force) {
    var show = typeof force === 'boolean' ? force : !W.desktopMode;
    W.desktopMode = show;
    Object.keys(W.windows).forEach(function (k) {
      var w = W.windows[k];
      if (show) { w._wasMin = w.minimized; wm.minimize(w); }
      else if (w._wasMin === false) wm.restore(w);
    });
  };

  /* ---------- 初始化 ---------- */
  function bindGlobalEvents() {
    $('#start-button').addEventListener('click', function (e) { e.stopPropagation(); W.toggleStart(); });

    document.addEventListener('pointerdown', function (e) {
      var smEl = $('#start-menu');
      if (!smEl.contains(e.target) && !$('#start-button').contains(e.target)) W.toggleStart(false);
      var ap = $('#all-programs');
      if (!ap.contains(e.target) && !e.target.closest('[data-action="all-programs"]')) ap.classList.add('hidden');
      var pm = $('#sm-power-menu');
      if (!pm.contains(e.target) && !$('#sm-power').contains(e.target)) {
        pm.classList.add('hidden'); $('#sm-power').setAttribute('aria-expanded','false');
      }
      if (!e.target.closest('.desk-icon')) $$('.desk-icon.selected').forEach(function (x) { x.classList.remove('selected'); });
    });

    $$('[data-close]').forEach(function (b) {
      b.addEventListener('click', function () { $('#' + b.dataset.close).classList.add('hidden'); });
    });

    $$('.sm-action').forEach(function (b) {
      b.addEventListener('click', function () {
        var a = b.dataset.action;
        if (a === 'all-programs') $('#all-programs').classList.toggle('hidden');
        if (a === 'run') { W.toggleStart(false); W.showRunDialog(true); }
      });
    });
    $$('.sm-right-row').forEach(function (b) {
      if (b.dataset.app) b.addEventListener('click', function () { W.launch(b.dataset.app); W.toggleStart(false); });
      if (b.dataset.action === 'help') b.addEventListener('click', function () { W.launch('help'); W.toggleStart(false); });
    });

    $('#sm-power').addEventListener('click', function () {
      var pm = $('#sm-power-menu'), open = pm.classList.toggle('hidden');
      $('#sm-power').setAttribute('aria-expanded', String(!open));
    });
    $$('#sm-power-menu button').forEach(function (b) {
      b.addEventListener('click', function () { W.shutdown(b.dataset.power); });
    });

    var search = $('#sm-search');
    search.addEventListener('input', function () { doSearch(search.value); });
    search.addEventListener('keydown', function (e) {
      var box = $('#sm-search-results');
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        var items = $$('.sm-result', box); if (!items.length) return;
        sm.searchSel = clamp(sm.searchSel + (e.key === 'ArrowDown' ? 1 : -1), 0, items.length - 1);
        items.forEach(function (it, i) { it.classList.toggle('sel', i === sm.searchSel); });
      } else if (e.key === 'Enter') {
        if (sm.searchSel >= 0 && sm.searchResults[sm.searchSel]) { W.launch(sm.searchResults[sm.searchSel]); W.toggleStart(false); }
        else if (sm.searchResults.length) { W.launch(sm.searchResults[0]); W.toggleStart(false); }
        else if (search.value.trim()) W.launch(search.value.trim());
      }
    });

    $('#run-ok').addEventListener('click', function () {
      var v = $('#run-input').value.trim(); if (!v) return;
      W.showRunDialog(false); W.launch(v);
    });
    $('#run-cancel').addEventListener('click', function () { W.showRunDialog(false); });
    $('#run-browse').addEventListener('click', function () { W.showRunDialog(false); W.launch('explorer'); });
    $('#run-input').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#run-ok').click(); });

    $('#show-desktop').addEventListener('click', function (e) { e.stopPropagation(); W.toggleDesktop(); });
    $('#tray-clock').addEventListener('click', function () { W.toast(new Date().toLocaleString('zh-CN'), 'ok'); });
    $('#tray-volume').addEventListener('click', function () { W.toast('音量：80%（演示）', 'ok'); });
    $('#tray-network').addEventListener('click', function () { W.toast('已连接：本地网络（演示）', 'ok'); });

    global.addEventListener('resize', function () {
      Object.keys(W.windows).forEach(function (k) {
        var w = W.windows[k];
        if (w.maximized) return;
        w.el.style.left = clamp(w.el.offsetLeft, 0, Math.max(0, global.innerWidth - 100)) + 'px';
        w.el.style.top = clamp(w.el.offsetTop, 0, Math.max(0, global.innerHeight - 60)) + 'px';
      });
    });
  }

  W.boot = function () {
    W.applySettings();
    renderDesktop();
    renderTaskbar();
    renderStartMenu();
    bindGlobalEvents();
    tickClock();
    setInterval(tickClock, 1000);
    W.toast('欢迎使用 Windows 7 网页仿真桌面', 'ok', 3200);
  };

})(window);
