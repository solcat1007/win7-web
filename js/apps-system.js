/* ============================================================
   Win7 仿真桌面 —— 系统应用
   资源管理器 / 控制面板 / 浏览器 / 回收站 / CMD / 帮助
   ============================================================ */
(function (global) {
  'use strict';
  var W = global.Win7, $ = W.$, $$ = W.$$, el = W.el;

  /* ============ 虚拟文件系统 ============ */
  var FS = {
    '/': [
      { n:'本地磁盘 (C:)', t:'folder', p:'/C:' },
      { n:'回收站', t:'folder', p:'/Recycle Bin', icon:'recycle' },
      { n:'控制面板', t:'folder', p:'/Control Panel', icon:'control' }
    ],
    '/C:': [
      { n:'用户', t:'folder', p:'/C:/Users' },
      { n:'Windows', t:'folder', p:'/C:/Windows', icon:'control' },
      { n:'Program Files', t:'folder', p:'/C:/Program Files' },
      { n:'boot.ini', t:'file', icon:'file', app:'notepad' }
    ],
    '/C:/Users': [
      { n:'Administrator', t:'folder', p:'/C:/Users/Administrator' },
      { n:'Public', t:'folder', p:'/C:/Users/Public' }
    ],
    '/C:/Users/Administrator': [
      { n:'桌面', t:'folder', p:'/C:/Users/Administrator/Desktop' },
      { n:'文档', t:'folder', p:'/C:/Users/Administrator/Documents' },
      { n:'图片', t:'folder', p:'/C:/Users/Administrator/Pictures' },
      { n:'下载', t:'folder', p:'/C:/Users/Administrator/Downloads' },
      { n:'NTUSER.DAT', t:'file', icon:'file' }
    ],
    '/C:/Users/Administrator/Desktop': [
      { n:'欢迎使用.txt', t:'file', icon:'notepad', app:'notepad', content:'欢迎使用 Windows 7 网页仿真桌面！\n\n这是一个纯静态网页项目，所有应用都可以直接交互使用。\n\n试试开始菜单、任务栏，还有隐藏彩蛋。' },
      { n:'画图作品.png', t:'file', icon:'paint', app:'paint' },
      { n:'扫雷.lnk', t:'file', icon:'mines', app:'minesweeper' }
    ],
    '/C:/Users/Administrator/Documents': [
      { n:'工作笔记.txt', t:'file', icon:'notepad', app:'notepad', content:'工作笔记\n\n- 完成项目文档\n- 整理会议纪要\n- 记得备份重要文件' },
      { n:'待办事项.txt', t:'file', icon:'notepad', app:'notepad', content:'待办：\n1. 探索彩蛋\n2. 玩一局扫雷\n3. 用画图创作' },
      { n:'新文件夹', t:'folder', p:'/C:/Users/Administrator/Documents/新文件夹' }
    ],
    '/C:/Users/Administrator/Documents/新文件夹': [],
    '/C:/Users/Administrator/Pictures': [
      { n:'壁纸收藏.bmp', t:'file', icon:'paint', app:'paint' }
    ],
    '/C:/Users/Administrator/Downloads': [
      { n:'setup.exe', t:'file', icon:'file' },
      { n:'readme.txt', t:'file', icon:'notepad', app:'notepad', content:'这是一个模拟的下载文件。' }
    ],
    '/C:/Users/Public': [{ n:'公共文档', t:'folder', p:'/C:/Users/Public/Documents' }],
    '/C:/Users/Public/Documents': [],
    '/C:/Windows': [
      { n:'System32', t:'folder', p:'/C:/Windows/System32', icon:'cmd' },
      { n:'notepad.exe', t:'file', icon:'notepad', app:'notepad' },
      { n:'calc.exe', t:'file', icon:'calculator', app:'calculator' }
    ],
    '/C:/Windows/System32': [
      { n:'cmd.exe', t:'file', icon:'cmd', app:'cmd' },
      { n:'minesweeper.exe', t:'file', icon:'mines', app:'minesweeper' }
    ],
    '/C:/Program Files': [
      { n:'Internet Explorer', t:'folder', p:'/C:/Program Files/IE', icon:'browser' },
      { n:'Windows NT', t:'folder', p:'/C:/Program Files/Windows NT' }
    ],
    '/C:/Program Files/IE': [{ n:'iexplore.exe', t:'file', icon:'browser', app:'browser' }],
    '/C:/Program Files/Windows NT': [],
    '/Recycle Bin': [],
    '/Control Panel': []
  };
  W.FS = FS;

  W.registerApp({
    id: 'explorer', name: 'Windows 资源管理器', icon: 'explorer', width: 780, height: 520,
    keywords: '文件 文件夹 浏览',
    create: function (win, body) {
      var path = '/', history = [], hIdx = 0;
      body.innerHTML =
        '<div class="explorer">' +
          '<div class="exp-nav">' +
            '<button id="ex-back" title="后退">◀</button><button id="ex-fwd" title="前进">▶</button>' +
            '<button id="ex-up" title="上一级">▲</button>' +
            '<div class="exp-addr">计算机 <span id="ex-path"></span></div>' +
          '</div>' +
          '<div class="exp-main"><div class="exp-side">' +
            '<h4>收藏夹</h4><button data-p="/C:/Users/Administrator/Desktop">桌面</button>' +
            '<button data-p="/C:/Users/Administrator/Documents">文档</button>' +
            '<button data-p="/C:/Users/Administrator/Pictures">图片</button>' +
            '<button data-p="/C:/Users/Administrator/Downloads">下载</button>' +
            '<h4>计算机</h4><button data-p="/">计算机</button>' +
            '<button data-p="/C:">本地磁盘 (C:)</button>' +
            '<button data-p="/Recycle Bin">回收站</button>' +
            '<button data-p="/Control Panel">控制面板</button>' +
          '</div><div class="exp-list"></div></div>' +
          '<div class="exp-status">0 个对象</div>' +
        '</div>';
      var list = $('.exp-list', body), pathEl = $('#ex-path', body), status = $('.exp-status', body);
      function navigate(p, push) {
        if (p === path && push) return;
        if (push) { history = history.slice(0, hIdx + 1); history.push(p); hIdx = history.length - 1; }
        path = p;
        var items = FS[p] || [];
        pathEl.textContent = p === '/' ? '' : ' \\ ' + p.replace(/\//g, '\\');
        W.wm.setTitle(win, (p === '/' ? '计算机' : p.split('/').pop()) + ' - 资源管理器');
        list.innerHTML = '';
        items.forEach(function (it) {
          var node = el('div', 'exp-item');
          node.innerHTML = '<div class="ei">' + W.icon(it.icon || (it.t === 'folder' ? 'folder' : 'file')) + '</div><div class="en"></div>';
          $('.en', node).textContent = it.n;
          node.addEventListener('click', function () {
            $$('.exp-item.selected', list).forEach(function (x) { x.classList.remove('selected'); });
            node.classList.add('selected');
          });
          node.addEventListener('dblclick', function () { openItem(it); });
          var last = 0;
          node.addEventListener('touchstart', function () {
            var now = Date.now(); if (now - last < 350) openItem(it); last = now;
          }, { passive: true });
          list.appendChild(node);
        });
        status.textContent = items.length + ' 个对象';
        $('#ex-back').disabled = hIdx <= 0;
        $('#ex-fwd').disabled = hIdx >= history.length - 1;
        $('#ex-up').disabled = p === '/';
      }
      function openItem(it) {
        if (it.t === 'folder') {
          if (it.p === '/Recycle Bin') { W.launch('recyclebin'); return; }
          if (it.p === '/Control Panel') { W.launch('control'); return; }
          navigate(it.p, true);
        } else if (it.app) {
          W.launch(it.app, { content: it.content, fileName: it.n });
        } else {
          W.toast('无法打开：' + it.n + '（演示文件）', 'warn');
        }
      }
      $('#ex-back').addEventListener('click', function () { if (hIdx > 0) navigate(history[--hIdx], false); });
      $('#ex-fwd').addEventListener('click', function () { if (hIdx < history.length - 1) navigate(history[++hIdx], false); });
      $('#ex-up').addEventListener('click', function () {
        var p = path.replace(/\/[^/]*$/, '') || '/'; navigate(p, true);
      });
      $$('.exp-side button', body).forEach(function (b) {
        b.addEventListener('click', function () { navigate(b.dataset.p, true); });
      });
      history = ['/']; navigate('/', false);
    }
  });

  /* ============ 控制面板 ============ */
  W.registerApp({
    id: 'control', name: '控制面板', icon: 'control', width: 760, height: 540,
    keywords: '设置 主题 个性化',
    create: function (win, body) {
      var COLORS = [
        { n:'Windows 蓝', c:'#1a5fb4' }, { n:'青绿', c:'#0e7c86' },
        { n:'自然绿', c:'#2e7d32' }, { n:'琥珀橙', c:'#b8860b' },
        { n:'紫罗兰', c:'#8e24aa' }, { n:'中国红', c:'#c62828' }
      ];
      var WALLS = [
        { n:'Windows 7 默认', v:'default' }, { n:'深夜', v:'dark' },
        { n:'森林', v:'green' }, { n:'星云', v:'purple' }, { n:'日落', v:'sunset' }
      ];
      body.innerHTML =
        '<div class="control">' +
          '<h2>控制面板</h2><div class="sub">调整系统设置 —— 修改后立即生效</div>' +
          '<div class="ctrl-grid">' +
            '<div class="ctrl-card" data-c="personal"><h3>◆ 个性化</h3><div class="ctrl-inner"></div></div>' +
            '<div class="ctrl-card" data-c="system"><h3>◆ 系统信息</h3><div class="ctrl-inner"></div></div>' +
            '<div class="ctrl-card" data-c="network"><h3>◆ 网络和 Internet</h3><div class="ctrl-inner"></div></div>' +
            '<div class="ctrl-card" data-c="programs"><h3>◆ 程序和功能</h3><div class="ctrl-inner"></div></div>' +
          '</div>' +
          '<div style="margin-top:16px;font-size:11px;color:#889">提示：设置会自动保存到浏览器本地存储（localStorage）。</div>' +
        '</div>';
      var s = W.settings;
      $('[data-c="personal"] .ctrl-inner', body).innerHTML =
        '<div class="ctrl-row"><span>桌面壁纸</span><select id="set-wall">' +
          WALLS.map(function (w) { return '<option value="' + w.v + '">' + w.n + '</option>'; }).join('') + '</select></div>' +
        '<div class="ctrl-row" style="align-items:flex-start"><span style="padding-top:5px">窗口主题色</span><div class="ctrl-swatches">' +
          COLORS.map(function (c) { return '<div class="ctrl-sw" data-c="' + c.c + '" title="' + c.n + '" style="background:' + c.c + '"></div>'; }).join('') +
        '</div></div>' +
        '<div class="ctrl-row"><label class="ctrl-check"><input type="checkbox" id="set-opaque"> 任务栏不透明</label></div>' +
        '<div class="ctrl-row"><label class="ctrl-check"><input type="checkbox" id="set-24h"> 24 小时制时钟</label></div>' +
        '<button id="set-reset" style="margin-top:6px;padding:6px 12px;border:1px solid #bbb;border-radius:3px;background:#fff;font-size:12px">恢复默认设置</button>';
      $('#set-wall', body).value = s.wallpaper;
      $('#set-opaque', body).checked = s.taskbarOpaque;
      $('#set-24h', body).checked = s.clock24;
      function markColors() {
        $$('.ctrl-sw', body).forEach(function (d) { d.classList.toggle('on', d.dataset.c === W.settings.themeColor); });
      }
      markColors();
      $('#set-wall', body).addEventListener('change', function (e) { s.wallpaper = e.target.value; W.applySettings(); });
      $$('.ctrl-sw', body).forEach(function (d) {
        d.addEventListener('click', function () { s.themeColor = d.dataset.c; W.applySettings(); markColors(); });
      });
      $('#set-opaque', body).addEventListener('change', function (e) { s.taskbarOpaque = e.target.checked; W.applySettings(); });
      $('#set-24h', body).addEventListener('change', function (e) { s.clock24 = e.target.checked; W.applySettings(); W.tickClock(); });
      $('#set-reset', body).addEventListener('click', function () {
        if (!confirm('确定恢复所有默认设置吗？')) return;
        s.themeColor = '#1a5fb4'; s.wallpaper = 'default'; s.taskbarOpaque = false; s.clock24 = true;
        W.applySettings(); W.tickClock();
        $('#set-wall').value = 'default'; $('#set-opaque').checked = false; $('#set-24h').checked = true; markColors();
        W.toast('已恢复默认设置', 'ok');
      });

      $('[data-c="system"] .ctrl-inner', body).innerHTML =
        '<div class="ctrl-row"><span>操作系统</span><b>Windows 7 Ultimate (Web Sim)</b></div>' +
        '<div class="ctrl-row"><span>版本</span><span>6.1.7601 · ' + W.version + '</span></div>' +
        '<div class="ctrl-row"><span>浏览器引擎</span><span>' + navigator.userAgent.split(')')[0] + ')</span></div>' +
        '<div class="ctrl-row"><span>屏幕分辨率</span><span>' + screen.width + ' × ' + screen.height + '</span></div>' +
        '<div class="ctrl-row"><span>运行方式</span><span style="color:#2e7d32">纯静态 HTML/CSS/JS</span></div>';
      $('[data-c="network"] .ctrl-inner', body).innerHTML =
        '<div class="ctrl-row"><span>网络连接</span><b style="color:#2e7d32">已连接</b></div>' +
        '<div class="ctrl-row"><span>连接类型</span><span>本地网络（演示）</span></div>' +
        '<div class="ctrl-row"><span>IP 地址</span><span>192.168.1.' + (Math.floor(Math.random()*200)+2) + '</span></div>' +
        '<button style="margin-top:6px;padding:6px 12px;border:1px solid #bbb;border-radius:3px;background:#fff;font-size:12px" id="net-test">测试连接</button>';
      $('#net-test', body).addEventListener('click', function () { W.toast('网络正常，延迟 12ms（模拟）', 'ok'); });
      $('[data-c="programs"] .ctrl-inner', body).innerHTML =
        '<div style="font-size:12px;line-height:2;color:#444">' +
        Object.keys(W.apps).map(function (id) { return '• ' + W.apps[id].name; }).join('<br>') + '</div>' +
        '<div style="margin-top:10px;font-size:11px;color:#888">共 ' + Object.keys(W.apps).length + ' 个已安装程序</div>';
    }
  });

  /* ============ 浏览器 ============ */
  var PAGES = {
    home: {
      title: '欢迎 - Windows Internet Explorer',
      html: '<div style="background:linear-gradient(135deg,#1a5fb4,#4aa3df);color:#fff;padding:34px;border-radius:10px">' +
        '<div style="font-size:13px;letter-spacing:3px;opacity:.8">WINDOWS 7 WEB DESKTOP</div>' +
        '<h1>欢迎来到网页版 Windows 7</h1>' +
        '<p>这是一个完全由 HTML、CSS 和 JavaScript 构建的仿真桌面，无需安装任何软件，也无需后端服务。</p></div>' +
        '<h2>从这里开始</h2>' +
        '<p>试试点击左下角的 <b>开始</b> 按钮，或者在桌面上<b>双击图标</b>打开应用。任务栏会显示所有已打开的窗口。</p>' +
        '<h2>快速链接</h2>' +
        '<p><a data-go="win7">关于这个仿真项目</a> · <a data-go="apps">应用清单</a> · <a data-go="eggs">彩蛋秘籍（剧透！）</a> · <a data-go="about">技术说明</a></p>' +
        '<h2>提示</h2><p>在 <code>命令提示符</code> 中输入 <code>help</code> 可查看所有可用命令。</p>'
    },
    win7: {
      title: '关于项目 - Internet Explorer',
      html: '<h1>Windows 7 网页仿真桌面</h1>' +
        '<p>这个项目尽可能在浏览器中还原 Windows 7 的经典体验：Aero 毛玻璃任务栏、开始菜单、可拖拽缩放的窗口、系统托盘，以及一系列可直接交互的应用程序。</p>' +
        '<h2>为什么是"仿真"？</h2>' +
        '<p>真正的 Windows 7 操作系统需要虚拟化环境和授权镜像，无法在纯静态网站中运行。因此本项目采用前端仿真的方式，用代码实现视觉与交互，达到静态站点能达到的极限。</p>' +
        '<h2>技术栈</h2><p>原生 HTML + CSS + JavaScript，零依赖、零构建。可直接双击 <code>index.html</code> 打开，也可部署到任意静态托管服务。</p>' +
        '<p><a data-go="home">返回首页</a></p>'
    },
    apps: {
      title: '应用清单 - Internet Explorer',
      html: '<h1>已安装的应用程序</h1><ul style="line-height:2">' +
        '<li><b>记事本</b> —— 编辑文本，本地保存</li>' +
        '<li><b>计算器</b> —— 标准 / 科学模式，内存功能</li>' +
        '<li><b>画图</b> —— Canvas 绘图，导出 PNG</li>' +
        '<li><b>扫雷</b> —— 三种难度，完整可玩</li>' +
        '<li><b>资源管理器</b> —— 虚拟文件系统</li>' +
        '<li><b>控制面板</b> —— 壁纸 / 主题色 / 任务栏设置</li>' +
        '<li><b>Internet Explorer</b> —— 你正在使用的这个</li>' +
        '<li><b>回收站</b> —— 还原 / 清空</li>' +
        '<li><b>命令提示符</b> —— 十多个命令 + 彩蛋</li>' +
        '<li><b>专家系统</b> —— 规则推理问答助手</li></ul>' +
        '<p><a data-go="home">返回首页</a></p>'
    },
    eggs: {
      title: '彩蛋秘籍 - Internet Explorer',
      html: '<h1>彩蛋秘籍</h1><p class="br-page" style="padding:0">以下是隐藏内容，你看都看了——</p>' +
        '<h2>SOLCAT 彩蛋引擎</h2>' +
        '<p>在任意界面输入键盘秘籍 <code>↑ ↑ ↓ ↓ ← → ← → B A</code> 可触发烟花彩带；<code>Ctrl+Shift+T</code> 开启赛博模式；连续点击标题 5 次打开开发者面板；输入 <code>solcat</code> 后回车也有惊喜。</p>' +
        '<h2>其他彩蛋</h2>' +
        '<p>在命令提示符中输入 <code>solcat</code> 查看隐藏信息，输入 <code>expert</code> 打开专家系统助手；在开始菜单的"运行"中输入 <code>solcat</code>；同时按 <code>Ctrl+Alt+Delete</code> 三次触发蓝屏（点击可恢复）。</p>' +
        '<p><a data-go="home">返回首页</a></p>'
    },
    about: {
      title: '技术说明 - Internet Explorer',
      html: '<h1>技术说明</h1>' +
        '<p>本项目完全运行在浏览器本地，不向任何服务器发送数据。你的记事本文档、主题设置都保存在浏览器的 localStorage 中。</p>' +
        '<h2>兼容性</h2><p>支持现代 Chrome / Edge / Firefox / Safari 浏览器；手机与平板也可用触控操作（双击图标、拖拽窗口）。</p>' +
        '<h2>许可</h2><p>本项目为技术演示作品，Windows 是 Microsoft 公司的注册商标，本项目与 Microsoft 无关联。</p>' +
        '<p><a data-go="home">返回首页</a></p>'
    },
    search: {
      title: '搜索 - Internet Explorer',
      html: '<h1>搜索结果</h1><p>这是模拟的搜索页面，没有真正的网络请求。</p><p><a data-go="home">返回首页</a></p>'
    }
  };

  W.registerApp({
    id: 'browser', name: 'Windows Internet Explorer', icon: 'browser', width: 820, height: 580,
    keywords: '网页 上网 ie 浏览器',
    create: function (win, body) {
      var cur = 'home', history = [], idx = 0;
      body.innerHTML =
        '<div class="browser">' +
          '<div class="br-tabs"><div class="br-tab">新标签页　×</div></div>' +
          '<div class="br-nav">' +
            '<button id="br-back" title="后退">◀</button><button id="br-fwd" title="前进">▶</button>' +
            '<button id="br-refresh" title="刷新">⟳</button><button id="br-home" title="主页">⌂</button>' +
            '<div class="br-addr">地址 <input id="br-url" value="http://www.win7-desktop.local/home"></div>' +
            '<button id="br-go" title="转到">→</button>' +
          '</div>' +
          '<div class="br-content"><div class="br-page"></div></div>' +
        '</div>';
      var content = $('.br-page', body), url = $('#br-url', body);
      function go(page, push) {
        if (!PAGES[page]) page = 'search';
        if (push) { history = history.slice(0, idx + 1); history.push(page); idx = history.length - 1; }
        cur = page;
        content.innerHTML = PAGES[page].html;
        document.title = PAGES[page].title + ' — Windows 7 仿真桌面';
        url.value = 'http://www.win7-desktop.local/' + page;
        W.wm.setTitle(win, PAGES[page].title);
        $('.br-content', body).scrollTop = 0;
        $('#br-back').disabled = idx <= 0;
        $('#br-fwd').disabled = idx >= history.length - 1;
        $$('a[data-go]', content).forEach(function (a) {
          a.addEventListener('click', function () { go(a.dataset.go, true); });
        });
      }
      $('#br-back').addEventListener('click', function () { if (idx > 0) go(history[--idx], false); });
      $('#br-fwd').addEventListener('click', function () { if (idx < history.length - 1) go(history[++idx], false); });
      $('#br-refresh').addEventListener('click', function () { go(cur, false); });
      $('#br-home').addEventListener('click', function () { go('home', true); });
      $('#br-go').addEventListener('click', function () {
        var v = url.value.trim().toLowerCase();
        var m = v.match(/(?:win7-desktop\.local\/)?(\w+)/);
        go(m && PAGES[m[1]] ? m[1] : 'search', true);
      });
      url.addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#br-go').click(); });
      history = ['home']; go('home', false);
      return function () { document.title = 'Windows 7 网页仿真桌面'; };
    }
  });

  /* ============ 回收站 ============ */
  var RB_KEY = 'win7_recyclebin';
  function loadRB() {
    try {
      var d = JSON.parse(localStorage.getItem(RB_KEY));
      if (Array.isArray(d)) return d;
    } catch (e) {}
    return [
      { id:1, name:'旧版报告.txt', icon:'notepad', from:'C:\\Users\\Administrator\\文档', app:'notepad' },
      { id:2, name:'未命名图片.bmp', icon:'paint', from:'桌面', app:'paint' },
      { id:3, name:'备份 (旧).zip', icon:'file', from:'C:\\Users\\Administrator\\下载', app:null }
    ];
  }
  function saveRB(a) { try { localStorage.setItem(RB_KEY, JSON.stringify(a)); } catch (e) {} }
  W.recycleBin = loadRB();

  W.registerApp({
    id: 'recyclebin', name: '回收站', icon: 'recycle', width: 620, height: 420,
    keywords: '回收站 删除',
    create: function (win, body) {
      body.innerHTML =
        '<div class="recycle">' +
          '<div class="recycle-bar"><button id="rb-restore">还原所选项目</button>' +
            '<button id="rb-delete">永久删除</button><button id="rb-empty">清空回收站</button>' +
            '<span style="margin-left:auto;font-size:11px;color:#777" id="rb-count"></span></div>' +
          '<div class="recycle-list"></div>' +
        '</div>';
      var list = $('.recycle-list', body), sel = null;
      function render() {
        list.innerHTML = '';
        W.recycleBin = loadRB();
        $('#rb-count', body).textContent = W.recycleBin.length + ' 个对象';
        if (!W.recycleBin.length) {
          list.innerHTML = '<div class="recycle-empty">回收站是空的。</div>'; return;
        }
        W.recycleBin.forEach(function (it) {
          var n = el('div', 'recycle-item');
          n.innerHTML = '<span class="ri">' + W.icon(it.icon || 'file') + '</span><span><b></b><br><small style="color:#888"></small></span>';
          $('b', n).textContent = it.name; $('small', n).textContent = '原位置：' + it.from;
          n.addEventListener('click', function () {
            $$('.recycle-item', list).forEach(function (x) { x.style.background = ''; });
            n.style.background = '#d4e7fa'; sel = it;
          });
          n.addEventListener('dblclick', function () { if (it.app) W.launch(it.app); });
          list.appendChild(n);
        });
      }
      $('#rb-restore', body).addEventListener('click', function () {
        if (!sel) { W.toast('请先选择一个项目', 'warn'); return; }
        W.recycleBin = W.recycleBin.filter(function (x) { return x.id !== sel.id; });
        saveRB(W.recycleBin); sel = null; render(); W.toast('已还原所选项目', 'ok');
      });
      $('#rb-delete', body).addEventListener('click', function () {
        if (!sel) { W.toast('请先选择一个项目', 'warn'); return; }
        if (!confirm('确定要永久删除 "' + sel.name + '" 吗？')) return;
        W.recycleBin = W.recycleBin.filter(function (x) { return x.id !== sel.id; });
        saveRB(W.recycleBin); sel = null; render(); W.toast('已永久删除', 'ok');
      });
      $('#rb-empty', body).addEventListener('click', function () {
        if (!W.recycleBin.length) { W.toast('回收站已经是空的', 'warn'); return; }
        if (!confirm('确定要清空回收站吗？')) return;
        W.recycleBin = []; saveRB([]); sel = null; render(); W.toast('回收站已清空', 'ok');
      });
      render();
    }
  });

  /* ============ 命令提示符 ============ */
  W.registerApp({
    id: 'cmd', name: '命令提示符', icon: 'cmd', width: 700, height: 440,
    keywords: 'dos 命令行 终端 command',
    create: function (win, body) {
      body.innerHTML =
        '<div class="cmd" style="--cmd-fg:#cccccc">' +
          '<div class="cmd-screen"></div>' +
          '<div class="cmd-tips">输入 help 查看命令列表 · ↑↓ 切换历史 · solcat 有惊喜</div>' +
          '<div class="cmd-input-row"><span class="ps1">C:\\Users\\Administrator&gt;</span>' +
          '<input class="cmd-input" spellcheck="false" autocomplete="off"></div>' +
        '</div>';
      var screen = $('.cmd-screen', body), input = $('.cmd-input', body), root = $('.cmd', body);
      var cwd = 'C:\\Users\\Administrator', hist = [], hi = 0;
      function print(text, cls) {
        var d = el('div', 'cmd-line' + (cls ? ' ' + cls : ''));
        d.textContent = text; screen.appendChild(d);
        screen.scrollTop = screen.scrollHeight;
      }
      function prompt() { return cwd + '>'; }
      $('.ps1', body).textContent = prompt();
      print('Microsoft Windows [版本 6.1.7601]', 'cmd-ok');
      print('Copyright (c) 2009 Microsoft Corporation。保留所有权利。');
      print('');

      var COMMANDS = {
        help: function () {
          print('可用命令：');
          print('  help          显示此帮助信息');
          print('  ver           显示系统版本');
          print('  dir           显示目录内容');
          print('  cd <目录>     切换当前目录');
          print('  echo <文本>   输出文本');
          print('  cls / clear   清屏');
          print('  date / time   显示日期 / 时间');
          print('  whoami        显示当前用户');
          print('  color <代码>  设置文字颜色，如 color 0A');
          print('  title <文本>  设置窗口标题');
          print('  ipconfig      显示网络配置');
          print('  tree          显示目录树');
          print('  type <文件>   显示文本文件内容');
          print('  notepad/calc/paint/minesweeper/explorer/control/browser/recyclebin  启动应用');
          print('  expert        启动专家系统助手');
          print('  solcat        ☠ 隐藏彩蛋');
          print('  exit          关闭窗口');
        },
        ver: function () { print('Windows [版本 6.1.7601] — Web Simulation ' + W.version); },
        dir: function () {
          var key = '/' + cwd.replace(/^C:\\/, 'C:/').replace(/\\/g, '/');
          var items = W.FS[key] || W.FS['/'] || [];
          print(' 驱动器 C 中的卷是 OS');
          print(' 目录 ' + cwd + ''); print('');
          items.forEach(function (it) {
            print(' ' + new Date().toISOString().slice(0,10) + '  ' + (it.t === 'folder' ? '<DIR>       ' : '     12345 ') + ' ' + it.n);
          });
          print('         ' + items.length + ' 个对象');
        },
        cd: function (a) {
          if (!a || a === '..') { cwd = 'C:\\Users'; }
          else if (a === '\\') cwd = 'C:\\';
          else cwd = cwd + '\\' + a;
          $('.ps1', body).textContent = prompt();
        },
        echo: function (a) { print(a || ''); },
        cls: function () { screen.innerHTML = ''; },
        clear: function () { screen.innerHTML = ''; },
        date: function () { print('当前日期: ' + new Date().toLocaleDateString('zh-CN')); },
        time: function () { print('当前时间: ' + new Date().toLocaleTimeString('zh-CN')); },
        whoami: function () { print('win7-web\\administrator'); },
        color: function (a) {
          var map = { 0:'#000000',1:'#000080',2:'#008000',3:'#008080',4:'#800000',5:'#800080',6:'#808000',7:'#c0c0c0',8:'#808080',9:'#0000ff',A:'#00ff00',B:'#00ffff',C:'#ff0000',D:'#ff00ff',E:'#ffff00',F:'#ffffff' };
          var code = (a || '07').toUpperCase().slice(-1);
          if (map[code]) { root.style.setProperty('--cmd-fg', map[code]); root.style.color = map[code]; print('颜色已设置为 ' + a, 'cmd-ok'); }
          else print('无效的颜色代码。示例：color 0A', 'cmd-err');
        },
        title: function (a) { W.wm.setTitle(win, a || '命令提示符'); },
        ipconfig: function () {
          print('Windows IP 配置'); print('');
          print('   连接名 . . . . . . . . . . . . : 本地连接');
          print('   IP 地址 . . . . . . . . . . . : 192.168.1.108');
          print('   子网掩码  . . . . . . . . . . : 255.255.255.0');
          print('   默认网关  . . . . . . . . . . : 192.168.1.1');
        },
        tree: function () {
          print('C:\\'); print('├─Users'); print('│ ├─Administrator'); print('│ │ ├─桌面'); print('│ │ ├─文档'); print('│ │ └─下载');
          print('├─Windows'); print('│ └─System32'); print('└─Program Files');
        },
        type: function (a) {
          var node = a && (W.FS['/' + cwd.replace(/^C:\\/, 'C:/').replace(/\\/g,'/')] || []).filter(function (x) { return x.n.toLowerCase() === a.toLowerCase(); })[0];
          if (node && node.content) print(node.content);
          else print('找不到文件或文件内容为空。', 'cmd-err');
        },
        solcat: function () {
          print('');
          print('  ██████  ███████ ███    ███  ██████  █████  ███████', 'cmd-cyan');
          print(' ██       ██      ████  ████ ██   ██ ██   ██ ██     ', 'cmd-cyan');
          print(' ██       █████   ██ ████ ██ ██████  ███████ █████  ', 'cmd-cyan');
          print(' ██       ██      ██  ██  ██ ██      ██   ██ ██     ', 'cmd-cyan');
          print('  ██████  ███████ ██      ██ ██      ██   ██ ███████', 'cmd-cyan');
          print('');
          print('☠ SOLCAT EASTER EGG PROTOCOL v2.0', 'cmd-ok');
          print('你找到了隐藏入口。 提示：↑↑↓↓←→←→BA · Ctrl+Shift+T', 'cmd-ok');
          if (W.unlockEgg) W.unlockEgg('cmd-solcat', '命令行彩蛋已解锁');
        },
        expert: function () { print('正在启动专家系统助手...', 'cmd-ok'); setTimeout(function () { W.launch('expert'); }, 300); },
        exit: function () { W.wm.close(win); }
      };
      var LAUNCHERS = ['notepad','calc','calculator','paint','minesweeper','explorer','control','browser','recyclebin','computer'];
      function run(line) {
        var parts = line.trim().split(/\s+/);
        var cmd = (parts[0] || '').toLowerCase(), arg = parts.slice(1).join(' ');
        if (!cmd) return;
        if (COMMANDS[cmd]) COMMANDS[cmd](arg);
        else if (LAUNCHERS.indexOf(cmd) >= 0) { print('正在启动 ' + cmd + '...', 'cmd-ok'); W.launch(cmd); }
        else if (/^https?:\/\//.test(line)) { W.launch('browser'); print('已在浏览器中打开（模拟）', 'cmd-ok'); }
        else if (cmd === 'konami') { print('↑↑↓↓←→←→BA — 在界面上直接按下这个组合键试试！', 'cmd-cyan'); }
        else print("'" + cmd + "' 不是内部或外部命令，也不是可运行的程序或批处理文件。", 'cmd-err');
      }
      function submit() {
        var v = input.value;
        print(prompt() + v, 'cmd-prompt');
        if (v.trim()) { hist.push(v); hi = hist.length; }
        input.value = ''; run(v);
        $('.ps1', body).textContent = prompt();
      }
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); submit(); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); if (hi > 0) input.value = hist[--hi] || ''; }
        else if (e.key === 'ArrowDown') { e.preventDefault(); if (hi < hist.length - 1) input.value = hist[++hi] || ''; else { hi = hist.length; input.value = ''; } }
        else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); screen.innerHTML = ''; }
      });
      screen.addEventListener('click', function () { input.focus(); });
      setTimeout(function () { input.focus(); }, 50);
    }
  });

  /* ============ 帮助 / 关于 ============ */
  W.registerApp({
    id: 'help', name: '帮助和支持', icon: 'help', width: 560, height: 460, single: true,
    keywords: '帮助 关于 说明',
    create: function (win, body) {
      body.innerHTML =
        '<div class="about">' +
          '<h2>Windows 7 网页仿真桌面</h2>' +
          '<p>版本 ' + W.version + ' · 纯静态 HTML / CSS / JavaScript 实现</p>' +
          '<p>这是一个浏览器中的 Win7 桌面仿真环境，不是真正的操作系统。所有应用都可交互使用，数据保存在浏览器本地。</p>' +
          '<h2 style="margin-top:16px">基本操作</h2>' +
          '<p>• 双击桌面图标打开应用；单击开始菜单启动程序<br>' +
          '• 拖拽窗口标题栏移动窗口，拖拽边缘缩放<br>' +
          '• 点击任务栏按钮切换窗口，再次点击最小化<br>' +
          '• 双击标题栏切换最大化</p>' +
          '<div class="egg-list"><b>☠ 彩蛋秘籍</b><br>' +
          '<code>↑↑↓↓←→←→BA</code> 烟花彩带<br>' +
          '<code>Ctrl+Shift+T</code> 赛博模式<br>' +
          '<code>Ctrl+Alt+Delete</code> ×3 蓝屏（点击恢复）<br>' +
          '<code>solcat</code> 在运行框 / CMD 中输入<br>' +
          '<code>expert</code> 在 CMD 中输入，启动专家系统<br>' +
          '连续点击窗口标题 5 次 → 开发者面板</div>' +
          '<p style="margin-top:16px;color:#888;font-size:11px">Windows 是 Microsoft 公司的注册商标。本项目为技术演示，与 Microsoft 无关联。</p>' +
        '</div>';
    }
  });

})(window);
