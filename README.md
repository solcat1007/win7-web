# Windows 7 网页仿真桌面

[![Smoke Test](https://github.com/solcat1007/win7-web/actions/workflows/ci.yml/badge.svg)](https://github.com/solcat1007/win7-web/actions/workflows/ci.yml)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-success)
![PWA](https://img.shields.io/badge/PWA-ready-5A0FC8)
![License](https://img.shields.io/badge/license-MIT-green)

一个用纯 HTML / CSS / JavaScript 实现的 **Windows 7 桌面仿真环境**。零依赖、零构建，可直接双击 `index.html` 打开，也可以部署到 GitHub Pages 或任意静态托管服务。

## 这是什么

这是**高度仿真的 Web 版 Win7 桌面**，不是真正的操作系统。

> **技术限制说明**：真正的 Windows 7 系统镜像无法在纯静态网站中运行——它需要虚拟化后端（如 QEMU/KVM）、系统镜像以及相应的授权。本项目用前端代码尽可能还原 Win7 的视觉与交互，是静态站点所能达到的极限：Aero 毛玻璃任务栏、开始菜单、可拖拽缩放的窗口、系统托盘，以及一系列真正可交互的应用程序。所有数据都保存在浏览器本地（localStorage），不向任何服务器发送。

## 功能

### 桌面环境
- **Aero 风格任务栏**：半透明毛玻璃、开始按钮、快速启动、窗口按钮、系统托盘、时钟
- **开始菜单**：搜索框（支持键盘上下选择）、固定程序、所有程序、运行对话框、关机菜单
- **窗口系统**：标题栏最小化/最大化/关闭、拖拽移动、八方向缩放、双击标题栏最大化、点击任务栏切换/最小化
- **桌面图标**：双击（手机双击/长按）打开应用
- **主题设置**：5 种 CSS 渐变壁纸、6 种主题色、任务栏不透明开关、时钟格式
- **响应式**：PC 全功能，手机/平板触控可用

### 应用程序（10 个）
| 应用 | 说明 |
| --- | --- |
| 记事本 | 编辑、新建、打开、保存、另存为，localStorage 持久化 |
| 计算器 | 标准 / 科学模式，四则运算、内存 M+/M-/MR/MS/MC、键盘输入 |
| 画图 | Canvas 绘图，铅笔/橡皮/直线/矩形/椭圆/取色，颜色与粗细，撤销，导出 PNG |
| 扫雷 | 初级 / 中级 / 高级，计时、地雷计数、插旗、递归展开、胜负判定 |
| 文件资源管理器 | 虚拟文件系统，前进/后退/上级，双击打开文本文件与程序 |
| 控制面板 | 壁纸、主题色、任务栏、时钟、系统信息、网络、程序列表 |
| Internet Explorer | IE 风格浏览器，内置欢迎页、应用清单、技术说明等模拟页面 |
| 回收站 | 还原、永久删除、清空，数据持久化 |
| 命令提示符 | `help` `ver` `dir` `cd` `echo` `cls` `date` `time` `whoami` `color` `title` `ipconfig` `tree` `type` `exit` 等命令，支持历史记录，可启动应用 |
| 专家系统助手 | 基于规则的推理问答：描述电脑故障症状，两轮问询后给出诊断建议 |

## 使用方式

**本地运行**：直接用浏览器打开 `index.html` 即可（推荐 Chrome / Edge / Firefox / Safari）。

**部署上线**：把整个目录上传到任意静态托管（GitHub Pages、Netlify、Vercel、Cloudflare Pages 等），无需任何配置。也可作为 PWA 安装（`manifest.webmanifest` + `icon.svg`）。

## 彩蛋秘籍

| 操作 | 效果 |
| --- | --- |
| `↑ ↑ ↓ ↓ ← → ← → B A` | 触发烟花彩带 |
| `Ctrl + Shift + T` | 切换赛博朋克模式 |
| `Ctrl + Alt + Delete` 连按 3 次 | 蓝屏（点击画面恢复） |
| 开始菜单 → 运行 → 输入 `solcat` | 打开隐藏信息窗口 |
| CMD 中输入 `solcat` | 命令行隐藏彩蛋 |
| CMD 中输入 `expert` | 启动专家系统助手 |
| 连续点击「开始」按钮 5 次 | 开发者面板 |
| 在页面中输入 `solcat` 后按回车 | 切换赛博模式 |

## 文件结构

```
win7-web/
├── index.html                # 页面骨架（壁纸/桌面/任务栏/开始菜单/遮罩层）
├── manifest.webmanifest      # PWA 配置
├── icon.svg                  # 应用图标
├── README.md                 # 本文档
├── PROJECT_DNA.md           # 项目独特基因与保护边界
├── tests/
│   └── smoke_win7.py        # Playwright 冒烟测试
├── css/
│   └── style.css             # 全部样式（Aero 视觉 + 各应用界面 + 响应式）
└── js/
    ├── core.js               # 引擎：窗口管理器、任务栏、开始菜单、桌面、设置
    ├── apps-productivity.js  # 记事本、计算器、画图
    ├── apps-system.js        # 资源管理器、控制面板、浏览器、回收站、CMD、帮助
    ├── apps-games.js         # 扫雷
    ├── eggs.js               # SOLCAT 彩蛋引擎、专家系统、蓝屏
    └── main.js               # 启动入口
```

## 项目 DNA

自主开发前请先阅读 [PROJECT_DNA.md](PROJECT_DNA.md)：记录本项目的复古桌面定位、窗口交互、彩蛋体系与视觉保护边界，避免把 Win7 仿真桌面改成通用现代模板。

## 测试

零构建静态项目，提供最小 Playwright 运行时冒烟测试：

```bash
python3 tests/smoke_win7.py
```

覆盖：页面加载、开始菜单打开记事本、桌面图标标签按词边界换行、零 `pageerror`。需已安装 `playwright` 与 Chromium（`pip3 install playwright && playwright install chromium`）。

## 更新记录

- **2026-12-05（v1.0.1）**：修复桌面图标英文标签从单词中间折断（`Internet Explo / rer`）的问题，`.desk-icon .lbl` 改为按词边界换行；新增 `PROJECT_DNA.md` 与 `tests/smoke_win7.py` 运行时冒烟测试。功能与视觉无其他改动。

## 兼容性

现代浏览器（Chrome / Edge / Firefox / Safari）均可使用。手机与平板支持触控：双击桌面图标、拖拽窗口、长按格子插旗、插旗模式按钮。建议使用横屏获得最佳体验。

## 免责声明

本项目为技术演示作品。Windows 是 Microsoft 公司的注册商标，本项目与 Microsoft 公司无关联，不包含任何 Microsoft 的代码或系统镜像。
