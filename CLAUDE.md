# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A pure-local, serverless resume builder that can be used in a browser or packaged as a desktop app via Electron. 3 core files (HTML + CSS + JS), no build step for browser use. All data in `localStorage`, zero network requests required for core features.

## File Structure

```
resume-builder.html   — HTML skeleton (~139 lines): topbar, editor panel (chat + editor toggle), preview, modals
resume-builder.css    — All styles (~710 lines): global vars, layout, 5 templates, chat panel, editor slide-up, animations, print
resume-builder.js     — All logic (~3591 lines): IIFE with 6 modules [1]-[6]
docs/superpowers/
  specs/2026-06-01-resume-builder-design.md      — original design specification
  specs/2026-06-01-resume-builder-v4-design.md   — V4 spec (LLM presets, AI chat, smart one-page, etc.)
  plans/2026-06-01-resume-builder-plan.md        — initial 12-task build plan
  plans/2026-06-01-resume-builder-v2-plan.md     — v2 plan (LLM, zoom, hover, refined fields)
  plans/2026-06-01-resume-builder-v3-plan.md     — v3 plan (file split, section reorder, beautification)
  plans/2026-06-01-resume-builder-v4-plan.md     — v4 plan (Phase 0-3: provider presets, AI chat, smart 1-page)
```

## Architecture

```
resume-builder.html → <link rel="stylesheet" href="resume-builder.css"> + <script src="resume-builder.js">
resume-builder.css  → Sections labeled /* ===== Name ===== */ (Chat Panel, Editor, AI Edit, Onboarding, Templates, etc.)
resume-builder.js   → IIFE:
  [1] CONFIG     — tunable constants (autosave interval, zoom levels, spell dict, LLM_PROVIDERS, CHAT_SYSTEM_PROMPT)
  [2] STORE      — master state + load/save with localStorage v3 schema + migration (llm.provider field)
  [3] UTILS      — pure helpers: debounce, UUID, escape, loadScript (CDN w/ 5s timeout)
  [4] TEMPLATES  — 5 render functions: classic, sidebar, timeline, minimal, creative
  [5] UI         — everything: form builders, event binding, preview rendering, import/export, LLM calling, chat, settings
  [6] INIT       — bootstrap: load store, build editor, bind events, full refresh, autosave, initial view selection
```

**Data flow:** User input → `Store.active.data` mutation via `data-field` binding → `Utils.debounce(30ms)` → `UI.updatePreview()` → template render → `innerHTML` replace. One-way, no virtual DOM.

## Left Panel: Chat ⇄ Editor Toggle

The editor panel (`#editor-panel`) contains two modes that toggle — only one is visible at a time:

```
#editor-panel
├── .ai-onboarding (first-visit hint — shown only when no LLM key + editor visible)
├── #chat-panel (PRIMARY when API key configured — free-form AI conversation)
│   ├── .chat-header ("🌸 AI 简历助手 · 小乖")
│   ├── .chat-quick-prompts (match / improve / keywords / summary)
│   ├── .chat-messages (bubble history)
│   ├── .chat-input-row (textarea + send + 📎 attach checkbox)
│   └── .chat-switch-bar ("📝 我想手动编辑简历" → switches to editor)
└── #editor-scroll (ALTERNATE — manual edit forms, slides up from bottom)
    ├── .panel-header (title + AI edit action buttons + "🌸 返回小乖" switch back)
    └── .form-sections (dynamically built collapsible sections)
```

- **Chat primary**: When LLM API key is configured, `#chat-panel.open` is shown at startup.
- **Editor fallback**: When no API key, `#editor-scroll.open` is shown + onboarding hint.
- **Toggle methods**: `UI._switchToEditor()` / `UI._switchToChat()` — hide one, animate the other.
- **Preview click**: If chat is open, auto-switches to editor (400ms animation delay) then navigates to field.
- **AI edit buttons**: Shown only when API key is configured (`#ai-edit-actions` display:none toggle). Buttons: ✨润色 / 💡建议 / 📝扩写 / 🎯精简 — call `UI._handleAIEdit(action)` which switches to chat and sends a contextual prompt.

## LLM Integration

### Provider Presets (`LLM_PROVIDERS` constant)

