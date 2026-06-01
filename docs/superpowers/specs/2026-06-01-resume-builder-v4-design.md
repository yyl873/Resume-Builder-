# Resume Builder V4 设计规格

**日期:** 2026-06-01  
**范围:** 竞品对齐 — LLM配置简化、AI自由对话、智能一页、体验优化  
**策略:** 高低搭配（每阶段 1 杀手功能 + 若干速赢项）

---

## Phase 0: LLM 供应商预设（前置基础）

> **优先级最高** — 这是所有 AI 功能的基础，独立于其他 Phase。

### 问题
用户手动填写端点 URL + 模型名称，极易填错导致 404。DeepSeek/豆包/千问 等国内服务的端点格式各不相同。

### 设计方案

#### 供应商预设卡片
将 LLM 设置面板改为供应商选择器：

| 供应商 | 端点 (自动填入) | 默认模型 | API Key 获取链接 |
|--------|----------------|----------|-----------------|
| 🟢 DeepSeek（推荐） | `https://api.deepseek.com` | `deepseek-chat` | `platform.deepseek.com/api_keys` |
| 🟣 豆包 (字节) | `https://ark.cn-beijing.volces.com/api/v3` | `doubao-pro-32k` | `console.volcengine.com/ark/region:ark+cn-beijing/apiKey` |
| 🔵 通义千问 (阿里) | `https://dashscope.aliyuncs.com/compatible-mode/v1` | `qwen-turbo` | `dashscope.console.aliyun.com/apiKey` |
| ⚪ OpenAI | `https://api.openai.com` | `gpt-4o` | `platform.openai.com/api-keys` |
| ⚙️ 自定义 | 用户自己填 | 用户自己填 | — |

#### 用户体验
1. 点击供应商卡片 → 自动选中（蓝色边框高亮）
2. 端点和模型名称自动填入（只读显示，灰色背景）
3. 用户只需粘贴 API Key
4. "🔑 获取Key →" 按钮 — 点击在新标签页打开该供应商的 Key 管理页面
5. 自定义模式下，端点/模型/Key 全部手动填入

#### URL 规范化强化
在现有 `_callLLM()` 基础上，增加供应商感知的 URL 补全：
```javascript
const PROVIDERS = {
  deepseek:  { endpoint: 'https://api.deepseek.com', model: 'deepseek-chat', keyUrl: 'https://platform.deepseek.com/api_keys' },
  doubao:    { endpoint: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-pro-32k', keyUrl: 'https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey' },
  qwen:      { endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-turbo', keyUrl: 'https://dashscope.console.aliyun.com/apiKey' },
  openai:    { endpoint: 'https://api.openai.com', model: 'gpt-4o', keyUrl: 'https://platform.openai.com/api-keys' },
  custom:    { endpoint: '', model: '', keyUrl: '' }
};
```

#### 数据存储
```json
{
  "ui": {
    "llm": {
      "provider": "deepseek|doubao|qwen|openai|custom",
      "endpoint": "https://api.deepseek.com",
      "apiKey": "sk-...",
      "model": "deepseek-chat"
    }
  }
}
```

---

## Phase 1: AI 自由对话 + 体验速赢

### 1.1 AI 助手 — 自由对话模式

#### 核心理念
放弃结构化 JSON 输出要求，改为类似豆包/DeepSeek 官网的**自由对话**模式：
- 用户像聊天一样和 AI 交流
- AI 给出建议但不自动修改页面
- 不依赖 JSON 解析，任何 LLM 都可用，彻底解决 404/解析失败

#### 入口
- 顶部工具栏新增 **💬 AI助手** 按钮
- 点击后在右侧预览区下方打开聊天面板（或弹出侧边栏）：高度约 350px
- 已有 LLM 配置时按钮显示绿色圆点；未配置时显示灰色

#### 聊天界面
```
┌─────────────────────────────────────────┐
│ 💬 AI 简历助手                    ✕ 关闭 │
│ 🟢 DeepSeek · deepseek-chat      ⚙️ 设置 │
├─────────────────────────────────────────┤
│                                         │
│  🤖 你好！我是你的简历助手。可以帮你：     │
│     · 分析与目标岗位的匹配度              │
│     · 优化工作经历和项目描述              │
│     · 提取JD关键词并给出建议              │
│     · 改进自我评价和技能描述              │
│                                         │
│  👤 帮我看看这个岗位适合我吗？            │
│     [已粘贴JD内容...]                    │
│                                         │
│  🤖 分析如下：                           │
│     该岗位核心要求 React + TypeScript     │
│     + Node.js，你的简历中 React 和        │
│     Node.js 已体现，但建议补充...         │
│                                         │
├─────────────────────────────────────────┤
│ 📎 附带当前简历    [输入消息...]    [发送] │
└─────────────────────────────────────────┘
```

