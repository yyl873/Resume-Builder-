# V3 实施计划 — 文件拆分 + 4项改进

## 背景

当前 `resume-builder.html` 为单一3071行文件，每次编辑都需加载全文，token 消耗巨大。V3 将文件拆分为 CSS/JS/HTML 三个独立文件，同时完成4项功能改进。

---

## Phase 0: 文件拆分（基础架构）

### 目标
将单体 HTML 拆分为 3 个文件，浏览器直接打开 `resume-builder.html` 即可正常运行，无需构建步骤。

### 拆分方案

```
resume-builder.html   ← 仅 HTML 骨架 + <link rel="stylesheet" href="resume-builder.css"> + <script src="resume-builder.js">
resume-builder.css    ← 全部 CSS（~300行）
resume-builder.js     ← 全部 JavaScript（~2700行）
```

### 实施步骤

1. **创建 `resume-builder.css`**
   - 从 HTML 中提取所有 `<style>` 标签内容（包括 7 个 style 块：全局变量、reset、布局、模板1-5、print、v2新增）
   - 保持原有注释分区结构

2. **创建 `resume-builder.js`**
   - 从 HTML 中提取整个 IIFE 脚本（`<script>` 标签内容，去掉 `<script>` 和 `</script>` 标记）
   - 保持 `'use strict';(function(){ ... })();` 结构不变
   - 所有 6 个模块 [1]~[6] 完整保留

3. **重写 `resume-builder.html`**
   - 替换所有 `<style>...</style>` 块为 `<link rel="stylesheet" href="resume-builder.css">`
   - 替换 `<script>...</script>` 为 `<script src="resume-builder.js"></script>`
   - HTML 骨架（body 结构）保持不变
   - 保留 CDN preconnect 链接

### 验证
- 浏览器打开 `resume-builder.html`，所有功能正常工作
- CSS 加载正常（模板切换、主题切换、缩放等功能完整）
- JS 加载正常（Store、UI、模板渲染完整）

---

## Phase 1: LLM 404 修复

### 问题
`_callLLM()` 直接使用用户输入的 `config.endpoint` 作为 fetch URL，无任何规范化处理。用户若输入 `https://api.openai.com`（缺少 `/v1/chat/completions`）或带尾部斜杠的地址，会收到 404。

### 修复

在 `_callLLM()` 中 fetch 之前添加 URL 规范化：

```javascript
// Normalize endpoint: strip trailing slash, auto-append /v1/chat/completions if missing
let endpoint = config.endpoint.replace(/\/+$/, '');
if (!endpoint.endsWith('/chat/completions')) {
  // If ends with /v1, append /chat/completions
  if (endpoint.endsWith('/v1')) {
    endpoint += '/chat/completions';
  } else {
    // Otherwise, append /v1/chat/completions
    endpoint += '/v1/chat/completions';
  }
}
```

### 文件
- `resume-builder.js` — `_callLLM` 函数

---

## Phase 2: 左侧模块拖拽实时更新右侧预览

### 问题
当前 `initDragSort` 中的章节级 Sortable（拖拽 collapsible 面板改变顺序）仅调用 `Store.markDirty()`，注释写"panel order is visual only, data stays"。`buildEditor()` 总是按固定顺序重建，预览也不响应。

### 修复

1. **Store 新增 `sectionOrder` 字段**
   ```javascript
   sectionOrder: ['personal', 'experiences', 'education', 'projects', 'skills', 'customSections']
   ```

2. **更新 `initDragSort` 章节级 Sortable 的 `onEnd`**
   - 读取当前 DOM 中 `.collapsible` 的顺序（通过 `data-section` 属性）
   - 更新 `Store.sectionOrder`
   - 调用 `Store.markDirty()` 并触发 `this.updatePreview()`

3. **更新所有 5 个模板渲染函数的渲染顺序**
   - 每个模板的 `render` 函数按 `Store.sectionOrder`（从 active resume 或全局）渲染各模块
   - 不匹配的 section 名称忽略，缺失的 section 补充到末尾

4. **更新 `buildEditor()`**
   - 按 `Store.sectionOrder` 顺序构建编辑器面板

5. **向后兼容**
   - `Store.load()` 若数据中没有 `sectionOrder`，使用默认顺序

### 文件
- `resume-builder.js` — Store, initDragSort, buildEditor, 全部5个模板函数

---

## Phase 3: 经典+极简模板美化

### 目标
参考 upjianli.com 的设计语言，重新设计经典和极简两个模板的排版，提升视觉层次和留白。

### 设计原则（来自 upjianli 分析）

| 原则 | 说明 |
|------|------|
| **层次靠颜色对比，不靠字号** | 主文字 ~#1D2129，次要文字 ~#4E5969（~31% 亮度差） |
| **极致微妙的边框** | `border-bottom: 1px solid rgba(0,0,0,0.05)` — 5% 透明度分隔线 |
| **一致的间距节奏** | 16px 基础内边距，24px 大段间距，8-12px 内部间距 |
| **圆角** | 小元素 8px，卡片 12-16px |
| **单强调色系统** | 一个品牌色用于标题/分隔/高亮，配合语义色（绿=成功等） |

### 经典模板改造

