#!/usr/bin/env python3
"""win7-web 冒烟测试（零依赖项目的最小运行时门禁）
用法: python3 tests/smoke_win7.py
依赖: playwright (pip3 install playwright && playwright install chromium)
自动起本地静态服务器，验证桌面加载、开始菜单打开记事本、图标标签词边界换行、零 pageerror。
"""
import functools
import http.server
import os
import threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def serve():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def main():
    srv = serve()
    url = f"http://127.0.0.1:{srv.server_port}/"
    errors = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1366, "height": 768})
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(url, wait_until="networkidle", timeout=30000)
        assert "Windows 7" in page.title(), "页面标题异常"

        # 开始菜单 → 记事本（窗口系统可用性）
        page.locator("#start-btn, .start-btn, [id*='start']").first.click()
        page.wait_for_timeout(400)
        item = page.locator("#start-menu >> text=记事本").first
        assert item.count() == 1, "开始菜单缺少记事本项"
        item.click(force=True)
        page.wait_for_timeout(500)
        assert page.locator(".window, [class*='window']").count() >= 1, "记事本窗口未打开"

        # 图标标签按词边界换行（DNA 保护）
        lbl = page.locator(".desk-icon .lbl").filter(has_text="Internet Explorer").first
        assert lbl.count() == 1, "缺少 Internet Explorer 桌面图标"
        wb = lbl.evaluate("el => getComputedStyle(el).wordBreak")
        assert wb == "normal", f"图标标签 word-break 异常: {wb}（不得从单词中间折断）"

        assert not errors, f"存在 pageerror: {errors}"
        browser.close()
    srv.shutdown()
    print("PASS: 页面加载 / 开始菜单 / 记事本窗口 / 图标标签词边界换行 / 零 pageerror")


if __name__ == "__main__":
    main()
