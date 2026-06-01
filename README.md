<p align="center">
  <img src="build/icon.ico" width="96" height="96">
</p>

<h1 align="center">Resume Builder</h1>
<p align="center"><strong>🌸 AI 简历制作工具 — 本地运行、数据安全、一键生成专业简历</strong></p>

<p align="center">
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Web-blue" alt="Platform">
  <img src="https://img.shields.io/badge/license-UNLICENSED-red" alt="License">
  <img src="https://img.shields.io/badge/electron-33.x-brightgreen" alt="Electron">
</p>

---

## ✨ 功能特性

- 📝 **纯本地运行** — 所有数据存储在浏览器 `localStorage`，不上传任何服务器
- 🤖 **AI 助手 "小乖"** — 支持 DeepSeek / 豆包 / 通义千问 / OpenAI / 自定义 API，自由对话、润色、分析简历
- 🎨 **5 套精美模板** — 经典上下、左右分栏、时间轴、极简风、创意风
- 🔄 **拖拽排序** — 模块顺序随意拖拽，右侧实时预览
- 📥 **智能导入** — 支持粘贴文本、OCR 识别、LLM 解析三种方式导入简历
- 📤 **多格式导出** — 打印 PDF、PNG 图片、JSON 文件
- 🔍 **拼写检查** — 内置常见英文拼写错误检测
- 📐 **智能压缩** — 一键压缩至单页 A4
- 🕐 **版本历史** — 最近 5 个快照，随时回滚
- 🌙 **暗色模式** — 护眼深色主题
- 💾 **自动保存** — 3 秒间隔自动保存，不怕断电

## 🚀 快速开始

### 浏览器直接使用

双击打开 `resume-builder.html` 即可，无需安装任何环境。

### 桌面应用（Electron）

```bash
# 1. 克隆项目
git clone https://github.com/yyl873/Resume-Builder-.git
cd Resume-Builder-

# 2. 安装依赖
npm install

# 3. 开发模式运行
npm start

# 4. 构建安装包
npm run build:win      # Windows .exe
npm run build:mac      # macOS .dmg
```

> 📦 构建产物在 `dist/` 目录，安装包自带中文许可协议，用户须同意方可安装。

## 📁 项目结构

```
Resume-Builder-/
├── resume-builder.html     # 核心 HTML（浏览器版入口）
├── resume-builder.css      # 全部样式
├── resume-builder.js       # 全部逻辑（IIFE 6模块）
├── package.json            # Electron 打包配置
├── main.js                 # Electron 主进程
├── preload.js              # 安全隔离桥
├── build/
│   ├── icon.ico            # 应用图标
│   └── license.txt         # 中文免责协议
└── docs/                   # 设计文档与开发计划
```

## 🔧 技术栈

| 类别 | 技术 |
|------|------|
| 前端 | 原生 HTML / CSS / JavaScript（无框架） |
| AI | OpenAI 兼容 API（5 家预设供应商） |
| 桌面 | Electron 33 + electron-builder |
| 安装器 | NSIS（Windows） |
| CDN 库 | html2canvas / SortableJS / Tesseract.js / PDF.js |

## 🤖 AI 供应商配置

| 供应商 | 模型 | 获取 Key |
|--------|------|----------|
| 🟢 DeepSeek | `deepseek-chat` | [platform.deepseek.com](https://platform.deepseek.com/api_keys) |
| 🟣 豆包 | `doubao-pro-32k` | [volcengine.com](https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey) |
| 🔵 通义千问 | `qwen-turbo` | [dashscope.aliyun.com](https://dashscope.console.aliyun.com/apiKey) |
| ⚪ OpenAI | `gpt-4o` | [platform.openai.com](https://platform.openai.com/api-keys) |
| ⚙️ 自定义 | 任意 | 自备兼容接口 |

点击应用内 ⚙️ 按钮 → 选择供应商 → 填入 API Key → 即可使用 AI 助手。

## ⚠️ 免责声明

本软件按"现状"提供，AI 功能依赖第三方服务，开发者不对其可用性、准确性负责。详见安装包内 `license.txt`。

## 📄 许可

本项目代码版权所有，未经授权不得商用。
