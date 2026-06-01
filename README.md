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

---

## 📖 使用教程

### 1. 新建 / 切换简历

- 点击顶部 **"+ 新建"** 创建一份空白简历
- 使用下拉框在多份简历间切换
- **右键** 简历下拉框可以重命名或删除当前简历

### 2. 填写简历内容

- 左侧面板分区块编辑：个人信息、工作经历、教育经历、项目经历、技能、自定义模块
- 点击区块标题 **展开 / 折叠**
- 每个区块底部 **"+ 添加条目"** 可以增加多条经历
- 拖拽条目右侧的 **⋮⋮** 手柄调整顺序
- 输入时右侧实时预览

### 3. AI 助手（需要 API Key）

| 操作 | 方法 |
|------|------|
| 配置 API Key | 点击 ⚙️ → 选择供应商 → 填写 Key |
| 打开 AI 助手 | 点击顶部 💬 或配置 Key 后自动显示 |
| 快捷提问 | 点击模板按钮：匹配度分析 / 优化表达 / 提取关键词 / 改自我评价 |
| 📎 附带简历 | 勾选后 AI 会读取当前简历内容一起分析 |
| 编辑页 AI 按钮 | ✨润色 / 💡建议 / 📝扩写 / 🎯精简 — 针对当前字段 |
| 切换手动编辑 | 点击 "📝 我想手动编辑简历" |
| 返回 AI | 点击编辑页顶部的 "🌸 返回小乖" |

> 💡 AI 助手只回答简历和求职相关问题，其他问题会调皮拒绝~

### 4. 切换模板

点击顶部 **模板下拉框** 切换：
- **经典上下** — 传统上下结构，适合大多数场景
- **左右分栏** — 左侧个人信息 + 技能，右侧经历
- **时间轴** — 时间线样式，突出成长轨迹
- **极简风** — ATS 友好，简洁克制
- **创意风** — 配色大胆，适合设计岗

### 5. 调整顺序与样式

- **拖拽区块** — 按住区块标题栏拖拽，调整简历模块顺序
- **点击预览跳转** — 点击右侧预览的任意区域，左侧自动定位到对应编辑框
- **🎨 样式设置** — 修改主题色、字体、字号、行距
- **👁 暗色模式** — 护眼深色界面

### 6. 导入简历

点击 **📥 导入**，三种方式：

| 方式 | 说明 |
|------|------|
| 📄 粘贴文本 | 粘贴简历全文，自动解析为结构化数据 |
| 🖼 OCR 识别 | 上传简历图片或 PDF，自动识别文字 |
| 🤖 LLM 解析 | 粘贴文本，由 AI 解析为结构化数据（需要 API Key） |

### 7. 导出简历

点击 **📤 导出**：

| 格式 | 说明 |
|------|------|
| 🖨 打印 PDF | 调用浏览器打印（推荐用 Chrome，边距设为"无"） |
| 📷 PNG 图片 | 高清截图导出 |
| 📄 JSON 文件 | 导出数据文件，可备份或分享给他人导入 |

### 8. 其他功能

| 功能 | 说明 |
|------|------|
| 📐 压缩到一页 | 自动减小字号/行距/边距，将内容压缩至单页 A4 |
| ↩ 还原排版 | 一键恢复压缩前的原始排版 |
| 🕐 版本历史 | 查看最近 5 个自动快照，可恢复到任意版本 |
| 🔍 拼写检查 | 扫描简历中的常见英文拼写错误 |
| 🤖 ATS 模式 | 简化格式，适配招聘系统自动筛选 |

### 9. 数据备份

所有数据保存在浏览器 `localStorage` 中。**建议定期导出 JSON 文件备份**，以防浏览器缓存被清理。

---

## 🤝 开发者指南

### 代码架构

项目采用 **3 文件架构**，无构建工具：

```
resume-builder.html  ──  HTML 骨架，元素 ID 是 HTML↔JS 的契约
resume-builder.css   ──  按区块分节（/* ===== Name ===== */）
resume-builder.js    ──  IIFE 自执行，6 个模块：
  [1] CONFIG        — 所有可调常量（LLM_PROVIDERS、SPELL_DICT 等）
  [2] STORE         — 主状态 + localStorage 读写 + 迁移
  [3] UTILS         — 纯函数工具（debounce、escapeHTML、loadScript）
  [4] TEMPLATES     — 5 个模板渲染函数
  [5] UI            — 表单构建、事件绑定、预览更新、LLM 调用
  [6] INIT          — Bootstrap：加载数据、构建UI、启动定时器
```

### 设计原则

- **`data-field` 绑定**：编辑框用 `data-field="experiences.0.company"` 声明字段路径，`UI._syncField()` 自动解析点号路径写入 Store
- **数据流单向**：用户输入 → Store 变更 → `Utils.debounce(30ms)` → `updatePreview()` → `innerHTML` 替换
- **模板渲染**：每个模板函数签名为 `(data, style, sectionOrder) → HTML string`，内部用 `sections` dispatch 对象映射区块
- **安全性**：所有用户数据渲染前经 `Utils.escapeHTML()` 转义