#### 快速提问按钮
聊天面板顶部有快捷按钮，点击自动填入提问：
- 📋 **分析匹配度** — "分析我的简历与目标岗位的匹配度"（弹出JD粘贴小框）
- ✏️ **优化表达** — "帮我优化工作经历的描述，使其更有影响力"
- 🔑 **提取关键词** — "从以下JD中提取核心关键词：[JD内容]"
- 📝 **改进自我评价** — "帮我改写自我评价，突出亮点"

#### 上下文注入
- 首次对话或点击"附带当前简历"时，系统自动发送一条隐藏的系统消息（作为 `system` role）包含完整简历 JSON
- 后续对话中 AI 自然知晓用户背景
- 切换简历时，重置对话并注入新简历上下文

#### 实现
- 纯文本对话，调用 `_callLLM()` 但 prompt 为对话历史（messages 数组）
- 不使用 JSON 解析，直接展示 AI 返回的 Markdown 文本（支持简单的粗体/列表渲染）
- 对话历史仅在当前会话保留（不存储到 localStorage），刷新后清空
- 超时设 60s（聊天回复更长）

#### 非侵入性
- AI 不修改页面上的任何数据，纯建议模式
- 用户可以手动复制 AI 建议，粘贴到编辑器中
- 这样设计有三个优势：
  1. 用户对简历内容有完全控制权
  2. AI 回复格式自由，不会因 JSON 解析失败而报错
  3. 体验和直接用豆包/DeepSeek 聊天一致

#### 文件变更
- `resume-builder.html`: 新增 `#btn-ai-chat` 按钮 + `#chat-panel` 面板
- `resume-builder.css`: 聊天面板样式（气泡、输入框、快捷按钮）
- `resume-builder.js`: 新增 `_openChat()`, `_sendMessage()`, `_renderChatBubble()`, `_injectResumeContext()`

---

### 1.2 撤销 / 重做

#### 现状
`Store.history = { past: [], future: [] }` 已在 localStorage schema 中，但未启用 UI。

#### 实现
- **快照时机:** 字段 `blur` 事件 + 3 秒 debounce（合并连续快速编辑）
- **快照内容:** `JSON.parse(JSON.stringify(Store.active.data))` 深拷贝
- **去重:** 推送前对比 `past` 栈顶，无变化则跳过
- **上限:** past 最多 50 条，超出 `past.shift()`
- **临界清空:** 切换简历 / 切换模板 → 清空 past + future
- **UI:** 撤销时在预览面板 200ms 黄色闪烁（`highlight-pulse` animation）

#### 按钮位置
顶部栏 logo 右侧：`↩ 撤销` `↪ 重做` — 状态不可用时 `opacity: 0.4; pointer-events: none`

#### 新增方法
- `_pushHistory()` — 保存当前快照到 past，清空 future
- `undo()` — past.pop() → 应用到 Store + 推入 future → refreshAll
- `redo()` — future.pop() → 应用到 Store + 推入 past → refreshAll
- `_clearHistory()` — 切换简历/模板时调用

---

### 1.3 键盘快捷键

#### 映射表
| 快捷键 | 行为 | 备注 |
|--------|------|------|
| `Ctrl+Z` | 撤销 | 焦点在 input/textarea 时交给浏览器 |
| `Ctrl+Y` / `Ctrl+Shift+Z` | 重做 | 同上 |
| `Ctrl+P` | 打印PDF | `e.preventDefault()`，触发打印流程 |
| `Ctrl+S` | 导出JSON | `e.preventDefault()`，阻止浏览器保存 |
| `Ctrl+N` | 新建简历 | |
| `Ctrl+滚轮` | 缩放 | 已有，无需改动 |
| `?` | 快捷键帮助面板 | 焦点不在输入框时触发 |

#### 实现
- 全局 `keydown` 监听器，在 `INIT` 中绑定
- 输入框焦点检测：`document.activeElement.tagName === 'INPUT/TEXTAREA'` 时跳过 Ctrl+Z/Y
- `?` 键弹出小 modal 展示所有快捷键，Esc 或点击外部关闭

---

### 1.4 一键填入示例 / 智能引导

#### 一键填入
- 新建简历后，编辑器顶部显示蓝色提示条：`✨ 首次使用？填入示例内容快速上手` + `📝 填入完整示例` 按钮
- 点击调用已有 `_createSampleResume()` 填入当前简历数据
- 判断条件：简历所有字段为空时显示（`_isResumeEmpty()`）
- 填入后提示条消失，不再出现

#### 智能 placeholder
所有编辑器输入框的 placeholder 改为场景化引导：
| 字段 | placeholder |
|------|-------------|
| 姓名 | 如：张三 |
| 职位 | 如：前端开发工程师 |
| 公司名称 | 如：字节跳动 |
| 技能 | 如：JavaScript, React, Node.js |
| 工作描述 | 如：负责XX模块开发，使用React重构了... |
| 项目亮点 | 如：性能优化QPS从100提升到1000 |
| 教育课程 | 如：数据结构, 操作系统, 计算机网络 |

