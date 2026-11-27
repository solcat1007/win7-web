/* ============================================================
   Win7 仿真桌面 —— 彩蛋系统
   SOLCAT EGG PROTOCOL v2.0 / 专家系统 / 蓝屏
   ============================================================ */
(function (global) {
  'use strict';
  var W = global.Win7, $ = W.$, $$ = W.$$, el = W.el;

  /* ============ SOLCAT 彩蛋引擎 ============ */
  var E = global.__SOLCAT_EGG__ = { version:'2.0', unlocked:new Set(), onUnlock:[] };
  var KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
  var seq = [], buf = '', startClicks = 0, startTimer = null, cadTimes = [];

  function banner() {
    var art = '%c\n  ____             _   _       _   _   \n' +
      ' / ___|  ___  _ __| |_(_) __ _| |_| |__  \n' +
      ' \\___ \\ / _ \\| \'__| __| |/ _` | __| \'_ \\ \n' +
      '  ___) | (_) | |  | |_| | (_| | |_| | | |\n' +
      ' |____/ \\___/|_|   \\__|_|\\__,_|\\__|_| |_|\n';
    console.log(art, 'color:#26a69a;font-family:monospace;font-weight:bold');
    console.log('%c☠ SOLCAT EASTER EGG PROTOCOL v2.0 — 你找到了隐藏入口', 'color:#666;font-size:11px;letter-spacing:1px');
    console.log('%c提示：↑↑↓↓←→←→BA · 连点开始按钮 5 次 · 输入 solcat · Ctrl+Shift+T', 'color:#999;font-size:10px');
  }

  function confetti() {
    var colors = ['#26a69a','#42a5f5','#ef5350','#ffca28','#ab47bc','#66bb6a','#ff7043'];
    var cvs = el('canvas');
    cvs.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:99999';
    document.body.appendChild(cvs);
    var ctx = cvs.getContext('2d'), Wd = cvs.width = innerWidth, H = cvs.height = innerHeight;
    var P = [];
    for (var i = 0; i < 180; i++) P.push({
      x:Wd/2+(Math.random()-.5)*140, y:H*.42+(Math.random()-.5)*40,
      vx:(Math.random()-.5)*18, vy:-Math.random()*16-4,
      c:colors[i%colors.length], s:Math.random()*8+4, r:Math.random()*6,
      life:1, spin:(Math.random()-.5)*.3
    });
    var f = 0;
    (function draw(){
      f++; ctx.clearRect(0,0,Wd,H);
      P.forEach(function(p){
        p.x+=p.vx; p.y+=p.vy; p.vy+=.35; p.vx*=.99; p.r+=p.spin; p.life-=.006;
        if(p.life<=0) return;
        ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r); ctx.globalAlpha=p.life;
        ctx.fillStyle=p.c; ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6); ctx.restore();
      });
      if (f<200) requestAnimationFrame(draw); else cvs.remove();
    })();
  }

  function cyberTheme() {
    var old = $('#__egg_cyber');
    if (old) {
      old.remove(); document.body.classList.remove('egg-cyber');
      W.toast('赛博模式已关闭', 'ok'); return;
    }
    var st = document.createElement('style'); st.id = '__egg_cyber';
    st.textContent = 'body.egg-cyber{filter:hue-rotate(38deg) saturate(1.7) contrast(1.08)!important}' +
      'body.egg-cyber::after{content:"";position:fixed;inset:0;z-index:99996;pointer-events:none;' +
      'background:repeating-linear-gradient(0deg,rgba(0,255,180,.05) 0px,rgba(0,255,180,.05) 1px,transparent 1px,transparent 4px)}' +
      'body.egg-cyber *{font-family:Consolas,"Courier New",monospace!important;letter-spacing:.4px}';
    document.head.appendChild(st); document.body.classList.add('egg-cyber');
    unlock('cyber', '赛博模式已启用');
  }

  function devPanel() {
    var old = $('#__egg_panel');
    if (old) { old.remove(); return; }
    var d = el('div', '');
    d.id = '__egg_panel';
    d.style.cssText = 'position:fixed;bottom:56px;right:20px;z-index:99998;width:290px;color:#e0e0e0;' +
      'background:rgba(18,20,26,.94);border:1px solid #26a69a;border-radius:12px;padding:16px;' +
      'font:12px/1.7 ui-monospace,monospace;backdrop-filter:blur(12px);box-shadow:0 12px 40px rgba(0,0,0,.5)';
    d.innerHTML = '<div style="color:#26a69a;font-weight:bold;font-size:13px;margin-bottom:8px">☠ SOLCAT 开发者模式</div>' +
      '<div>应用　　　: Win7 Web Desktop</div>' +
      '<div>协议　　　: EGG PROTOCOL v' + E.version + '</div>' +
      '<div>解锁数　　: ' + E.unlocked.size + '</div>' +
      '<div>UA　　　　: ' + navigator.userAgent.slice(0, 34) + '…</div>' +
      '<div>屏幕　　　: ' + innerWidth + '×' + innerHeight + '</div>' +
      '<div>运行时间　: ' + Math.round(performance.now()/1000) + 's</div>' +
      '<div style="color:#888;margin-top:8px;border-top:1px solid #333;padding-top:8px">已解锁：' +
      (Array.from(E.unlocked).join(', ') || '无') + '</div>' +
      '<button style="margin-top:10px;width:100%;padding:6px;background:#26a69a;color:#fff;border:0;border-radius:6px;cursor:pointer">关闭</button>';
    document.body.appendChild(d);
    $('button', d).addEventListener('click', function () { d.remove(); });
  }

  function unlock(id, msg) {
    if (E.unlocked.has(id)) { if (msg) W.toast(msg, 'ok'); return; }
    E.unlocked.add(id);
    if (msg) { console.log('%c[EGG] ' + msg, 'color:#ffca28;font-weight:bold'); W.toast('☠ ' + msg, 'ok'); }
    E.onUnlock.forEach(function (fn) { try { fn(id); } catch (e) {} });
  }
  W.unlockEgg = unlock;

  function triggerBSOD() {
    var b = $('#bsod');
    if (!b.classList.contains('hidden')) return;
    b.classList.remove('hidden');
    unlock('bsod', '蓝屏彩蛋已触发');
  }

  W.initEggs = function () {
    banner();
    document.addEventListener('keydown', function (e) {
      var k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seq.push(k); if (seq.length > KONAMI.length) seq.shift();
      if (seq.length === KONAMI.length && KONAMI.every(function (v,i) { return seq[i] === v; })) {
        seq = []; confetti(); unlock('konami', 'KONAMI CODE 已激活！');
      }
      if (e.ctrlKey && e.shiftKey && (e.key === 'T' || e.key === 't')) { e.preventDefault(); cyberTheme(); }
      if (e.key === 'Enter' && buf === 'solcat') { cyberTheme(); buf = ''; }
      if (k.length === 1) buf = ((buf || '') + k).slice(-10);
      if (e.ctrlKey && e.altKey && e.key === 'Delete') {
        var now = Date.now();
        cadTimes = cadTimes.filter(function (t) { return now - t < 2500; });
        cadTimes.push(now);
        if (cadTimes.length >= 3) { cadTimes = []; triggerBSOD(); }
      }
    });

    var sb = $('#start-button');
    sb.addEventListener('click', function () {
      startClicks++; clearTimeout(startTimer);
      startTimer = setTimeout(function () { startClicks = 0; }, 900);
      if (startClicks >= 5) { startClicks = 0; devPanel(); unlock('dev', '开发者模式已解锁'); }
    });

    $('#bsod-recover').addEventListener('click', function () {
      $('#bsod').classList.add('hidden'); W.toast('系统已恢复，欢迎回来', 'ok');
    });

    console.log('%c☠ 彩蛋引擎已加载 — 祝你玩得开心', 'color:#26a69a');
  };

  /* ============ SOLCAT 隐藏信息窗口 ============ */
  W.registerApp({
    id: 'solcat', name: 'SOLCAT 隐藏信息', icon: 'expert', width: 520, height: 400, single: true,
    hidden: true,
    create: function (win, body) {
      body.innerHTML =
        '<div class="about" style="background:linear-gradient(180deg,#121820,#1b2836);color:#d8e6f2">' +
          '<pre style="color:#26a69a;font:11px/1.3 Consolas,monospace;white-space:pre">' +
          '  ____             _   _       _   _   \n' +
          ' / ___|  ___  _ __| |_(_) __ _| |_| |__  \n' +
          ' \\___ \\ / _ \\| \'__| __| |/ _` | __| \'_ \\ \n' +
          '  ___) | (_) | |  | |_| | (_| | |_| | | |\n' +
          ' |____/ \\___/|_|   \\__|_|\\__,_|\\__|_| |_|\n</pre>' +
          '<h2 style="color:#ffca28;margin-top:12px">☠ 你找到了隐藏入口</h2>' +
          '<p style="color:#a9bccd">SOLCAT EASTER EGG PROTOCOL v2.0 已在此桌面中激活。</p>' +
          '<div class="egg-list" style="background:rgba(255,255,255,.05);border-left-color:#26a69a;color:#cfe0ee">' +
          '<b style="color:#26a69a">可用秘籍</b><br>' +
          '<code>↑↑↓↓←→←→BA</code> 触发烟花彩带<br>' +
          '<code>Ctrl+Shift+T</code> 切换赛博模式<br>' +
          '<code>Ctrl+Alt+Delete</code> 连按三次触发蓝屏<br>' +
          '<code>CMD → solcat</code> 命令行隐藏信息<br>' +
          '<code>CMD → expert</code> 启动专家系统<br>' +
          '连点开始按钮 5 次 → 开发者面板</div>' +
          '<p style="margin-top:14px;color:#667788;font-size:11px">// 保持好奇，保持探索 — SOLCAT</p>' +
        '</div>';
      unlock('run-solcat', '运行框彩蛋已解锁');
    }
  });

  /* ============ 专家系统助手 ============ */
  var TOPICS = {
    boot: {
      name: '开机 / 启动故障',
      match: /开机|启动|电源|风扇|不亮|黑屏|没反应|开不了|断电/,
      intro: '已识别为「开机 / 启动故障」。我将通过两步问询进行推理诊断。',
      q1: '第 1 问：按下电源键后，CPU 或机箱风扇是否转动？请回答「转」或「不转」。',
      advice1: '推理：若风扇不转，优先排查外部供电（电源线、插座、电源开关）；若风扇转但屏幕无显示，则问题多在显示器信号线、输入源或显卡。',
      q2: '第 2 问：主板电源指示灯亮吗？开机时有没有"滴"的蜂鸣声？',
      resolve: function (a) {
        if (/不|没|无|灭/.test(a)) return '结论：供电或主板故障概率高。建议：① 更换电源线/插座测试；② 断电后重新插拔主板 24pin 供电；③ 仍无效则送修检测电源。';
        return '结论：供电基本正常。建议：① 断电后重新插拔内存条与显卡；② 清除 CMOS；③ 用最小系统法逐件排查。';
      }
    },
    bsod: {
      name: '蓝屏 / 系统崩溃',
      match: /蓝屏|bsod|崩溃|0x|死机|重启|stop/,
      intro: '已识别为「蓝屏 / 系统崩溃」。请回忆蓝屏屏幕上的停止代码。',
      q1: '第 1 问：蓝屏是偶尔出现，还是每次开机必现？请回答「偶尔」或「必现」。',
      advice1: '推理：偶发蓝屏多由驱动、温度或内存不稳定引起；必现蓝屏通常是系统文件或硬件变更导致的持续性故障。',
      q2: '第 2 问：最近是否安装过新硬件、驱动或系统更新？回答「有」或「没有」。',
      resolve: function (a) {
        if (/有|是|装/.test(a)) return '结论：新变更引发冲突概率高。建议：① 进入安全模式卸载最近驱动/更新；② 使用系统还原点回滚；③ 更新主板芯片组驱动。';
        return '结论：疑似硬件或系统文件问题。建议：① 运行 chkdsk /f 与 sfc /scannow；② 用 MemTest86 检测内存；③ 检查硬盘 SMART 状态与温度。';
      }
    },
    network: {
      name: '网络故障',
      match: /网络|上网|wifi|无线|连不上|断网|网速|ip|路由器|dns/,
      intro: '已识别为「网络故障」。我们将从物理连接和协议配置两个层面排查。',
      q1: '第 1 问：其他设备（如手机）能否连接同一个网络？回答「能」或「不能」。',
      advice1: '推理：若其他设备也连不上，问题在路由器或宽带线路；若只有本机不行，问题在本机网卡、驱动或 IP 配置。',
      q2: '第 2 问：本机是否显示"已连接但无 Internet"？回答「是」或「不是」。',
      resolve: function (a) {
        if (/是/.test(a)) return '结论：IP/DNS 配置异常概率高。建议：① 命令行执行 ipconfig /release 与 /renew；② 将 DNS 改为 8.8.8.8 / 114.114.114.114；③ 重置 Winsock：netsh winsock reset。';
        return '结论：链路层问题概率高。建议：① 重启路由器与网卡；② 检查网线/Wi-Fi 信号；③ 更新或重装网卡驱动。';
      }
    },
    slow: {
      name: '运行缓慢 / 卡顿',
      match: /卡|慢|卡顿|内存|cpu|占用|发热|温度|风扇响/,
      intro: '已识别为「运行缓慢 / 卡顿」。我将定位是资源占用还是硬件瓶颈。',
      q1: '第 1 问：开机后什么都不做，电脑是否依然很卡？回答「是」或「不是」。',
      advice1: '推理：空闲也卡，多为后台程序、病毒或硬盘问题；只在特定操作时卡，则可能是软件需求超出硬件配置。',
      q2: '第 2 问：任务管理器中 CPU 或内存占用是否长期超过 80%？回答「是」或「不是」。',
      resolve: function (a) {
        if (/是/.test(a)) return '结论：资源占用过高。建议：① 在任务管理器中结束异常进程；② 禁用不必要的开机启动项；③ 查杀病毒；④ 考虑加装内存或更换 SSD。';
        return '结论：可能是硬盘老化或散热不良。建议：① 用 CrystalDiskInfo 检查硬盘健康度；② 清理灰尘、更换硅脂；③ 开启高性能电源计划。';
      }
    },
    audio: {
      name: '声音问题',
      match: /声音|没声|音频|喇叭|音箱|耳机|麦克风|静音/,
      intro: '已识别为「声音问题」。',
      q1: '第 1 问：系统音量图标是否有红色叉号或静音标志？回答「有」或「没有」。',
      advice1: '推理：有静音标志说明被软件静音；没有则可能是驱动、设备选择或物理连接问题。',
      q2: '第 2 问：播放设备里是否能看到你的扬声器/耳机？回答「能」或「不能」。',
      resolve: function (a) {
        if (/不|没/.test(a)) return '结论：播放设备未被识别。建议：① 重新插拔音频设备；② 在设备管理器中重新安装/更新声卡驱动；③ 重启 Windows Audio 服务。';
        return '结论：设备已识别。建议：① 检查应用内音量与系统混音器；② 设为默认设备；③ 关闭" enhancements/音效增强"后重试。';
      }
    },
    virus: {
      name: '病毒 / 安全',
      match: /病毒|中毒|木马|流氓|广告|勒索|安全|查杀/,
      intro: '已识别为「病毒 / 安全威胁」。请注意：本助手仅提供通用建议，不替代专业安全工具。',
      q1: '第 1 问：是否出现弹窗广告、浏览器主页被篡改或文件被加密？回答「是」或「不是」。',
      advice1: '推理：明显劫持或加密行为说明感染概率高；若仅系统变慢，也可能是软件冗余。',
      q2: '第 2 问：近期是否下载并运行过来路不明的程序？回答「有」或「没有」。',
      resolve: function (a) {
        if (/有|是/.test(a)) return '结论：高危。建议：① 立即断网；② 使用 Windows Defender 或可信杀软全盘查杀；③ 检查启动项与计划任务；④ 修改重要账号密码。';
        return '结论：风险较低。建议：① 全盘扫描一次；② 清理浏览器扩展；③ 保持系统与安全软件更新。';
      }
    },
    printer: {
      name: '打印机故障',
      match: /打印|打印机|卡纸|墨|驱动/,
      intro: '已识别为「打印机故障」。',
      q1: '第 1 问：打印机面板是否有报错或闪烁指示灯？回答「有」或「没有」。',
      advice1: '推理：面板报错多为硬件问题（卡纸、缺墨、盖未关）；无报错则多为驱动或连接问题。',
      q2: '第 2 问：电脑上能否搜索到这台打印机？回答「能」或「不能」。',
      resolve: function (a) {
        if (/不|没/.test(a)) return '结论：连接/驱动问题。建议：① 检查 USB/网络连接；② 重新安装官方驱动；③ 将打印机设为默认并重启打印后台服务。';
        return '结论：按面板提示处理硬件问题后，清除打印队列并重启打印任务。';
      }
    },
    other: {
      name: '其他问题',
      match: /.*/,
      intro: '这是一个基于规则的简易专家系统，我暂时没有匹配的专门规则。请用更强的关键词描述，例如：蓝屏、开不了机、网速慢、没声音、中毒、打印机。',
      q1: '第 1 问：问题发生时，有没有出现任何错误提示？请尽量描述提示内容。',
      advice1: '推理：准确的错误代码是定位问题的关键，请留意屏幕上的文字或代码。',
      q2: '第 2 问：这个问题是突然出现，还是逐渐加重的？回答「突然」或「逐渐」。',
      resolve: function (a) {
        if (/突然/.test(a)) return '建议：回顾问题出现前是否有软件安装、系统更新或硬件变动，尝试卸载或回滚。';
        return '建议：问题逐渐加重通常与硬件老化、散热或系统垃圾积累有关，建议清理维护并检测硬件健康度。';
      }
    }
  };
  function classify(text) {
    var keys = Object.keys(TOPICS);
    for (var i = 0; i < keys.length - 1; i++) {
      if (TOPICS[keys[i]].match.test(text)) return keys[i];
    }
    return 'other';
  }

  W.registerApp({
    id: 'expert', name: '专家系统助手', icon: 'expert', width: 520, height: 480,
    keywords: '诊断 专家 问答 ai 故障',
    create: function (win, body) {
      var step = 0, topic = null;
      body.innerHTML =
        '<div class="expert">' +
          '<div class="expert-head"><b>◆ 电脑故障专家系统</b><br>基于规则的推理引擎 v1.0 · 输入症状描述开始诊断（输入「重启」重新开始）</div>' +
          '<div class="expert-chat"></div>' +
          '<div class="expert-input"><input placeholder="描述你的问题，例如：电脑蓝屏了..." autocomplete="off">' +
          '<button>发送</button></div>' +
        '</div>';
      var chat = $('.expert-chat', body), input = $('input', body), send = $('button', body);
      function say(who, text) {
        var n = el('div', 'expert-msg ' + who);
        n.style.whiteSpace = 'pre-wrap'; n.textContent = text;
        chat.appendChild(n); chat.scrollTop = chat.scrollHeight;
      }
      say('bot', '您好，我是电脑故障专家系统。\n我会通过两轮问询推理出可能的原因和建议。\n\n请描述您遇到的问题（例如：开机没反应、蓝屏、网速很慢）。');
      function reply(text) {
        say('me', text);
        if (/^(重启|重新|new|reset|退出|退出诊断)$/i.test(text.trim())) {
          step = 0; topic = null;
          say('bot', '诊断已重置。请重新描述您的问题。'); return;
        }
        if (step === 0) {
          topic = classify(text);
          var t = TOPICS[topic];
          say('bot', '【' + t.name + '】\n' + t.intro + '\n\n' + t.q1);
          step = 1; return;
        }
        if (step === 1) {
          var t1 = TOPICS[topic];
          say('bot', t1.advice1 + '\n\n' + t1.q2);
          step = 2; return;
        }
        var t2 = TOPICS[topic];
        say('bot', t2.resolve(text) + '\n\n—— 诊断结束。输入「重启」可开始新一轮。');
        step = 0; topic = null;
      }
      function doSend() {
        var v = input.value.trim(); if (!v) return;
        input.value = ''; reply(v);
      }
      send.addEventListener('click', doSend);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') doSend(); });
      setTimeout(function () { input.focus(); }, 50);
    }
  });

})(window);
