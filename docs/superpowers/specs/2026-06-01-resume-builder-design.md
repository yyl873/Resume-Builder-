# Resume Builder — 纯本地简历制作工具 · 设计文档

> **日期**: 2026-06-01  
> **状态**: 设计已确认，待实现  
> **交付物**: 单个 HTML 文件（`resume-builder.html`）

---

## 1. 项目概述

从零开发一个纯前端、无服务器的简历制作工具。用户浏览器打开单个 HTML 文件即可使用，所有数据存储在 `localStorage`，完全离线可用。

### 核心目标

- 表单填写简历信息 → 右侧实时预览
- 5 套模板切换，数据自动迁移不丢失
- 自动压缩到一页、导出 PDF/PNG/JSON
- 多简历管理、拖拽排序、智能导入
- 零网络请求（CDN 为可选增强，均有降级方案）

---

## 2. 技术栈

| 层级 | 选择 |
|------|------|
| 语言 | HTML5 + CSS3 + ES6+ JavaScript |
| 框架 | 无 |
| 构建 | 无（单文件直接交付） |
| 可选 CDN | `html2canvas`（图片导出）、`SortableJS`（拖拽）、`Tesseract.js`（OCR） |
| 存储 | `localStorage` 为主，照片用 base64 |
| 样式单位 | `em` / `rem` + CSS 自定义属性 |
| 打印 | `window.print()` + `@media print` |

---

## 3. 架构设计

### 3.1 整体架构（方案 1：模块化单文件）

单 HTML 文件，IIFE 隔离，数据流单向：**State → Render → DOM**。

```
┌─────────────────────────────────────────────────────────┐
│  <head>  元数据 + CDN 引用 + <style> 全局 CSS              │
├─────────────────────────────────────────────────────────┤
│  [1] CONFIG  — 所有可调参数常量                            │
│  [2] STORE   — 主数据对象 + UI状态 + dirty flag            │
│  [3] UTILS   — 深拷贝/防抖/uuid/校验/压缩/导出              │
│  [4] TEMPLATES — 5个渲染函数 + 5段CSS + dispatcher         │
│  [5] UI      — 表单构建/事件绑定/预览更新/拖拽/管理/autosave │
│  [6] INIT    — 恢复数据 → 渲染UI → 启动autosave             │
└─────────────────────────────────────────────────────────┘
```

### 3.2 数据流

```
用户输入 → input事件 → store.resumeData 更新
                          ↓
                     debounce 30ms
                          ↓
                updatePreview() 重绘预览容器
                          ↓
                autosave setInterval(3000) → localStorage
```

### 3.3 关键设计决策

| 决策 | 选择 | 原因 |
|------|------|------|
| 预览方式 | 缩放容器（非 iframe） | html2canvas 截图友好 |
| 模板渲染 | 纯函数返回 HTML 字符串 | 新增模板不改核心逻辑 |
| 样式切换 | `<style>` 标签 + `disabled` 属性 | 简单直接 |
| localStorage | 单一 key `resume-builder-data` | 一个 JSON 包含所有 |
| 深色模式 | `<html data-theme>` + CSS 变量 | 全页响应，切换即时 |
| CDN 策略 | `loadScript()` 尝试加载，5s 超时降级 | 核心功能零依赖 |

---

## 4. 数据模型

### 4.1 localStorage 顶层结构

```js
// key: "resume-builder-data"
{
  version: 1,
  activeId: "uuid-xxxx",
  resumes: [ /* 多份简历 */ ],
  ui: {
    theme: "light",           // "light" | "dark"
    collapsed: {              // 折叠面板状态
      personal: false, experiences: false,
      education: true, projects: true,
      skills: true, custom: true
    }
  }
}
```

### 4.2 单份简历结构

```js
{
  id: "uuid",
  name: "简历名称",
  template: "classic",        // classic|sidebar|timeline|minimal|creative
  atsMode: false,
  createdAt: 1717200000000,
  updatedAt: 1717200000000,
  originalStyle: { fontSize: 14, lineHeight: 1.5, padding: 40, margin: 20 },
  style: {
    fontSize: 14, lineHeight: 1.5, padding: 40, margin: 20,
    primaryColor: "#2c3e50", fontFamily: "system-ui"
  },
  data: {
    personal: {
      name, email, phone, location, website, summary,
      photo: "",      // base64 (≤500KB)
      signature: ""   // base64
    },
    experiences: [
      { id, company, position, startDate, endDate, description }
    ],
    education: [
      { id, school, major, degree, startDate, endDate }
    ],
    projects: [
      { id, name, role, url, description }
    ],
    skills: [
      { category: "编程语言", items: ["JavaScript", "Python"] }
    ],
    customSections: [
      { id, title: "获奖荣誉", content: "" }
    ]
  }
}
```