---

## Phase 2: 智能一页 + 排版升级

### 2.1 智能一页

#### 目标
自动将简历内容适配到恰好一页 A4，消除用户反复调整缩放的痛苦。

#### 算法
1. 渲染简历到 `#preview-container`（A4 比例容器）
2. 获取 `container.scrollHeight`（实际内容高度）
3. 获取容器可视高度（A4 1 页高度）
4. 计算所需缩放比例：`targetScale = visibleHeight / scrollHeight`
5. 将 `userZoom` 覆盖为 `targetScale`（加锁），在 toolbar 显示 "🔒 智能一页"
6. 用户可点击解锁恢复手动缩放

#### 边界条件
- `targetScale` 限制在 60% ~ 100% 范围（太小看不清，大于100%说明已在一页内）
- 切换模板/修改内容后自动重算（debounce 500ms）
- 手动缩放即解锁

#### UI
预览工具栏新增 `📐 智能一页` 切换按钮（类似 toggle），激活时：
- 缩放滑块变灰并显示锁定图标
- 自动计算最佳缩放并应用
- 按钮显示激活态（品牌色填充）

---

### 2.2 字体 / 排版自定义

#### 字体选择
- 在风格面板新增"字体"下拉
- 选项：系统默认 / 思源黑体 (Noto Sans SC) / 微软雅黑 / 宋体 / 楷体
- 思源黑体通过 Google Fonts CDN 按需加载
- 模板渲染时应用 `style.fontFamily` 到 `font-family`

#### 行距调整
- 风格面板新增"行距"滑块：1.2 ~ 2.0，步长 0.1
- 应用到模板的 `line-height`

#### 字号
- 风格面板新增"字号"下拉：小 / 标准 / 大
- 映射到 CSS 变量 `--resume-font-size`: 13px / 14px / 15px

#### 数据存储
```json
{
  "style": {
    "primaryColor": "#2563eb",
    "fontFamily": "default|noto-sans|yahei|songti|kaiti",
    "lineHeight": 1.6,
    "fontSize": "normal"
  }
}
```

---

### 2.3 样式定制增强

#### 新增选项
- **标题样式:** 左色条 (当前) / 下划线 / 纯文字
- **分割线样式:** 无 / 细线 / 虚线
- **技能标签形状:** 圆角药丸 (当前) / 方角 / 圆角矩形
- **模块间距:** 紧凑 / 标准 / 宽松（padding 倍率 0.75 / 1.0 / 1.25）

#### 实现
- 在风格面板（`#style-panel`）中扩展选项
- 样式变更实时反映到预览
- 存储在 `Store.active.style` 中

---

### 2.4 模板选择器改进

#### 改进
- `<select>` 替换为 5 张 CSS 缩略图卡片
- hover 时右侧预览面板切换该模板（瞬时预览）
- 点击确认选择，卡片高亮选中态

---

## Phase 3: 照片与移动端

### 3.1 照片裁剪与调整

#### 功能
- **形状切换:** 方形 / 圆形
- **尺寸:** 滑块 60px ~ 120px
- **位置:** 左对齐 / 居中 / 右对齐
- **裁剪:** Canvas API 实现 1:1 比例裁剪框

#### 数据字段
```json
{
  "personal": {
    "photo": "data:image/...",
    "photoShape": "square|circle",
    "photoSize": 80,
    "photoAlign": "left|center|right"
  }
}
```

---

### 3.2 移动端响应式适配

#### 布局
- `< 768px`: 左右分栏变上下堆叠
- 编辑器 50vh + 预览 50vh
- 顶部栏折叠为汉堡菜单
- 拖拽排序改为按钮升降

#### 降级
- 导出 PNG/PDF 提示"建议在电脑上操作"
- LLM/AI 聊天正常可用

---

## 全局设计原则

### 性能
- LLM 调用已有超时机制，聊天模式 60s 超时
- 历史快照深拷贝对简历数据量（< 50KB）无性能问题
- 模板缩略图纯 CSS 无额外网络请求
- 字体 CDN 按需加载，不阻塞渲染

### 兼容性
- 所有新功能遵循 localStorage 本地存储模式
- 新字段全部设默认值 + 迁移逻辑
- 快捷键 `e.preventDefault()` 仅拦截目标组合

### 文件边界
- HTML: 新增供应商设置面板、AI聊天面板、撤销按钮、智能一页按钮、快捷键帮助面板
- CSS: 新增对应样式块，用 `/* ===== Name ===== */` 标注
- JS: 新增功能在对应模块中（UTILS 或 UI），保持 IIFE 结构
