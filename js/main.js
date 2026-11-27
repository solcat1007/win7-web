/* ============================================================
   Win7 仿真桌面 —— 启动入口
   ============================================================ */
(function (global) {
  'use strict';
  function boot() {
    var W = global.Win7;
    if (!W) { console.error('Win7 核心引擎未加载'); return; }
    W.boot();
    if (W.initEggs) W.initEggs();
    if (W.settings && W.settings.autoOpenWelcome !== false) {
      // 首次访问自动打开欢迎页（可选，避免打扰可直接注释）
      // W.launch('browser');
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