### 4.3 数据校验规则

| 字段 | 规则 | 提醒时机 |
|------|------|----------|
| `email` | 空或含 `@` | 导出/打印橙色提醒 |
| `phone` | 空或 ≥8 位数字 | 导出/打印橙色提醒 |
| `name` | 非空 | 导出/打印红色提醒 |
| 日期 `startDate > endDate` | 不合法 | 实时红色边框 |

### 4.4 自动保存

- 每 3 秒对比 `JSON.stringify(currentState)` 与 `lastSaved`
- 有差异才写 `localStorage`（减少写入）
- `QuotaExceededError` → 提示用户导出 JSON 清理

---

## 5. 模板系统

### 5.1 模板注册表

```js
TEMPLATE_REGISTRY = {
  classic:  { name: "经典上下", render: renderClassic, atsCompatible: false },
  sidebar:  { name: "左右分栏", render: renderSidebar, atsCompatible: false },
  timeline: { name: "时间轴",   render: renderTimeline, atsCompatible: false },
  minimal:  { name: "极简风",   render: renderMinimal, atsCompatible: true },
  creative: { name: "创意风",   render: renderCreative, atsCompatible: false }
};
```

### 5.2 模板函数约定

- 签名: `(resumeData, style) => HTML字符串`
- 纯函数，只做字符串拼接，不操作 DOM
- 缺失字段自动跳过对应区块

### 5.3 切换流程

```
点击模板 → template 更新 → updatePreview()
  → TEMPLATE_REGISTRY[name].render(data, style)
  → 预览容器 innerHTML
  → 切换对应 <style> disabled
  → 数据无损
```

### 5.4 新增模板

1. 在 `TEMPLATE_REGISTRY` 注册
2. 写 `renderXxx()` 函数 + `<style id="tmpl-xxx">` CSS 片段

核心逻辑无需改动。

---

## 6. 核心功能

### 6.1 自动压缩到一页

```
compressToPage():
  1. 保存 style → originalStyle
  2. 测量 previewArea.scrollHeight vs A4容器.clientHeight
  3. 循环缩减（优先级低→高）：
     a) line-height: 1.5 → 1.2 → 1.1 → 1.0（最小）
     b) padding: 40 → 30 → 20 → 15
     c) font-size: 14 → 13 → 12 → 10 → 9（最小 9px）
  4. 每步后重新测量
  5. 仍超 → 高亮超出的最后一屏（红色虚线） + 提示删减
  6. [还原排版] 按钮恢复 originalStyle
```

通过 CSS 变量 `--resume-font-size`、`--resume-line-height` 驱动。

### 6.2 多格式导出

| 格式 | 方案 | CDN 依赖 |
|------|------|----------|
| PDF | `window.print()` + `@media print` 控制 A4 | 无 |
| PNG | `html2canvas` 截图 → `canvas.toBlob` 下载 | html2canvas（可选） |
| JSON | `Blob` + `URL.createObjectURL` 下载 | 无 |
| JSON 导入 | `FileReader` 读文件 → 校验 → 合并 | 无 |

CDN 失败降级：提示用户使用替代导出方式。

### 6.3 拖拽排序

双轨策略：
- **SortableJS 可用** → `Sortable.create()`
- **加载失败** → 每项显示 ▲▼ 按钮手动移动

适用于：模块面板排序、工作/教育/项目列表项排序、技能分组排序。

### 6.4 ATS 友好模式

开启后：
- 强制切换到 `minimal` 模板
- 隐藏照片、图标、颜色装饰
- 技能展平为逗号分隔
- print CSS 移除背景色

### 6.5 多简历管理

顶部栏下拉菜单：
- 显示所有简历列表（当前活跃标记 ✓）
- 新建 / 重命名 / 复制 / 删除
- 删除需确认，且禁止删除最后一份
- 切换简历即时更新预览

### 6.6 智能导入

**文本导入**：
```
粘贴文本 → 分行/分块 → 关键词匹配 + 正则
  → 提取 { personal, experiences, education, skills }
  → 预填预览表格 → 用户修正 → 确认写入
```

**图片导入（OCR）**：
```
上传图片 → Tesseract.js 按需加载
  → recognize(file, 'chi_sim+eng') → 提取文本
  → 走文本导入流程
  → 加载失败降级提示
```

