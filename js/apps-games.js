/* ============================================================
   Win7 仿真桌面 —— 扫雷
   ============================================================ */
(function (global) {
  'use strict';
  var W = global.Win7, $ = W.$, $$ = W.$$, el = W.el;

  var LEVELS = {
    beginner: { name:'初级', w:9, h:9, m:10 },
    intermediate: { name:'中级', w:16, h:16, m:40 },
    expert: { name:'高级', w:30, h:16, m:99 }
  };

  /* 用 SVG 绘制图标，避免部分系统缺少 emoji 字体显示方框 */
  var FLAG_SVG = '<svg viewBox="0 0 24 24" width="15" height="15" style="vertical-align:-2px"><path d="M7 2v20" stroke="#333" stroke-width="2"/><path d="M8 3l11 4-11 4z" fill="#e53935"/><path d="M4 22h7" stroke="#333" stroke-width="2"/></svg>';
  var MINE_SVG = '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="7.5" fill="#222"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5M4 4l4 4M16 16l4 4M20 4l-4 4M8 16l-4 4" stroke="#222" stroke-width="2"/><circle cx="9" cy="9" r="2" fill="#fff" opacity=".85"/></svg>';
  var BOOM_SVG = '<svg viewBox="0 0 24 24" width="17" height="17"><circle cx="12" cy="12" r="8" fill="#d32f2f"/><path d="M12 0v6M12 18v6M0 12h6M18 12h6M3 3l5 5M16 16l5 5M21 3l-5 5M8 16l-5 5" stroke="#d32f2f" stroke-width="2"/><circle cx="10" cy="10" r="2" fill="#fff" opacity=".8"/></svg>';
  function faceSVG(type) {
    var eyes = type === 'dead'
      ? '<path d="M8 10l6 6M14 10l-6 6M18 10l6 6M24 10l-6 6" stroke="#333" stroke-width="1.8" fill="none"/>'
      : '<circle cx="11" cy="13" r="2" fill="#333"/><circle cx="21" cy="13" r="2" fill="#333"/>';
    var mouth = type === 'dead' ? '<path d="M10 21q6-6 12 0" stroke="#333" stroke-width="2" fill="none"/>'
      : '<path d="M9 19q7 6 14 0" stroke="#333" stroke-width="2" fill="none"/>';
    return '<svg viewBox="0 0 32 32" width="22" height="22"><circle cx="16" cy="16" r="14" fill="#ffd23f" stroke="#a67c00" stroke-width="2"/>' + eyes + mouth + '</svg>';
  }

  W.registerApp({
    id: 'minesweeper', name: '扫雷', icon: 'mines', width: 560, height: 560, single: false,
    keywords: '游戏 地雷 mine',
    create: function (win, body) {
      var level = 'beginner', cfg = LEVELS[level];
      var grid = [], started = false, over = false, won = false, seconds = 0, timer = null, flags = 0, flagMode = false;
      var cells = [];

      body.innerHTML =
        '<div class="mines">' +
          '<div class="mine-levels">' +
            '<button data-l="beginner" class="on">初级</button>' +
            '<button data-l="intermediate">中级</button>' +
            '<button data-l="expert">高级</button>' +
            '<button id="mine-flagmode" style="margin-left:auto">' + FLAG_SVG + ' 插旗模式：关</button>' +
          '</div>' +
          '<div class="mine-bar">' +
            '<div class="mine-counter" id="mine-left">010</div>' +
            '<button class="mine-face" id="mine-face" title="重新开始">' + faceSVG('happy') + '</button>' +
            '<div class="mine-counter" id="mine-time">000</div>' +
          '</div>' +
          '<div class="mine-grid" id="mine-grid"></div>' +
          '<div style="font-size:11px;color:#555;margin-top:10px;text-align:center">左键翻开 · 右键插旗 · 手机可开启插旗模式或长按格子</div>' +
        '</div>';
      var gridEl = $('#mine-grid', body), leftEl = $('#mine-left', body), timeEl = $('#mine-time', body), faceEl = $('#mine-face', body);

      function neighbors(x, y) {
        var r = [];
        for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          var nx = x + dx, ny = y + dy;
          if (nx >= 0 && nx < cfg.w && ny >= 0 && ny < cfg.h) r.push({ x:nx, y:ny });
        }
        return r;
      }
      function reset() {
        clearInterval(timer); timer = null;
        started = false; over = false; won = false; seconds = 0; flags = 0;
        grid = []; cells = [];
        for (var y = 0; y < cfg.h; y++) {
          var row = [];
          for (var x = 0; x < cfg.w; x++) row.push({ mine:false, adj:0, open:false, flag:false, el:null });
          grid.push(row);
        }
        gridEl.style.gridTemplateColumns = 'repeat(' + cfg.w + ', 26px)';
        gridEl.innerHTML = '';
        grid.forEach(function (row, y) {
          row.forEach(function (c, x) {
            var n = el('div', 'mine-cell');
            n.dataset.x = x; n.dataset.y = y;
            bindCell(n, x, y);
            c.el = n; cells.push(n); gridEl.appendChild(n);
          });
        });
        faceEl.innerHTML = faceSVG('happy');
        updateCounters();
      }
      function generate(sx, sy) {
        var safe = [{x:sx,y:sy}].concat(neighbors(sx, sy));
        var pool = [];
        for (var y = 0; y < cfg.h; y++) for (var x = 0; x < cfg.w; x++) {
          if (!safe.some(function (s) { return s.x === x && s.y === y; })) pool.push({x:x,y:y});
        }
        for (var i = pool.length - 1; i > 0; i--) {
          var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t;
        }
        pool.slice(0, Math.min(cfg.m, pool.length)).forEach(function (p) { grid[p.y][p.x].mine = true; });
        grid.forEach(function (row, y) {
          row.forEach(function (c, x) {
            c.adj = neighbors(x, y).filter(function (n) { return grid[n.y][n.x].mine; }).length;
          });
        });
      }
      function bindCell(n, x, y) {
        var longTimer = null, suppressed = false;
        n.addEventListener('click', function (e) {
          if (suppressed) { suppressed = false; return; }
          if (flagMode) toggleFlag(x, y); else openCell(x, y);
        });
        n.addEventListener('contextmenu', function (e) { e.preventDefault(); toggleFlag(x, y); });
        n.addEventListener('touchstart', function () {
          longTimer = setTimeout(function () { suppressed = true; toggleFlag(x, y); }, 480);
        }, { passive:true });
        function clearLong() { if (longTimer) { clearTimeout(longTimer); longTimer = null; } }
        n.addEventListener('touchend', clearLong, { passive:true });
        n.addEventListener('touchmove', clearLong, { passive:true });
      }
      function renderCell(x, y) {
        var c = grid[y][x], n = c.el;
        n.className = 'mine-cell';
        if (c.flag) { n.classList.add('flag'); n.innerHTML = FLAG_SVG; return; }
        if (!c.open) { n.textContent = ''; return; }
        n.classList.add('open');
        if (c.mine) { n.classList.add('mine'); n.innerHTML = MINE_SVG; }
        else if (c.adj > 0) { n.classList.add('n' + c.adj); n.textContent = c.adj; }
        else n.textContent = '';
      }
      function toggleFlag(x, y) {
        if (over || won) return;
        var c = grid[y][x]; if (c.open) return;
        c.flag = !c.flag; flags += c.flag ? 1 : -1; renderCell(x, y); updateCounters();
      }
      function startTimer() {
        timer = setInterval(function () {
          if (over || won) return;
          seconds = Math.min(999, seconds + 1); timeEl.textContent = String(seconds).padStart(3, '0');
        }, 1000);
      }
      function updateCounters() {
        var remain = cfg.m - flags;
        leftEl.textContent = String(remain < 0 ? '-' + Math.abs(remain) : remain).padStart(3, '0').slice(-3);
      }
      function openCell(x, y) {
        if (over || won) return;
        var c = grid[y][x]; if (c.open || c.flag) return;
        if (!started) { generate(x, y); started = true; startTimer(); }
        if (c.mine) { lose(x, y); return; }
        var stack = [{x:x,y:y}];
        while (stack.length) {
          var p = stack.pop(), cc = grid[p.y][p.x];
          if (cc.open || cc.flag || cc.mine) continue;
          cc.open = true; renderCell(p.x, p.y);
          if (cc.adj === 0) neighbors(p.x, p.y).forEach(function (n) {
            var nc = grid[n.y][n.x]; if (!nc.open && !nc.flag) stack.push(n);
          });
        }
        checkWin();
      }
      function lose(hx, hy) {
        over = true; clearInterval(timer);
        grid.forEach(function (row, y) { row.forEach(function (c, x) {
          if (c.mine && !c.flag) { c.open = true; renderCell(x, y); }
        }); });
        grid[hy][hx].el.classList.add('mine'); grid[hy][hx].el.innerHTML = BOOM_SVG;
        faceEl.innerHTML = faceSVG('dead');
      }
      function checkWin() {
        var all = true;
        grid.forEach(function (row) { row.forEach(function (c) { if (!c.mine && !c.open) all = false; }); });
        if (!all) return;
        won = true; over = true; clearInterval(timer);
        grid.forEach(function (row, y) { row.forEach(function (c, x) {
          if (c.mine && !c.flag) { c.flag = true; flags++; renderCell(x, y); }
        }); });
        updateCounters(); faceEl.innerHTML = faceSVG('win');
        W.toast('排雷成功！用时 ' + seconds + ' 秒', 'ok');
      }

      $$('.mine-levels button[data-l]', body).forEach(function (b) {
        b.addEventListener('click', function () {
          level = b.dataset.l; cfg = LEVELS[level];
          $$('.mine-levels button[data-l]', body).forEach(function (x) { x.classList.toggle('on', x === b); });
          if (level === 'expert') win.el.style.width = Math.min(global.innerWidth - 16, 860) + 'px';
          else win.el.style.width = level === 'intermediate' ? '600px' : '420px';
          reset();
        });
      });
      faceEl.addEventListener('click', reset);
      $('#mine-flagmode', body).addEventListener('click', function () {
        flagMode = !flagMode; this.innerHTML = FLAG_SVG + ' 插旗模式：' + (flagMode ? '开' : '关');
      });
      reset();
    }
  });

})(window);