```javascript
const LLM_PROVIDERS = {
  deepseek:  { name: '🟢 DeepSeek', hint: '推荐 · 免费额度', endpoint: 'https://api.deepseek.com', model: 'deepseek-chat', keyUrl: 'https://platform.deepseek.com/api_keys' },
  doubao:    { ... 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-pro-32k' },
  qwen:      { ... 'https://dashscope.aliyuncs.com/compatible-mode/v1', model: 'qwen-turbo' },
  openai:    { ... 'https://api.openai.com', model: 'gpt-4o' },
  custom:    { endpoint: '', model: '', keyUrl: '' }
};
```

### Settings Dialog (`UI._showSettingsDialog()`)
- Provider cards (one-click select, blue border highlight)
- Endpoint + model auto-filled (read-only for presets, editable for custom)
- API key input
- "🔑 获取Key →" button opens the provider's key management page
- Stores in `Store.ui.llm: { provider, endpoint, apiKey, model }`

### Chat System (`UI._chatMessages`, `UI._sendMessage()`, `UI._appendChatBubble()`)
- Free-form conversation with LLM, no structured JSON parsing
- System prompt: "小乖" persona — friendly, cute, professional + **guardrails** (只回答简历/求职/职业规划相关问题，拒绝无关问题并调皮回应)
- `📎 附带当前简历` checkbox: when checked, injects full resume JSON as system message
- Quick prompt buttons: 匹配度分析 / 优化表达 / 提取关键词 / 改自我评价
- Chat history is session-only (not persisted to localStorage)
- `_callLLM(input, 'chat')` — 90s timeout (AbortController), returns raw Markdown text
- `_sending` flag prevents concurrent sends (button locked during request)

### Onboarding
- First-visit hint shown when no API key is configured
- localStorage key: `resume-builder-ai-onboarding-seen`
- "🔑 快速配置" button opens settings dialog directly
- Appears in `#editor-panel` above both chat and editor

## Key Design Decisions

- **`data-field` binding**: Editor inputs use `data-field="experiences.0.company"`. On `input`, the delegated handler on `#editor-scroll` parses the dotted path, writes to `Store.data[path]`, and calls `updatePreview()`. **Skills special case**: `skills.N.items` is comma-separated in the input but stored as `string[]` — the handler splits by comma automatically.
- **`data-section` / `data-index`**: All templates emit these on rendered elements enabling preview hover highlighting + click-to-navigate-to-editor.
- **Template rendering**: Each template is a function `(data, style, sectionOrder) → HTML string`. Section order is determined by `resume.sectionOrder` (default: `['personal','experiences','education','projects','skills','customSections']`).
- **Section reordering**: `initDragSort()` creates a panel-level SortableJS instance (`handle: '.sec-header'`). On drag end, reads DOM order → updates `Store.active.sectionOrder` → triggers `updatePreview()` + `populateForms()`.
- **`buildEditor()` calling strategy**: Call ONLY when switching between different resumes (resume selector change, new/clone/delete resume, snapshot restore). Do NOT call from `fullRefresh()` — it's called before `fullRefresh()` at each resume-switch site. Never call during init more than once, and never during data-only operations (undo/redo, import, quick-fill).
- **Version history (snapshots)**: Per-resume snapshots stored in `localStorage` keyed `resume-builder-snapshot-{activeId}`. Max 5 snapshots, auto-taken every 5 min via `takeSnapshot()`. The `showSnapshots()` modal supports restore, single delete, and clear-all. Helper methods: `_getSnapshots()`, `_saveSnapshots()`, `_deleteSnapshot(index)`, `_clearSnapshots()`. 
- **Zoom**: `_scalePreview()` computes `autoScale * userZoom` where `autoScale = Math.min(1.5, scaleW, scaleH)` — fits A4 to container considering both dimensions, capped at 1.5x. Ctrl+Scroll and toolbar buttons.
- **CDN libraries**: `html2canvas`, `SortableJS`, `Tesseract.js`, `pdfjs-dist` — loaded on-demand via `Utils.loadScript()` with 5s timeout.
- **Dropdown menus**: Export and View dropdowns close on outside click via document-level handler.
- **ATS mode**: Removes photo, summary, custom sections, and simplifies formatting for applicant tracking systems.
- **CSS animations**: `editor-slide-up` (0.35s cubic-bezier), `btn-float` (3s infinite), `cute-pulse`, `petal-spin`, `icon-bounce`, `ai-glow`.