Tesseract.js 仅当用户触达图片导入功能时才通过 CDN 加载。

### 6.7 版本历史

- `localStorage` 保留最近 5 个自动快照（JSON）
- 用户可从历史列表回退到任意快照
- 快照间隔 ≥ 5 分钟（避免频繁写入）

---

## 7. UI 布局

### 7.1 整体结构

```
┌──────────────────────────────────────────────────┐
│  [顶部栏]  简历管理、导入/导出、模板选择、主题切换  │
├──────────────────────┬───────────────────────────┤
│  [左侧 · 编辑区]     │  [右侧 · 预览区]           │
│  宽 40%（min 380px） │  宽 60%                   │
│  可拖拽分栏          │  灰底 + 居中A4白纸         │
│  ┌──────────────┐   │  ┌─────────────────┐      │
│  │ 折叠面板      │   │  │                 │      │
│  │ · 个人信息 ▼  │   │  │  A4 比例        │      │
│  │ · 工作经历 ▼  │   │  │  scale 自适应   │      │
│  │ · 教育经历 ▶  │   │  │                 │      │
│  └──────────────┘   │  └─────────────────┘      │
│                     │  [压缩] [还原] [导出]       │
├──────────────────────┴───────────────────────────┤
│  [底部状态栏]  保存状态 / 字数统计                 │
└──────────────────────────────────────────────────┘
```

### 7.2 深色模式

```css
:root, [data-theme="light"] { --bg: #fff; --text: #333; ... }
[data-theme="dark"] { --bg: #1a1a2e; --text: #e0e0e0; ... }
```

`<html data-theme>` 属性切换，JS 写入 localStorage 持久化。

### 7.3 响应式

- `> 768px`：左右分栏
- `<= 768px`：上下布局（表单在上，预览在下）

---

## 8. 边界条件与错误处理

| 场景 | 处理 |
|------|------|
| `localStorage` 配额满 | 捕获异常，提示导出 JSON 后清理 |
| 首次使用（无数据） | 加载内置示例数据 + 引导提示 |
| CDN 超时 (5s) | 降级到零依赖方案，功能仍可用 |
| 浏览器不支持打印/Canvas | 特性检测，不支持的按钮灰显 + tooltip |
| 导入 JSON 格式错误 | Schema 校验 + 错误字段具体提示 |
| 压缩到一页失败 | 高亮超出内容 + 删减建议 |
| 照片 >500KB | 自动缩放至 150×150 后转 base64 |
| 版本历史 | 保留最近 5 个快照，快照间隔 ≥ 5 分钟 |

---

## 9. 文件规模预估

| 区块 | 预估行数 |
|------|---------|
| CSS（全局 + 5 模板 + 深色 + print） | ~800 |
| HTML 结构 | ~300 |
| CONFIG + STORE | ~100 |
| UTILS | ~300 |
| TEMPLATES（5 个渲染函数） | ~500 |
| UI（表单/事件/拖拽/管理/保存） | ~800 |
| 智能导入 | ~200 |
| INIT | ~80 |
| **总计** | **~3000** |

---

## 10. 功能清单（从需求反查）

### 基础功能

- [x] 个人信息表单（姓名/邮箱/电话/地址/网站/简介/照片/签名）
- [x] 工作经历（多条增删）
- [x] 教育经历（多条增删）
- [x] 项目经历（多条增删）
- [x] 技能列表（可分组）
- [x] 自定义模块
- [x] 5 套模板切换
- [x] 左右分栏实时预览
- [x] 自动压缩到一页 + 还原
- [x] PDF / PNG / JSON 导出
- [x] JSON 导入恢复
- [x] 多简历管理（CRUD）
- [x] 自动保存草稿（3s）

### 高优先级

- [x] 模块拖拽排序
- [x] 关键字段缺失提醒
- [x] ATS 友好模式
- [x] 照片与签名上传（base64）

### 中优先级

- [x] 全局样式自定义面板（页边距/主色/字体）
- [x] SVG 图标库（电话/邮件/定位等）
- [x] 日期逻辑校验 + 字数统计

### 低优先级

- [x] 版本历史（5 个快照）
- [x] 键盘快捷键（Ctrl+S / Ctrl+P）
- [x] 智能导入（文本解析 + 图片 OCR）
- [x] 拼写检查

---

> **设计确认**: 所有模块于 2026-06-01 与用户逐项确认通过。