1. **头部区域**
   - 姓名：24-28px bold，深色（#1d2129）
   - 职位/头衔：16px medium，中间色（#4e5969）
   - 联系方式：13px，浅色，图标前缀，横向排列用 `·` 分隔
   - 照片（若有）：圆角 12px，右侧浮动
   - 头部与内容之间：`border-bottom: 1px solid rgba(0,0,0,0.08)` + 16px 间距

2. **分区标题**
   - 14px semibold，品牌色（#2563eb），上方 20px 间距
   - 左侧 3px 宽色条装饰（替代全宽下划线）
   - 8px 下方间距

3. **经历/教育/项目条目**
   - 条目间距：12px
   - 名称行（公司/学校/项目名）：15px semibold #1d2129
   - 职位/学位/角色行：14px medium #4e5969，包含日期（右对齐，13px 浅色）
   - 描述文字：13px normal #6b7280，行高 1.6
   - 条目之间有 0.5px 极淡分隔线

4. **技能区域**
   - 标签式展示（pill badges）：`border-radius: 20px; padding: 3px 10px; font-size: 12px`
   - 背景：`rgba(37,99,235,0.08)`，文字：`#2563eb`

5. **整体**
   - A4 页面内边距：20px 上下，24px 左右
   - 最大宽度控制，内容居中

### 极简模板改造

1. **更紧凑的布局**（ATS 友好，保持单列）
2. **相同的色彩层次体系**
3. **无装饰元素**（无图标、无色条），纯文字层次
4. **清晰的标题-内容间距**

### 文件
- `resume-builder.css` — 新增模板相关 CSS 变量
- `resume-builder.js` — `renderClassic()` 和 `renderMinimal()` 函数

---

## Phase 4: 工具栏整合

### 当前问题
顶部栏按钮零散分布，导出功能（打印/PNG/JSON）各自独立按钮，主题切换独立按钮，缺乏组织。

### 方案

#### 4a. 预览工具栏 — 导出整合为下拉菜单

**当前**（6个独立按钮）:
```
[📐 压缩到一页] [↩ 还原排版] [🎨 样式设置] [🖨 打印PDF] [📷 导出PNG] [📥 导出JSON] [− 100% + ↺]
```

**改造后**:
```
[📐 压缩到一页] [↩ 还原排版] [🎨 样式设置] [📤 导出 ▼] [− 100% + ↺]
```

点击 `📤 导出 ▼` 弹出下拉菜单：
- 🖨 打印为PDF（调用 `window.print()`）
- 📷 导出PNG图片（调用现有 `exportImage()`）
- 📄 导出JSON文件（调用现有 `exportJSON()`）

HTML 结构：相对定位的容器 + 绝对定位的下拉菜单，点击外部关闭。

#### 4b. 顶部栏 — 新增「视图」下拉菜单

**当前顶部栏右侧**（从 spacer 后）:
```
[模板选择] [🤖 ATS] [🕐] [🔍] [⚙️] [🌙]
```

**改造后**:
```
[模板选择] [🤖 ATS] [👁 视图 ▼] [🕐] [🔍] [⚙️]
```

点击 `👁 视图 ▼` 弹出下拉菜单：
- ☀️/🌙 切换深浅主题（替代原 `btn-theme`）
- 缩放控制：− 100% + ↺（从预览工具栏移入，因为是全局显示设置）
- 若在预览工具栏保留缩放按钮，此处可显示当前缩放比例

> **注意**：原 `btn-theme` 按钮移除此处，缩放按钮是否迁移待确认。暂时保持缩放按钮在预览工具栏不动，仅将主题切换移入「视图」菜单。

### 下拉菜单 CSS（新增）

```css
.dropdown { position: relative; display: inline-flex; }
.dropdown-menu {
  position: absolute; top: 100%; right: 0;
  min-width: 160px; background: var(--app-surface);
  border: 1px solid var(--app-border); border-radius: var(--radius);
  box-shadow: var(--shadow-md); z-index: 100;
  display: none; flex-direction: column; padding: 4px 0;
}
.dropdown-menu.active { display: flex; }
.dropdown-menu button {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px; border: none; background: none;
  color: var(--app-text); font-size: 13px; cursor: pointer;
  text-align: left; white-space: nowrap;
}
.dropdown-menu button:hover { background: var(--app-accent); color: #fff; }
```

### 文件
- `resume-builder.html` — 顶部栏和预览工具栏 HTML 结构调整
- `resume-builder.css` — 新增下拉菜单样式
- `resume-builder.js` — 新增下拉菜单事件绑定，移除旧的独立按钮事件

---

## 实施顺序

| 步骤 | 阶段 | 内容 | 依赖 |
|------|------|------|------|
| 0 | Phase 0 | 文件拆分 → 3个文件 | 无 |
| 1 | Phase 1 | LLM 404 修复 | 步骤0 |
| 2 | Phase 2 | 模块拖拽实时更新 | 步骤0 |
| 3 | Phase 3 | 经典+极简模板美化 | 步骤0 |
| 4 | Phase 4 | 工具栏整合（导出+视图下拉） | 步骤0 |
| 5 | 验证 | 全功能浏览器测试 | 全部 |

---

## 涉及文件

| 文件 | 操作 |
|------|------|
| `resume-builder.css` | **新建** — 从 HTML 提取全部样式 |
| `resume-builder.js` | **新建** — 从 HTML 提取全部脚本 |
| `resume-builder.html` | **重写** — 仅保留骨架 + 外部引用 |
| `CLAUDE.md` | **更新** — 反映文件拆分后的架构 |
