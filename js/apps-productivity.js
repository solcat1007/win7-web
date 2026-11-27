/* ============================================================
   Win7 仿真桌面 —— 效率应用
   记事本 / 计算器 / 画图
   ============================================================ */
(function (global) {
  'use strict';
  var W = global.Win7, $ = W.$, $$ = W.$$, el = W.el;
  var DOC_KEY = 'win7_notepad_docs';

  /* ============ 通用小对话框 ============ */
  function dialog(title, html, buttons) {
    var ov = el('div', 'modal');
    ov.innerHTML = '<div class="modal-box"><div class="modal-title"><span></span></div>' +
      '<div class="modal-body"></div><div class="modal-buttons"></div></div>';
    $('.modal-title span', ov).textContent = title;
    $('.modal-body', ov).innerHTML = html;
    var bar = $('.modal-buttons', ov);
    buttons.forEach(function (b) {
      var btn = el('button', b.primary ? 'btn-primary' : '');
      btn.textContent = b.label;
      btn.addEventListener('click', function () {
        var keep = b.fn && b.fn(ov);
        if (!keep) ov.remove();
      });
      bar.appendChild(btn);
    });
    document.body.appendChild(ov);
    var f = $('input,textarea', ov); if (f) setTimeout(function () { f.focus(); f.select && f.select(); }, 30);
    return ov;
  }
  W.dialog = dialog;

  function loadDocs() {
    try { return JSON.parse(localStorage.getItem(DOC_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveDocs(d) {
    try { localStorage.setItem(DOC_KEY, JSON.stringify(d)); } catch (e) { W.toast('存储空间不足', 'err'); }
  }

  /* ============ 记事本 ============ */
  W.registerApp({
    id: 'notepad', name: '记事本', icon: 'notepad', width: 700, height: 480,
    keywords: '文本 编辑 txt',
    create: function (win, body) {
      var fileName = '无标题.txt';
      var docs = loadDocs();
      body.innerHTML =
        '<div class="notepad">' +
          '<div class="app-menu">' +
            '<button data-m="new">文件(F)</button><button data-m="edit">编辑(E)</button>' +
            '<button data-m="format">格式(O)</button><button data-m="help">帮助(H)</button>' +
          '</div>' +
          '<textarea spellcheck="false" placeholder="在这里输入文本..."></textarea>' +
          '<div class="app-status"><span class="np-file"></span><span class="np-pos">第 1 行，第 1 列</span><span style="margin-left:auto">100%</span></div>' +
        '</div>';
      var ta = $('textarea', body), fileLabel = $('.np-file', body), pos = $('.np-pos', body);
      function refresh() {
        var lines = ta.value.split('\n');
        var idx = ta.selectionStart, before = ta.value.slice(0, idx).split('\n');
        pos.textContent = '第 ' + before.length + ' 行，第 ' + (before[before.length - 1].length + 1) + ' 列';
        W.wm.setTitle(win, fileName + ' - 记事本');
        fileLabel.textContent = fileName + '  ·  ' + lines.length + ' 行 / ' + ta.value.length + ' 字符';
      }
      ta.addEventListener('input', refresh);
      ta.addEventListener('keyup', refresh);
      ta.addEventListener('click', refresh);

      function doSave() {
        docs[fileName] = ta.value; saveDocs(docs); refresh();
        W.toast('已保存到本地：' + fileName, 'ok');
      }
      function doSaveAs() {
        dialog('另存为', '<div class="run-row"><label for="np-name">文件名：</label><input id="np-name" type="text"></div>',
          [{ label: '保存', primary: true, fn: function (ov) {
              var n = $('#np-name', ov).value.trim(); if (!n) return true;
              if (!/\.txt$/i.test(n)) n += '.txt';
              fileName = n; doSave();
            } }, { label: '取消' }]).querySelector('#np-name').value = fileName;
      }
      function doOpen() {
        var d = loadDocs(), names = Object.keys(d);
        var html = names.length
          ? '<div style="font-size:12px;color:#666;margin-bottom:8px">选择要打开的文档：</div>' +
            names.map(function (n) { return '<button class="sm-result np-pick" data-name="' + n.replace(/"/g,'&quot;') + '">▤ ' + n + '</button>'; }).join('')
          : '<div style="padding:10px;color:#888">暂无已保存的文档</div>';
        var ov = dialog('打开', html, [{ label: '取消' }]);
        $$('.np-pick', ov).forEach(function (b) {
          b.addEventListener('click', function () {
            fileName = b.dataset.name; ta.value = d[fileName] || ''; refresh(); ov.remove();
          });
        });
      }

      $$('.app-menu button', body).forEach(function (b) {
        b.addEventListener('click', function () {
          var m = b.dataset.m;
          if (m === 'new') {
            if (ta.value && !confirm('当前文档未保存，确定要新建吗？')) return;
            fileName = '无标题.txt'; ta.value = ''; refresh(); ta.focus();
          } else if (m === 'edit') {
            dialog('编辑', '<div style="font-size:13px;line-height:2">' +
              '<button class="np-edit" data-a="undo">撤销 (Ctrl+Z)</button><br>' +
              '<button class="np-edit" data-a="select">全选 (Ctrl+A)</button><br>' +
              '<button class="np-edit" data-a="time">插入时间/日期 (F5)</button></div>',
              [{ label: '关闭' }]);
            $$('.np-edit', document.body).slice(-3).forEach(function (x) {
              x.addEventListener('click', function () {
                var a = x.dataset.a;
                if (a === 'undo') document.execCommand('undo');
                if (a === 'select') ta.select();
                if (a === 'time') { ta.value += new Date().toLocaleString('zh-CN'); refresh(); }
              });
            });
          } else if (m === 'format') {
            var wrap = ta.style.whiteSpace !== 'pre';
            ta.style.whiteSpace = wrap ? 'pre' : 'pre-wrap';
            ta.style.overflowX = wrap ? 'auto' : 'scroll';
            W.toast(wrap ? '已关闭自动换行' : '已开启自动换行', 'ok');
          } else if (m === 'help') {
            W.launch('help');
          }
        });
      });

      ta.addEventListener('keydown', function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); doSave(); }
        if (e.key === 'F5') { e.preventDefault(); ta.value += new Date().toLocaleString('zh-CN'); refresh(); }
      });

      win.onSave = doSave;
      refresh();
      return function () { docs = loadDocs(); };
    }
  });

  /* ============ 计算器 ============ */
  W.registerApp({
    id: 'calculator', name: '计算器', icon: 'calculator', width: 330, height: 460,
    keywords: '计算 算数 calc',
    create: function (win, body) {
      var sci = false;
      var st = { cur: '0', acc: null, op: null, expr: '', fresh: true, mem: 0, angle: 'DEG' };
      body.innerHTML =
        '<div class="calc">' +
          '<div class="calc-mode-bar"><button id="calc-mode">科学型 ▸</button><span style="margin-left:auto;color:#777">Alt+2 科学 / Alt+1 标准</span></div>' +
          '<div class="calc-display"><div class="calc-mem"></div><div class="calc-expr"></div><div class="calc-val">0</div></div>' +
          '<div class="calc-mem-row"><button data-k="MC">MC</button><button data-k="MR">MR</button><button data-k="MS">MS</button><button data-k="M+">M+</button><button data-k="M-">M-</button></div>' +
          '<div class="calc-pad"></div>' +
        '</div>';
      var pad = $('.calc-pad', body), valEl = $('.calc-val', body), exprEl = $('.calc-expr', body), memEl = $('.calc-mem', body);
      var memRow = $('.calc-mem-row', body);

      var STD = ['%','CE','C','⌫','÷','7','8','9','×','4','5','6','−','1','2','3','+','±','0','.','='];
      function render() {
        if (sci) {
          body.querySelector('.calc').classList.add('calc-sci');
          var keys = ['sin','cos','tan','ln','log','x²','√x','1/x','π','e','%','CE','C','⌫','÷',
            '7','8','9','×','4','5','6','−','1','2','3','+','±','0','.','='];
          pad.innerHTML = keys.map(function (k) { return btn(k); }).join('');
          $('#calc-mode').textContent = '标准型 ◂';
        } else {
          body.querySelector('.calc').classList.remove('calc-sci');
          pad.innerHTML = STD.map(function (k) { return btn(k); }).join('');
          $('#calc-mode').textContent = '科学型 ▸';
        }
      }
      function btn(k) {
        var cls = 'k';
        if (['÷','×','−','+','='].indexOf(k) >= 0) cls += ' eq';
        else if (['sin','cos','tan','ln','log','x²','√x','1/x','π','e'].indexOf(k) >= 0) cls += ' special';
        return '<button class="' + cls + '" data-k="' + k + '">' + k + '</button>';
      }
      function fmt(n) {
        if (typeof n !== 'number' || isNaN(n)) return '错误';
        if (!isFinite(n)) return '无法除以零';
        var r = Math.round(n * 1e10) / 1e10;
        var s = String(r);
        if (s.length > 18) s = n.toExponential(8);
        return s;
      }
      function display() {
        valEl.textContent = st.cur; exprEl.textContent = st.expr;
        memEl.textContent = st.mem !== 0 ? 'M' : '';
        memRow.querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.k !== 'MC' && st.mem !== 0); });
      }
      function digit(d) {
        if (st.cur === '错误' || st.cur === '无法除以零') { st.cur = '0'; st.expr = ''; }
        if (st.fresh) { st.cur = d === '.' ? '0.' : d; st.fresh = false; }
        else {
          if (d === '.' && st.cur.indexOf('.') >= 0) return;
          st.cur = (st.cur === '0' && d !== '.') ? d : st.cur + d;
        }
        display();
      }
      function calc(a, b, op) {
        if (op === '+') return a + b;
        if (op === '−' || op === '-') return a - b;
        if (op === '×' || op === '*') return a * b;
        if (op === '÷' || op === '/') return b === 0 ? Infinity : a / b;
        return b;
      }
      function setOp(op) {
        var v = parseFloat(st.cur);
        if (isNaN(v)) return;
        if (st.op && !st.fresh) st.acc = calc(st.acc, v, st.op);
        else st.acc = v;
        if (!isFinite(st.acc)) { st.cur = fmt(st.acc); st.op = null; st.acc = null; st.expr = ''; st.fresh = true; display(); return; }
        st.op = op; st.fresh = true; st.expr = fmt(st.acc) + ' ' + op;
        display();
      }
      function equals() {
        if (!st.op) return;
        var v = parseFloat(st.cur); if (isNaN(v)) return;
        var r = calc(st.acc, v, st.op);
        st.expr = fmt(st.acc) + ' ' + st.op + ' ' + fmt(v) + ' =';
        st.cur = fmt(r); st.acc = null; st.op = null; st.fresh = true; display();
      }
      function toRad(v) { return st.angle === 'DEG' ? v * Math.PI / 180 : v; }
      function sciFn(k) {
        var v = parseFloat(st.cur), r;
        if (isNaN(v)) return;
        if (k === 'x²') r = v * v;
        else if (k === '√x') r = v < 0 ? NaN : Math.sqrt(v);
        else if (k === '1/x') r = v === 0 ? Infinity : 1 / v;
        else if (k === 'π') { st.cur = String(Math.PI); st.fresh = true; display(); return; }
        else if (k === 'e') { st.cur = String(Math.E); st.fresh = true; display(); return; }
        else if (k === 'sin') r = Math.sin(toRad(v));
        else if (k === 'cos') r = Math.cos(toRad(v));
        else if (k === 'tan') r = Math.tan(toRad(v));
        else if (k === 'ln') r = v > 0 ? Math.log(v) : NaN;
        else if (k === 'log') r = v > 0 ? Math.log10(v) : NaN;
        st.cur = fmt(r); st.expr = k + '(' + fmt(v) + ') ='; st.fresh = true; display();
      }
      function press(k) {
        if (/^[0-9]$/.test(k)) { digit(k); return; }
        if (k === '.') { digit('.'); return; }
        if (['÷','×','−','+'].indexOf(k) >= 0) { setOp(k); return; }
        if (k === '=') { equals(); return; }
        if (k === 'C') { st.cur = '0'; st.acc = null; st.op = null; st.expr = ''; st.fresh = true; display(); return; }
        if (k === 'CE') { st.cur = '0'; st.fresh = true; display(); return; }
        if (k === '⌫') {
          if (!st.fresh && st.cur.length > 1) st.cur = st.cur.slice(0, -1);
          else st.cur = '0';
          display(); return;
        }
        if (k === '±') { st.cur = fmt(-parseFloat(st.cur)); display(); return; }
        if (k === '%') { st.cur = fmt(parseFloat(st.cur) / 100); display(); return; }
        if (k === 'MC') { st.mem = 0; display(); return; }
        if (k === 'MR') { st.cur = fmt(st.mem); st.fresh = true; display(); return; }
        if (k === 'MS') { st.mem = parseFloat(st.cur) || 0; display(); return; }
        if (k === 'M+') { st.mem += parseFloat(st.cur) || 0; display(); return; }
        if (k === 'M-') { st.mem -= parseFloat(st.cur) || 0; display(); return; }
        sciFn(k);
      }

      function onClick(e) {
        var b = e.target.closest('button[data-k]'); if (b) press(b.dataset.k);
      }
      pad.addEventListener('click', onClick);
      memRow.addEventListener('click', onClick);
      $('#calc-mode').addEventListener('click', function () { sci = !sci; render(); });
      function keyHandler(e) {
        if (W.activeWin !== win || win.closed) return;
        if (e.altKey && e.key === '1') { sci = false; render(); return; }
        if (e.altKey && e.key === '2') { sci = true; render(); return; }
        var map = { '*':'×', '/':'÷', '-':'−', '+':'+', Enter:'=', '=':'=', Escape:'C', Backspace:'⌫' };
        var k = map[e.key] || e.key;
        if (/^[0-9.]$/.test(k) || ['÷','×','−','+','=','C','⌫','%'].indexOf(k) >= 0) {
          e.preventDefault(); press(k);
        }
      }
      document.addEventListener('keydown', keyHandler);
      render(); display();
      return function () { document.removeEventListener('keydown', keyHandler); };
    }
  });

  /* ============ 画图 ============ */
  W.registerApp({
    id: 'paint', name: '画图', icon: 'paint', width: 860, height: 600,
    keywords: '绘图 画板 图片',
    create: function (win, body) {
      body.innerHTML =
        '<div class="paint">' +
          '<div class="paint-tools">' +
            '<button data-tool="pencil" class="active" title="铅笔">✏</button>' +
            '<button data-tool="eraser" title="橡皮">▨</button>' +
            '<button data-tool="line" title="直线">╱</button>' +
            '<button data-tool="rect" title="矩形">▭</button>' +
            '<button data-tool="ellipse" title="椭圆">◯</button>' +
            '<button data-tool="picker" title="取色器">◉</button>' +
            '<span class="sep" style="width:1px;height:22px;background:#ccc;margin:0 2px"></span>' +
            '<label title="颜色">颜色 <input type="color" id="pt-color" value="#e34b4b"></label>' +
            '<label title="粗细">粗细 <input type="range" id="pt-size" min="1" max="40" value="4"></label>' +
            '<button id="pt-undo" title="撤销">↶ 撤销</button>' +
            '<button id="pt-clear" title="清空">清空</button>' +
            '<button id="pt-save" title="保存 PNG">保存 PNG</button>' +
          '</div>' +
          '<div class="paint-canvas-wrap"><canvas width="760" height="480"></canvas></div>' +
        '</div>';
      var cv = $('canvas', body), ctx = cv.getContext('2d', { willReadFrequently: true });
      var tool = 'pencil', color = '#e34b4b', size = 4, drawing = false;
      var start = null, snapshot = null, undoStack = [];
      ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';

      function point(e) {
        var r = cv.getBoundingClientRect();
        return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
      }
      function pushUndo() {
        try { undoStack.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (undoStack.length > 16) undoStack.shift(); } catch (e) {}
      }
      function applyStyle() {
        ctx.strokeStyle = tool === 'eraser' ? '#fff' : color;
        ctx.fillStyle = color; ctx.lineWidth = tool === 'eraser' ? size * 2 : size;
      }
      cv.addEventListener('pointerdown', function (e) {
        drawing = true; cv.setPointerCapture(e.pointerId);
        start = point(e); pushUndo(); applyStyle();
        if (tool === 'picker') {
          var d = ctx.getImageData(Math.round(start.x), Math.round(start.y), 1, 1).data;
          color = '#' + [d[0],d[1],d[2]].map(function (v) { return v.toString(16).padStart(2,'0'); }).join('');
          $('#pt-color', body).value = color; drawing = false; return;
        }
        if (tool === 'pencil' || tool === 'eraser') {
          ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(start.x + 0.01, start.y + 0.01); ctx.stroke();
        } else {
          snapshot = ctx.getImageData(0, 0, cv.width, cv.height);
        }
        e.preventDefault();
      });
      cv.addEventListener('pointermove', function (e) {
        if (!drawing) return;
        var p = point(e);
        if (tool === 'pencil' || tool === 'eraser') {
          ctx.beginPath(); ctx.moveTo(start.x, start.y); ctx.lineTo(p.x, p.y); ctx.stroke();
          start = p;
        } else {
          ctx.putImageData(snapshot, 0, 0); applyStyle();
          ctx.beginPath();
          if (tool === 'line') { ctx.moveTo(start.x, start.y); ctx.lineTo(p.x, p.y); }
          else if (tool === 'rect') ctx.rect(start.x, start.y, p.x - start.x, p.y - start.y);
          else if (tool === 'ellipse') {
            ctx.ellipse((start.x + p.x)/2, (start.y + p.y)/2, Math.abs(p.x-start.x)/2, Math.abs(p.y-start.y)/2, 0, 0, Math.PI*2);
          }
          ctx.stroke();
        }
      });
      function endDraw(e) {
        if (!drawing) return; drawing = false;
        try { cv.releasePointerCapture(e.pointerId); } catch (err) {}
      }
      cv.addEventListener('pointerup', endDraw);
      cv.addEventListener('pointercancel', endDraw);

      $$('.paint-tools [data-tool]', body).forEach(function (b) {
        b.addEventListener('click', function () {
          tool = b.dataset.tool;
          $$('.paint-tools [data-tool]', body).forEach(function (x) { x.classList.toggle('active', x === b); });
        });
      });
      $('#pt-color', body).addEventListener('input', function (e) { color = e.target.value; });
      $('#pt-size', body).addEventListener('input', function (e) { size = parseInt(e.target.value, 10); });
      $('#pt-undo', body).addEventListener('click', function () {
        if (!undoStack.length) { W.toast('没有可撤销的操作', 'warn'); return; }
        ctx.putImageData(undoStack.pop(), 0, 0);
      });
      $('#pt-clear', body).addEventListener('click', function () {
        pushUndo(); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, cv.width, cv.height);
      });
      $('#pt-save', body).addEventListener('click', function () {
        var a = el('a'); a.href = cv.toDataURL('image/png'); a.download = 'paint-' + Date.now() + '.png';
        document.body.appendChild(a); a.click(); a.remove(); W.toast('已导出 PNG 图片', 'ok');
      });
    }
  });

})(window);