### 本地开发

```bash
# 浏览器开发（推荐）
# 直接打开 resume-builder.html，F12 调试

# 语法检查
node --check resume-builder.js

# Electron 开发
npm start
```

### 如何添加新功能

| 需求 | 涉及文件 | 步骤 |
|------|----------|------|
| 新增简历字段 | resume-builder.js | 更新 5 个模板 + `_createListItem` + 示例数据 + `load()` 迁移 |
| 新增区块 | resume-builder.js | 更新 5 个模板的 `sections` 对象 + `buildEditor()` + 默认 `sectionOrder` |
| 新增 LLM 供应商 | resume-builder.js | 在 `LLM_PROVIDERS` 常量添加条目，设置对话框自动渲染 |
| 修改 CSS | resume-builder.css | 按 `/* ===== Name ===== */` 分节查找 |
| 修改 HTML | resume-builder.html | 元素 ID 是 JS 绑定依据，谨慎修改 |

### 构建发布

```bash
# Windows .exe 安装包（需要代理访问 GitHub）
export HTTP_PROXY=http://127.0.0.1:7890
export HTTPS_PROXY=http://127.0.0.1:7890
npm run build:win

# 产物
dist/Resume Builder Setup x.x.x.exe   ← 发给用户
```

---

## ❓ 常见问题 FAQ

### 数据安全

**Q：我的简历数据会被上传吗？**
A：不会。所有数据存储在浏览器的 `localStorage` 中，完全本地。但使用 AI 功能时，当前简历内容会通过你配置的 API Key 发送至对应的 AI 服务商。

**Q：API Key 存在哪里？安全吗？**
A：API Key 存储在 `localStorage` 中，仅在你的设备上。不会上传到开发者服务器。建议为 AI 服务设置用量限制。

### 浏览器使用

**Q：换个浏览器或清除缓存后数据还在吗？**
A：`localStorage` 按浏览器隔离，换浏览器数据不互通。清除浏览器数据会删除简历。**建议定期导出 JSON 备份。**

**Q：手机能用吗？**
A：可以在手机浏览器打开，但目前界面以桌面端优化为主，手机体验可能不佳。

### 桌面应用

**Q：为什么安装时 Windows 提示"已阻止此应用"？**
A：应用未使用付费代码签名证书。点击"更多信息" → "仍要运行"即可。

**Q：卸载后数据还在吗？**
A：默认保留（`deleteAppDataOnUninstall: false`）。如需彻底清除，卸载时勾选删除应用数据。

### AI 功能

**Q：不用 AI 能用吗？**
A：完全可以。核心的简历编辑、模板切换、导入导出、拼写检查等功能都不需要 AI。AI 助手是增强功能，可选使用。

**Q：AI 会回答简历以外的问题吗？**
A：不会。小乖被设定为只回答简历、求职、职业规划相关问题。其他问题会调皮拒绝。

**Q：为什么 AI 返回错误？**
A：常见原因：① API Key 填错或过期 ② 账户余额不足 ③ 网络不通 ④ 服务商限制。请检查 API Key 和网络。

### 构建相关

**Q：构建时提示 GitHub 连接失败？**
A：在国内需要代理。设置 `HTTP_PROXY` 和 `HTTPS_PROXY` 环境变量指向代理地址。

---

## 📝 更新日志

### v1.0.0（2026-06-01）

**核心功能**
- 🎉 3 文件纯本地简历编辑器
- 🤖 AI 助手 "小乖" — 支持 5 家 LLM 供应商（DeepSeek / 豆包 / 通义千问 / OpenAI / 自定义）
- 🎨 5 套简历模板（经典 / 左右分栏 / 时间轴 / 极简 / 创意）
- 📥 智能导入（粘贴文本 / OCR 识别 / LLM 解析）
- 📤 多格式导出（PDF 打印 / PNG 图片 / JSON 文件）
- 🔄 拖拽排序（模块 + 条目）
- 🔍 拼写检查 + 智能压缩
- 🕐 版本历史（最近 5 个快照）
- 🌙 暗色模式 + 样式自定义

**AI 助手**
- 💬 自由对话式交互，非结构化问答
- 📎 附带简历上下文选项
- 🛡 对话安全护栏（仅限简历相关话题）
- ✨ 润色 / 💡 建议 / 📝 扩写 / 🎯 精简 — 一键 AI 编辑按钮
- 👋 首次使用引导提示

**桌面应用**
- 📦 Electron 33 + electron-builder 打包
- 🪟 NSIS 安装器 + 中文许可协议
- 🔗 桌面快捷方式 + 开始菜单
- 🗑 卸载不影响数据
