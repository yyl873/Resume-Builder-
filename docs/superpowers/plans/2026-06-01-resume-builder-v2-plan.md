# Implementation Plan: Resume Builder v2 — LLM + Interactive Preview + Refined Editor + Zoom

## Overview

4 major improvements to `resume-builder.html`:

1. **🤖 LLM智能解析** — 接入大语言模型API进行简历文本解析
2. **🎯 预览选区交互** — 鼠标悬停高亮 + 点击跳转到对应编辑区
3. **🔧 编辑区细化** — 拆分字段为更细粒度的子字段（部门、职责、成果、课程、技术栈等）
4. **🔍 预览面板缩放** — 预览面板支持放大/缩小 + Ctrl+滚轮缩放

---

## Phase 0 — 基础准备 (Schema升级 + CSS + HTML)

### 0.1 Store 版本升级 (v1 → v2)

`Store.load()` 添加迁移逻辑：
- `experiences.description` → `experiences.responsibilities`
- 所有 `experiences` 增加 `department`, `achievements`
- 所有 `education` 增加 `courses`, `honors`
- 所有 `projects` 增加 `techStack`, `highlights`

### 0.2 扩展 Store.ui

```js
ui: {
  theme, collapsed,
  zoom: 100,                          // NEW
  llm: { endpoint: '', apiKey: '', model: 'gpt-4o-mini' }  // NEW
}
```

### 0.3 新增 CSS

- `.preview-hoverable` — 预览选区高亮样式
- `.field-group` — 编辑器字段分组视觉样式
- `#preview-zoom-toolbar` — 缩放工具栏样式
- `@keyframes editor-flash` — 编辑器跳转闪烁动画

### 0.4 新增 HTML 元素

- Topbar: `⚙️` 设置按钮（LLM配置入口）
- Preview toolbar: 缩放按钮组（− / 百分比 / + / ↺）

---

## Phase 1 — LLM智能解析 (新增)

### 1.1 `_buildLLMPrompt(text)` 
构造结构化提示词，要求LLM以JSON格式返回简历数据，包含所有子字段。

### 1.2 `_normalizeLLMResult(raw)`
清洗LLM返回的JSON：补充ID、填充缺失字段、确保类型正确。

### 1.3 `async _callLLM(text)`
- 读取 `Store.ui.llm` 配置
- POST 到 OpenAI-compatible API
- 提取并解析JSON响应
- 调用 `_normalizeLLMResult()`

### 1.4 导入对话框增加第3个模式
新增 "🤖 LLM解析" 按钮，点击后调用LLM API，失败时提供回退到规则解析。

### 1.5 `_showSettingsDialog()`
设置弹窗：API端点、API Key、模型名称，支持常见API预设。

---

## Phase 2 — 编辑区细化 (字段拆分)

### 2.1 新字段Schema

| 区域 | 旧字段 | 新字段 |
|------|--------|--------|
| 工作经历 | company, position, startDate, endDate, description | + **department**(部门/团队), description→**responsibilities**(主要职责), + **achievements**(工作成果) |
| 教育经历 | school, major, degree, gpa, startDate, endDate | + **courses**(主修课程), + **honors**(荣誉/奖项) |
| 项目经历 | name, role, url, description | + **techStack**(技术栈), + **highlights**(项目亮点) |

### 2.2 更新数据模型（6处）
- `_createSampleResume()` 示例数据
- `_addListItem()` 新建条目模板
- `_createListItem()` 字段配置数组
- 解析器 `_parseExperiences/_parseEducation/_parseProjects`

### 2.3 字段视觉分组
使用 `.field-group` 将新增子字段进行视觉分组（带左侧彩色边框和标签）。

### 2.4 更新所有5个模板渲染器
每个模板的工作经历/教育/项目部分都需显示新增子字段。

### 2.5 更新导入预览和确认合并逻辑

---

## Phase 3 — 预览选区交互 (新增)

### 3.1 给所有模板添加 data 属性
每个模板渲染结果中，每个可点击区域包裹：
```html
<div class="preview-hoverable" data-section="experience" data-index="0">...</div>
```

映射表：
| data-section | 编辑器定位 |
|---|---|
| `personal` | `[data-field="personal.name"]` |
| `experience` + index | `[data-field="experiences.{N}.company"]` |
| `education` + index | `[data-field="education.{N}.school"]` |
| `project` + index | `[data-field="projects.{N}.name"]` |
| `skills` | `[data-field="skills.0.category"]` |
| `custom` + index | `[data-field="customSections.{N}.title"]` |

### 3.2 事件委托
在 `preview-container` 上委托 mouseover/mouseout/click 事件：
- mouseover → 添加 `.active` 类（蓝色虚线边框）
- mouseout → 移除 `.active` 类
- click → 滚动编辑器到对应位置 + 闪烁动画 + 自动展开折叠面板

---

## Phase 4 — 预览缩放 (新增)

### 4.1 更新 `_scalePreview()`
```js
finalScale = autoScale * (userZoom / 100)
```

### 4.2 缩放控制
- 按钮缩放：25% → 33% → 50% → 67% → 75% → 90% → 100% → 110% → 125% → 150% → 200%
- Ctrl+滚轮缩放
- 窗口resize时重新计算auto-scale

### 4.3 持久化
缩放级别存入 `Store.ui.zoom`，随 localStorage 自动保存。

---

## 实施顺序（8步）

| 步骤 | 阶段 | 内容 | 风险 |
|------|------|------|------|
| 1 | 0 | 版本升级 + CSS + HTML外壳 | 🟢低 |
| 2 | 2.1–2.4 | Schema更新（示例数据、字段配置、表单） | 🟡中 |
| 3 | 2.10 | 更新所有5个模板渲染器 | 🔴高 |
| 4 | 2.5–2.9 | 更新导入解析器 + 预览表 + 确认合并 | 🟡中 |
| 5 | 3 | 预览选区data属性 + 事件委托 | 🟡中 |
| 6 | 1 | LLM功能（提示词、API调用、设置对话框） | 🟢低 |
| 7 | 4 | 缩放面板 + 快捷键 | 🟢低 |
| 8 | — | 全面测试 | — |

---

## 关键设计决策

1. **向后兼容** — v1→v2迁移幂等，`description` 自动转为 `responsibilities`
2. **LLM可选** — 默认零网络请求，用户自行配置API
3. **缩放持久化** — `Store.ui.zoom` 随 localStorage 保存
4. **预览hover使用CSS class** — 非内联样式，所有模板统一效果
5. **编辑器闪烁使用CSS animation** — 完成后自动移除