## localStorage Schema (v3)

Key: `resume-builder-data`

```json
{
  "version": 3,
  "activeId": "uuid",
  "resumes": [{
    "id", "name", "template", "atsMode",
    "sectionOrder": ["personal","experiences","education","projects","skills","customSections"],
    "style", "originalStyle",
    "data": {
      "personal": { "name", "title", "email", "phone", "location", "website", "photo", "summary" },
      "experiences": [{ "id", "company", "position", "department", "startDate", "endDate", "responsibilities", "achievements" }],
      "education": [{ "id", "school", "major", "degree", "gpa", "startDate", "endDate", "courses", "honors" }],
      "projects": [{ "id", "name", "role", "url", "techStack", "description", "highlights" }],
      "skills": [{ "category", "items": [...] }],
      "customSections": [{ "id", "title", "content" }]
    }
  }],
  "ui": {
    "theme": "light|dark", "collapsed": {...}, "zoom": 100,
    "llm": { "provider": "deepseek|doubao|qwen|openai|custom", "endpoint", "apiKey", "model" }
  },
  "history": { "past": [...], "future": [...] }
}
```

**Migration**: `Store.load()` ensures `sectionOrder`, v3 fields, and `llm.provider` exist on all loaded data.

## Editing Guidelines

- **CSS changes** → `resume-builder.css`. Sections labeled with `/* ===== Name ===== */`.
- **HTML structure changes** → `resume-builder.html`. Element IDs are the contract between HTML and JS.
- **JS changes** → `resume-builder.js`. The IIFE scopes everything; nothing leaks to `window`.
- **Adding a field**: Update all 5 template render functions + `UI._createListItem()` config + sample data in `_createSampleResume()` + migration in `load()`.
- **Adding a section**: Add to all 5 template `sections` dispatch objects + `buildEditor()` section builders map + default `sectionOrder` values.
- **Adding an LLM provider**: Add entry to `LLM_PROVIDERS` constant in CONFIG module + no other changes needed (settings dialog auto-renders all providers).
- **CSS animation on new element**: Animate `display:none → display:flex` by setting display, then `requestAnimationFrame` or reading `offsetHeight` to force layout, then adding the animation class.
- **Flexbox overflow scrolling**: When an element needs `overflow-y: auto` inside a flex container, ensure it has `min-height: 0` (prevents flex from sizing to content height). Avoid nested `display: flex` on the scrolling element.
- Test by opening `resume-builder.html` in a browser — no build step needed.
- Syntax check: `node --check resume-builder.js`

## Desktop App Packaging (Electron)

The project can be packaged as a Windows `.exe` installer via Electron + electron-builder.

### File Structure (packaging)

```
package.json          — Electron project config + electron-builder settings
main.js               — Electron main process (BrowserWindow, lifecycle)
preload.js            — Context bridge for secure renderer isolation
build/
  license.txt         — Chinese EULA/disclaimer (NSIS license page)
  icon.ico            — App icon (256x256 .ico for Windows)
```

### Commands

```bash
npm install                    # Install electron + electron-builder
npm start                      # Run app in dev mode (Electron window)
npm run build:win              # Build Windows .exe installer → dist/
npm run build:mac              # Build macOS .dmg → dist/
```

### NSIS Installer Features

- **License page**: `build/license.txt` displayed during install; user MUST accept to proceed
- **One-click install**: `oneClick: false` gives user full control (install path, shortcuts)
- **Desktop + Start Menu shortcuts**: Auto-created
- **Uninstaller**: Included, does NOT delete `localStorage` data by default (`deleteAppDataOnUninstall: false`)
- **Language**: Chinese (zh_CN, code 2052)

### Adding App Icon

`build/icon.ico` must contain **multiple resolutions** (16, 24, 32, 48, 64, 128, 256) for proper display in all Windows contexts (taskbar, desktop, explorer). Single-size .ico causes generic/folder icon fallback. Generate via Python/Pillow:

```python
from PIL import Image
base = Image.open('icon.png').resize((256,256), Image.LANCZOS)
sizes = [(256,256),(128,128),(64,64),(48,48),(32,32),(24,24),(16,16)]
icons = [base.resize(s, Image.LANCZOS) for s in sizes]
icons[0].save('build/icon.ico', format='ICO', sizes=sizes, append_images=icons[1:])
```
