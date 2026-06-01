# Resume Builder V4 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add LLM provider presets, AI chat assistant, undo/redo, keyboard shortcuts, and quick-fill onboarding

**Architecture:** Extend existing 3-file IIFE structure. New features added to UI module (AI chat, undo/redo, shortcuts, quick-fill) with provider presets in Store. All new UI uses modal overlay or inline panels.

**Tech Stack:** Vanilla JS (no new dependencies), CSS custom properties, localStorage persistence

---

## File Map

| File | Current Size | Changes |
|------|-------------|---------|
| `resume-builder.html` | 83 lines | +undo/redo btns, +AI chat btn, +chat panel HTML |
| `resume-builder.css` | 305 lines | +provider cards, +chat panel, +undo btns, +shortcut help, +quick-fill banner |
| `resume-builder.js` | ~2878 lines | +Store: provider field, history, PROVIDERS; +UI: chat, undo/redo, shortcuts, quick-fill; rewrite settings dialog |

---

### Task 1: HTML — Add new buttons and chat panel shell

**Files:**
- Modify: `D:\简历工具\resume-builder.html`

- [ ] **Step 1: Add undo/redo and AI chat buttons to topbar**

Add after the logo span (line 12) and before `<select id="resume-selector">`:

```html
<button id="btn-undo" title="撤销 (Ctrl+Z)" disabled>↩</button>
<button id="btn-redo" title="重做 (Ctrl+Y)" disabled>↪</button>
<button id="btn-ai-chat" title="AI助手">💬 AI助手</button>
```

Final topbar should start like:
```html
<header id="topbar">
  <span class="logo">📄 Resume Builder</span>
  <button id="btn-undo" title="撤销 (Ctrl+Z)" disabled>↩</button>
  <button id="btn-redo" title="重做 (Ctrl+Y)" disabled>↪</button>
  <button id="btn-ai-chat" title="AI助手">💬 AI助手</button>
  <select id="resume-selector" title="切换简历"></select>
  ...
```

- [ ] **Step 2: Add chat panel after preview panel**

Add after `</div>` closing `#preview-panel` (line 67) and before `</div>` closing `#main`:

```html
<!-- AI Chat Panel -->
<div id="chat-panel" style="display:none">
  <div class="chat-header">
    <span>💬 AI 简历助手</span>
    <span id="chat-model-badge"></span>
    <button id="btn-chat-close" title="关闭">✕</button>
  </div>
  <div class="chat-quick-prompts">
    <button data-prompt="match">📋 分析匹配度</button>
    <button data-prompt="improve">✏️ 优化表达</button>
    <button data-prompt="keywords">🔑 提取关键词</button>
    <button data-prompt="summary">📝 改自我评价</button>
  </div>
  <div class="chat-messages" id="chat-messages">
    <div class="chat-msg assistant">
      <div class="chat-bubble">你好！我是你的AI简历助手。可以帮你：<br>· 分析与目标岗位的匹配度<br>· 优化工作经历和项目描述<br>· 提取JD关键词并给出建议<br>· 改进自我评价和技能描述<br><br>请先配置AI供应商（点击右上角⚙️），然后开始对话。</div>
    </div>
  </div>
  <div class="chat-input-row">
    <label class="chat-attach-label" title="附带当前简历内容">
      <input type="checkbox" id="chat-attach-resume" checked>
      📎 附带简历
    </label>
    <textarea id="chat-input" placeholder="输入消息..." rows="1"></textarea>
    <button id="btn-chat-send">发送</button>
  </div>
</div>
```

- [ ] **Step 3: Add shortcut help modal placeholder**

The shortcut help modal uses the existing `#modal-overlay` + `#modal-content` — no HTML change needed; it will be built dynamically in JS.

- [ ] **Step 4: Add provider card styles placeholder in CSS comment**

No HTML change — provider cards are rendered dynamically in the settings modal.

- [ ] **Step 5: Verify HTML**

Open `resume-builder.html` in browser. New buttons should appear in the topbar. Chat panel should be hidden. No console errors.

---

### Task 2: CSS — Provider cards, chat panel, undo buttons, quick-fill banner

**Files:**
- Modify: `D:\简历工具\resume-builder.css`

- [ ] **Step 1: Add undo/redo button styles**

Append after existing styles (before the final `*/` if any):

```css
/* ===== Undo/Redo Buttons ===== */
#btn-undo, #btn-redo {
  padding: 4px 8px; font-size: 14px;
  border: 1px solid var(--app-border); border-radius: var(--radius-sm);
  background: var(--app-surface); color: var(--app-text);
  cursor: pointer; line-height: 1;
}
#btn-undo:hover:not(:disabled), #btn-redo:hover:not(:disabled) {
  background: var(--app-accent); color: #fff; border-color: var(--app-accent);
}
#btn-undo:disabled, #btn-redo:disabled {
  opacity: 0.35; cursor: default;
}
```

- [ ] **Step 2: Add AI chat button style**

```css
/* ===== AI Chat Button ===== */
#btn-ai-chat {
  padding: 5px 14px; font-size: 13px;
  border: 1px solid var(--app-border); border-radius: var(--radius-sm);
  background: var(--app-surface); color: var(--app-text);
  cursor: pointer; white-space: nowrap; margin: 0 4px;
}
#btn-ai-chat:hover { background: var(--app-accent); color: #fff; border-color: var(--app-accent); }
#btn-ai-chat.configured { border-color: #10b981; }
#btn-ai-chat.configured::before { content: '🟢 '; }
```

- [ ] **Step 3: Add chat panel styles**

```css
/* ===== AI Chat Panel ===== */
#chat-panel {
  display: flex; flex-direction: column;
  border-top: 2px solid var(--app-accent);
  background: var(--app-surface); height: 380px; min-height: 200px;
}
.chat-header {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px; background: #f8fafc;
  border-bottom: 1px solid var(--app-border);
  font-size: 14px; font-weight: 600;
}
.chat-header button {
  margin-left: auto; background: none; border: none;
  font-size: 16px; cursor: pointer; color: var(--app-text-secondary);
}
.chat-header button:hover { color: var(--app-danger); }
#chat-model-badge { font-size: 10px; color: #10b981; font-weight: normal; }

.chat-quick-prompts {
  display: flex; gap: 6px; padding: 8px 14px;
  border-bottom: 1px solid var(--app-border);
  overflow-x: auto;
}
.chat-quick-prompts button {
  padding: 4px 10px; font-size: 11px; white-space: nowrap;
  border: 1px solid var(--app-border); border-radius: 14px;
  background: #f8fafc; color: var(--app-text); cursor: pointer;
}
.chat-quick-prompts button:hover {
  background: var(--app-accent); color: #fff; border-color: var(--app-accent);
}

.chat-messages {
  flex: 1; overflow-y: auto; padding: 12px 14px;
  display: flex; flex-direction: column; gap: 10px;
}
.chat-msg { display: flex; }
.chat-msg.user { justify-content: flex-end; }
.chat-msg.assistant { justify-content: flex-start; }
.chat-bubble {
  max-width: 85%; padding: 8px 12px;
  border-radius: 12px; font-size: 13px; line-height: 1.6;
  word-break: break-word;
}
.chat-msg.user .chat-bubble {
  background: var(--app-accent); color: #fff;
  border-bottom-right-radius: 4px;
}
.chat-msg.assistant .chat-bubble {
  background: #f1f5f9; color: var(--app-text);
  border-bottom-left-radius: 4px;
}
.chat-msg.loading .chat-bubble {
  background: #f1f5f9; color: var(--app-text-secondary);
  animation: pulse 1.5s infinite;
}
@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.chat-input-row {
  display: flex; align-items: center; gap: 8px;
  padding: 8px 14px; border-top: 1px solid var(--app-border);
}
.chat-attach-label {
  display: flex; align-items: center; gap: 4px;
  font-size: 11px; color: var(--app-text-secondary);
  cursor: pointer; white-space: nowrap;
}
#chat-input {
  flex: 1; padding: 6px 10px; font-size: 13px;
  border: 1px solid var(--app-border); border-radius: var(--radius-sm);
  resize: none; font-family: inherit;
}
#btn-chat-send {
  padding: 6px 16px; font-size: 13px;
  border: none; border-radius: var(--radius-sm);
  background: var(--app-accent); color: #fff; cursor: pointer;
}
#btn-chat-send:hover { background: var(--app-accent-hover); }
#btn-chat-send:disabled { opacity: 0.5; cursor: default; }
```

- [ ] **Step 4: Add provider card styles for settings dialog**

```css
/* ===== LLM Provider Cards ===== */
.provider-cards {
  display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 14px;
}
.provider-card {
  flex: 1; min-width: 80px; padding: 10px 8px;
  border: 2px solid var(--app-border); border-radius: var(--radius);
  text-align: center; cursor: pointer; transition: all 0.15s;
  font-size: 12px;
}
.provider-card:hover { border-color: var(--app-accent); background: #f8fafc; }
.provider-card.selected { border-color: var(--app-accent); background: #eff6ff; }
.provider-card .provider-name { font-weight: 600; font-size: 13px; margin-bottom: 2px; }
.provider-card .provider-hint { font-size: 10px; color: var(--app-text-secondary); }
.provider-card.custom { min-width: 60px; }
.settings-readonly {
  background: #f9fafb; color: #6b7280; cursor: default;
}
```

- [ ] **Step 5: Add quick-fill banner style**

```css
/* ===== Quick Fill Banner ===== */
.quick-fill-banner {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 14px; margin-bottom: 12px;
  background: #f0f9ff; border: 1px solid #bae6fd;
  border-radius: var(--radius); font-size: 13px;
}
.quick-fill-banner .btn { font-size: 12px; padding: 4px 12px; }
```

- [ ] **Step 6: Add shortcut help modal style**

```css
/* ===== Shortcuts Help ===== */
.shortcuts-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.shortcuts-table td { padding: 6px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); }
.shortcuts-table td:first-child { 
  text-align: right; padding-right: 14px; width: 50%;
}
.shortcuts-table kbd {
  background: #f1f5f9; border: 1px solid #d1d5db;
  border-radius: 3px; padding: 1px 6px; font-size: 11px;
  font-family: monospace;
}
```

- [ ] **Step 7: Add highlight-pulse animation for undo feedback**

```css
/* ===== Undo Pulse ===== */
@keyframes highlight-pulse {
  0% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(245, 158, 11, 0); }
  100% { box-shadow: 0 0 0 0 rgba(245, 158, 11, 0); }
}
#preview-container.highlight-pulse {
  animation: highlight-pulse 0.4s ease-out;
}
```

- [ ] **Step 8: Verify**

Open `resume-builder.html`. Confirm no layout regressions. Chat panel hidden by default.

---

### Task 3: JS — Store: Add provider field, history, PROVIDERS constant

**Files:**
- Modify: `D:\简历工具\resume-builder.js`

- [ ] **Step 1: Add PROVIDERS constant to CONFIG**

After line 36 (closing of CONFIG), add before `const SPELL_DICT`:

```javascript
// LLM Provider presets
const LLM_PROVIDERS = {
  deepseek: {
    name: '🟢 DeepSeek',
    hint: '推荐 · 免费额度',
    endpoint: 'https://api.deepseek.com',
    model: 'deepseek-chat',
    keyUrl: 'https://platform.deepseek.com/api_keys'
  },
  doubao: {
    name: '🟣 豆包',
    hint: '火山引擎',
    endpoint: 'https://ark.cn-beijing.volces.com/api/v3',
    model: 'doubao-pro-32k',
    keyUrl: 'https://console.volcengine.com/ark/region:ark+cn-beijing/apiKey'
  },
  qwen: {
    name: '🔵 通义千问',
    hint: '阿里云',
    endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-turbo',
    keyUrl: 'https://dashscope.console.aliyun.com/apiKey'
  },
  openai: {
    name: '⚪ OpenAI',
    hint: 'GPT-4o',
    endpoint: 'https://api.openai.com',
    model: 'gpt-4o',
    keyUrl: 'https://platform.openai.com/api-keys'
  },
  custom: {
    name: '⚙️ 自定义',
    hint: '',
    endpoint: '',
    model: '',
    keyUrl: ''
  }
};
```

- [ ] **Step 2: Add `provider` and `history` to Store init**

At line 73, change `llm` field in `Store.ui`:

```javascript
ui: {
  theme: 'light',
  collapsed: { personal: false, experiences: false, education: true, projects: true, skills: true, custom: true },
  zoom: 100,
  llm: { provider: 'deepseek', endpoint: 'https://api.deepseek.com', apiKey: '', model: 'deepseek-chat' }
},
```

Add `history` after `ui`:

```javascript
history: { past: [], future: [] },
```

- [ ] **Step 3: Add provider migration in `load()`**

After the `sectionOrder` migration block (around line 141), add:

```javascript
// Migrate llm: add provider field if missing
if (!this.ui.llm.provider) {
  this.ui.llm.provider = 'custom';
}
```

And after setting sectionOrder (around line 142), also migrate history:

```javascript
// Ensure history exists
this.resumes.forEach(r => {
  if (!r.history) r.history = { past: [], future: [] };
});
```

Wait — history should be per-resume? No, the spec says history is at Store level. So:

After the existing migration blocks, add after line 146 (`this._lastSaved = ...`):

```javascript
// Ensure global history
if (!this.history) this.history = { past: [], future: [] };
```

- [ ] **Step 4: Add `_serialize` to include history**

At line 172, change:

```javascript
_serialize() {
  return JSON.stringify({ version: this.version, activeId: this.activeId, resumes: this.resumes, ui: this.ui, history: this.history });
},
```

- [ ] **Step 5: Verify**

Open `resume-builder.html`, check console — no errors. In console: `Store.ui.llm.provider` should be `'deepseek'`. `Store.history` should be `{past:[], future:[]}`.

---

### Task 4: JS — Rewrite settings dialog with provider cards

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — `_showSettingsDialog()` method

- [ ] **Step 1: Replace `_showSettingsDialog` with provider card version**

Replace the entire `_showSettingsDialog()` method (lines 1808–1843) with:

```javascript
_showSettingsDialog() {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  const config = Store.ui.llm;
  const currentProvider = config.provider || 'deepseek';

  const cardsHtml = Object.entries(LLM_PROVIDERS).map(([key, p]) => {
    const selected = key === currentProvider ? ' selected' : '';
    return `<div class="provider-card${selected}" data-provider="${key}" onclick="document.querySelectorAll('.provider-card').forEach(c=>c.classList.remove('selected'));this.classList.add('selected');document.getElementById('settings-provider').value=key;">
      <div class="provider-name">${p.name}</div>
      <div class="provider-hint">${p.hint}</div>
    </div>`;
  }).join('');

  content.innerHTML = `
    <h3>⚙️ AI 供应商设置</h3>
    <p style="font-size:12px;color:var(--app-text-secondary);margin-bottom:14px">
      选择AI供应商，自动填入端点和模型。填入API Key即可使用。
    </p>
    <div class="provider-cards">${cardsHtml}</div>
    <input type="hidden" id="settings-provider" value="${Utils.escapeHTML(currentProvider)}">
    <div class="form-group"><label>API 端点地址</label>
      <input id="llm-endpoint" class="settings-readonly" value="${Utils.escapeHTML(config.endpoint)}" readonly>
    </div>
    <div class="form-group"><label>模型名称</label>
      <input id="llm-model" class="settings-readonly" value="${Utils.escapeHTML(config.model)}" readonly>
    </div>
    <div class="form-group"><label>API Key</label>
      <div style="display:flex;gap:8px">
        <input id="llm-apikey" type="password" value="${Utils.escapeHTML(config.apiKey)}" placeholder="sk-..." style="flex:1">
        <button class="btn" id="llm-get-key" style="white-space:nowrap;font-size:12px">🔑 获取Key →</button>
      </div>
    </div>
    <div class="btn-row" style="margin-top:14px">
      <button class="btn" id="modal-close-llm">关闭</button>
      <button class="btn btn-primary" id="llm-save">保存</button>
    </div>
  `;
  overlay.classList.add('active');

  // Provider card click — update endpoint + model
  content.querySelectorAll('.provider-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.dataset.provider;
      document.getElementById('settings-provider').value = key;
      if (key === 'custom') {
        document.getElementById('llm-endpoint').readOnly = false;
        document.getElementById('llm-endpoint').classList.remove('settings-readonly');
        document.getElementById('llm-model').readOnly = false;
        document.getElementById('llm-model').classList.remove('settings-readonly');
        document.getElementById('llm-endpoint').value = config.endpoint;
        document.getElementById('llm-model').value = config.model;
      } else {
        const p = LLM_PROVIDERS[key];
        document.getElementById('llm-endpoint').readOnly = true;
        document.getElementById('llm-endpoint').classList.add('settings-readonly');
        document.getElementById('llm-model').readOnly = true;
        document.getElementById('llm-model').classList.add('settings-readonly');
        document.getElementById('llm-endpoint').value = p.endpoint;
        document.getElementById('llm-model').value = p.model;
      }
    });
  });

  // Get key button
  content.querySelector('#llm-get-key').addEventListener('click', () => {
    const prov = document.getElementById('settings-provider').value;
    const url = LLM_PROVIDERS[prov]?.keyUrl;
    if (url) window.open('https://' + url, '_blank');
    else alert('自定义模式下请自行获取API Key');
  });

  content.querySelector('#modal-close-llm').addEventListener('click', () => overlay.classList.remove('active'));
  content.querySelector('#llm-save').addEventListener('click', () => {
    const provider = document.getElementById('settings-provider').value;
    Store.ui.llm.provider = provider;
    Store.ui.llm.endpoint = document.getElementById('llm-endpoint').value.trim();
    Store.ui.llm.apiKey = document.getElementById('llm-apikey').value.trim();
    Store.ui.llm.model = document.getElementById('llm-model').value.trim() || LLM_PROVIDERS[provider]?.model || '';
    Store.markDirty();
    Store.save();
    this._updateAIChatButton();
    overlay.classList.remove('active');
  });
},
```

Note: `Utils.escapeHTML` calls in template literal — since this is inside the innerHTML string assignment, we need to use the JS values directly. Actually, `innerHTML` with template literals is fine because we escape with `Utils.escapeHTML()`. The `value="${Utils.escapeHTML(config.endpoint)}"` is correct — it's evaluated at JS runtime before being inserted.

Wait — the `onclick` attribute on the provider cards won't work because the `Utils` reference isn't available in the global scope (IIFE). Let me replace the onclick with event delegation instead:

```javascript
// In provider cards HTML, remove onclick:
const cardsHtml = Object.entries(LLM_PROVIDERS).map(([key, p]) => {
  const selected = key === currentProvider ? ' selected' : '';
  return `<div class="provider-card${selected}" data-provider="${key}">
    <div class="provider-name">${p.name}</div>
    <div class="provider-hint">${p.hint}</div>
  </div>`;
}).join('');
```

And add click handler after overlay activation:

```javascript
content.querySelectorAll('.provider-card').forEach(card => {
  card.addEventListener('click', () => {
    content.querySelectorAll('.provider-card').forEach(c => c.classList.remove('selected'));
    card.classList.add('selected');
    const key = card.dataset.provider;
    document.getElementById('settings-provider').value = key;
    if (key === 'custom') {
      document.getElementById('llm-endpoint').readOnly = false;
      document.getElementById('llm-endpoint').classList.remove('settings-readonly');
      document.getElementById('llm-model').readOnly = false;
      document.getElementById('llm-model').classList.remove('settings-readonly');
    } else {
      const p = LLM_PROVIDERS[key];
      document.getElementById('llm-endpoint').readOnly = true;
      document.getElementById('llm-endpoint').classList.add('settings-readonly');
      document.getElementById('llm-model').readOnly = true;
      document.getElementById('llm-model').classList.add('settings-readonly');
      document.getElementById('llm-endpoint').value = p.endpoint;
      document.getElementById('llm-model').value = p.model;
    }
  });
});
```

- [ ] **Step 2: Verify**

Open resume-builder.html. Click ⚙️ settings. Try clicking different provider cards — endpoint and model should auto-fill. "获取Key" should open new tab.

---

### Task 5: JS — Enhance `_callLLM` for conversation mode

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — `_callLLM()` method

- [ ] **Step 1: Modify `_callLLM` to accept messages array**

Replace `_callLLM(text)` (lines 1750–1806) with a version that accepts either a string or a messages array, and has a mode parameter:

```javascript
// mode: 'structured' (existing — parse JSON) | 'chat' (return raw text)
async _callLLM(input, mode = 'structured') {
  const config = Store.ui.llm;
  if (!config.endpoint) throw new Error('请先在设置中配置AI供应商（点击⚙️）');
  if (!config.apiKey) throw new Error('请先在设置中填写API Key');

  // Build messages
  let messages;
  if (Array.isArray(input)) {
    messages = input;
  } else {
    const prompt = mode === 'structured' ? this._buildLLMPrompt(input) : input;
    messages = [{ role: 'user', content: prompt }];
  }

  // Normalize endpoint: ensure it ends with /v1/chat/completions
  let endpoint = config.endpoint.replace(/\/+$/, '');
  if (!endpoint.endsWith('/chat/completions')) {
    if (endpoint.endsWith('/v1') || endpoint.endsWith('/v3')) {
      // Provider gives base URL — append /chat/completions
      endpoint += '/chat/completions';
    } else if (endpoint.includes('/v1') && endpoint.endsWith('/chat')) {
      // Already has /v1/chat — just add /completions
      endpoint += '/completions';
    } else {
      endpoint += '/v1/chat/completions';
    }
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${config.apiKey}` },
    body: JSON.stringify({
      model: config.model || 'deepseek-chat',
      messages: messages,
      temperature: 0.3,
      max_tokens: 4096
    })
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`API错误 (${response.status}): ${err.substring(0, 200)}`);
  }

  const data = await response.json();
  let content = data.choices?.[0]?.message?.content || '';
  if (!content) throw new Error('AI返回了空内容');

  if (mode === 'chat') {
    return content; // Return raw text for chat
  }

  // Structured mode: parse JSON
  content = content.replace(/^```(?:json)?\s*\n?/i, '').replace(/\n?\s*```$/i, '').trim();

  let parsed;
  try {
    parsed = JSON.parse(content);
  } catch (e) {
    const match = content.match(/\{[\s\S]*\}/);
    if (match) {
      try { parsed = JSON.parse(match[0]); } catch (e2) {
        throw new Error('无法解析AI返回的JSON: ' + content.substring(0, 200));
      }
    } else {
      throw new Error('AI返回的内容不包含有效JSON');
    }
  }

  return this._normalizeLLMResult(parsed);
},
```

- [ ] **Step 2: Update existing `_callLLM(text)` call sites**

At line 1925 (in `_showImportDialog`), the existing call `await this._callLLM(text)` still works — it uses `mode = 'structured'` by default.

- [ ] **Step 3: Verify**

No existing functionality should break. Import with LLM parsing should still work.

---

### Task 6: JS — Undo/Redo history management

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — UI module

- [ ] **Step 1: Add `_pushHistory()` method to UI**

Add after `compressToPage()` (around line 1647):

```javascript
_pushHistory() {
  if (!Store.active) return;
  const snapshot = JSON.parse(JSON.stringify(Store.active.data));
  const past = Store.history.past;
  // Skip if same as last snapshot
  if (past.length > 0) {
    const last = past[past.length - 1];
    if (JSON.stringify(last) === JSON.stringify(snapshot)) return;
  }
  past.push(snapshot);
  if (past.length > 50) past.shift();
  // Clear future on new action
  Store.history.future = [];
  Store.markDirty();
  this._updateUndoButtons();
},
```

- [ ] **Step 2: Add `undo()` method**

```javascript
undo() {
  if (!Store.active || !Store.history.past.length) return;
  const current = JSON.parse(JSON.stringify(Store.active.data));
  Store.history.future.push(current);
  const prev = Store.history.past.pop();
  Store.active.data = JSON.parse(JSON.stringify(prev));
  Store.markDirty();
  this.populateForms();
  this.updatePreview();
  this._updateUndoButtons();
  // Flash preview
  const container = document.getElementById('preview-container');
  container.classList.add('highlight-pulse');
  setTimeout(() => container.classList.remove('highlight-pulse'), 400);
},
```

- [ ] **Step 3: Add `redo()` method**

```javascript
redo() {
  if (!Store.active || !Store.history.future.length) return;
  const current = JSON.parse(JSON.stringify(Store.active.data));
  Store.history.past.push(current);
  const next = Store.history.future.pop();
  Store.active.data = JSON.parse(JSON.stringify(next));
  Store.markDirty();
  this.populateForms();
  this.updatePreview();
  this._updateUndoButtons();
  // Flash preview
  const container = document.getElementById('preview-container');
  container.classList.add('highlight-pulse');
  setTimeout(() => container.classList.remove('highlight-pulse'), 400);
},
```

- [ ] **Step 4: Add `_clearHistory()` method**

```javascript
_clearHistory() {
  Store.history.past = [];
  Store.history.future = [];
  this._updateUndoButtons();
},
```

- [ ] **Step 5: Add `_updateUndoButtons()` method**

```javascript
_updateUndoButtons() {
  const undoBtn = document.getElementById('btn-undo');
  const redoBtn = document.getElementById('btn-redo');
  if (undoBtn) undoBtn.disabled = !Store.history.past.length;
  if (redoBtn) redoBtn.disabled = !Store.history.future.length;
},
```

- [ ] **Step 6: Hook history snapshot on field blur**

Add a blur handler in `bindEvents()` after the existing date blur handler (after line 1219):

```javascript
// History snapshot on field blur
editorScroll.addEventListener('blur', Utils.debounce((e) => {
  if (e.target.dataset.field) {
    this._pushHistory();
  }
}, 3000), true); // useCapture to catch blur events
```

Wait — `Utils.debounce` returns a function, but blur events should fire individually. Let me use a simpler approach. After the existing blur handler (around line 1219):

```javascript
// History snapshot on field blur (debounced to merge rapid edits)
let historyTimer = null;
editorScroll.addEventListener('focusout', (e) => {
  if (e.target.dataset.field) {
    clearTimeout(historyTimer);
    historyTimer = setTimeout(() => this._pushHistory(), 3000);
  }
});
```

- [ ] **Step 7: Clear history on template/resume switch**

In the template selector handler (line 1221), add `this._clearHistory()` after `Store.markDirty()`:

```javascript
document.getElementById('template-selector').addEventListener('change', (e) => {
  const active = Store.active;
  if (active) {
    active.template = e.target.value;
    Store.markDirty();
    this._clearHistory();
    this.updatePreview();
  }
});
```

In the resume selector handler (line 1243), add `this._clearHistory()`:

```javascript
document.getElementById('resume-selector').addEventListener('change', (e) => {
  Store.activeId = e.target.value;
  Store.markDirty();
  this._clearHistory();
  this.fullRefresh();
});
```

- [ ] **Step 8: Bind undo/redo button clicks**

Add after the existing button bindings (after line 1240, before resume selector):

```javascript
// Undo/Redo buttons
document.getElementById('btn-undo').addEventListener('click', () => this.undo());
document.getElementById('btn-redo').addEventListener('click', () => this.redo());
```

- [ ] **Step 9: Push initial history after sample data is loaded**

In `_createSampleResume()` handler (around line 1240 for btn-new-resume), after the new resume is created, push initial history. Actually, let's add this to `fullRefresh()` instead — that's called after any major state change:

Add after `fullRefresh()` method (around line 1495 after `this.updatePreview()`):

```javascript
// No — let's push history only on first meaningful edit, not on initial load.
// The blur handler above handles this automatically.
```

- [ ] **Step 10: Verify**

Edit a field, wait 3 seconds, edit another field. Click ↩ Undo — should restore previous state with yellow pulse on preview. Click ↪ Redo — should go forward. Buttons should be disabled when no history.

---

### Task 7: JS — Keyboard shortcuts

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — `bindEvents()` method

- [ ] **Step 1: Add global keydown handler**

After the document click handler for dropdowns (around line 1295), add:

```javascript
// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Don't intercept shortcuts when focus is in input/textarea (except for Ctrl+P/S)
  const tag = document.activeElement?.tagName;
  const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

  // Ctrl+P — Print PDF
  if (e.ctrlKey && e.key === 'p') {
    e.preventDefault();
    document.getElementById('btn-print').click();
    return;
  }
  // Ctrl+S — Export JSON
  if (e.ctrlKey && e.key === 's') {
    e.preventDefault();
    document.getElementById('btn-json-export').click();
    return;
  }
  // Ctrl+N — New resume
  if (e.ctrlKey && e.key === 'n') {
    e.preventDefault();
    document.getElementById('btn-new-resume').click();
    return;
  }
  // Ctrl+Z — Undo (only when NOT in input)
  if (e.ctrlKey && !e.shiftKey && e.key === 'z' && !inInput) {
    e.preventDefault();
    this.undo();
    return;
  }
  // Ctrl+Y or Ctrl+Shift+Z — Redo (only when NOT in input)
  if ((e.ctrlKey && e.key === 'y') || (e.ctrlKey && e.shiftKey && e.key === 'Z')) {
    if (inInput) return; // Let browser handle in input
    e.preventDefault();
    this.redo();
    return;
  }
  // ? — Shortcut help (only when NOT in input)
  if (e.key === '?' && !inInput) {
    e.preventDefault();
    this._showShortcutHelp();
    return;
  }
});
```

- [ ] **Step 2: Add `_showShortcutHelp()` method**

Add after the undo/redo methods:

```javascript
_showShortcutHelp() {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = `
    <h3>⌨️ 键盘快捷键</h3>
    <table class="shortcuts-table">
      <tr><td><kbd>Ctrl</kbd> + <kbd>Z</kbd></td><td>撤销</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>Y</kbd> / <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>Z</kbd></td><td>重做</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>P</kbd></td><td>打印PDF</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>S</kbd></td><td>导出JSON</td></tr>
      <tr><td><kbd>Ctrl</kbd> + <kbd>N</kbd></td><td>新建简历</td></tr>
      <tr><td><kbd>Ctrl</kbd> + 滚轮</td><td>缩放预览</td></tr>
      <tr><td><kbd>?</kbd></td><td>显示此帮助</td></tr>
    </table>
    <div class="btn-row" style="margin-top:14px"><button class="btn" id="modal-close-shortcuts">关闭 (Esc)</button></div>
  `;
  overlay.classList.add('active');
  content.querySelector('#modal-close-shortcuts').addEventListener('click', () => overlay.classList.remove('active'));
  // Also close on Esc
  const escHandler = (e) => { if (e.key === 'Escape') { overlay.classList.remove('active'); document.removeEventListener('keydown', escHandler); } };
  document.addEventListener('keydown', escHandler);
},
```

- [ ] **Step 3: Verify**

Press `?` → shortcut help modal appears. Press Esc → closes. Ctrl+P → print dialog. Ctrl+S → triggers JSON export. Ctrl+Z outside inputs → undo. Ctrl+N → new resume dialog.

---

### Task 8: JS — Quick fill sample data + smart placeholders

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — `buildEditor()`, `_buildPersonalSection()`

- [ ] **Step 1: Add `_isResumeEmpty()` method to UI**

Add after `_clearHistory()` in the undo/redo section:

```javascript
_isResumeEmpty() {
  const data = Store.data;
  if (!data) return true;
  const p = data.personal || {};
  if (p.name || p.email || p.phone || p.summary) return false;
  if ((data.experiences || []).length > 0 && data.experiences[0].company) return false;
  if ((data.education || []).length > 0 && data.education[0].school) return false;
  if ((data.projects || []).length > 0 && data.projects[0].name) return false;
  if ((data.skills || []).length > 0 && data.skills[0].items && data.skills[0].items.length > 0) return false;
  return true;
},
```

- [ ] **Step 2: Add `_showQuickFillBanner()` method**

```javascript
_showQuickFillBanner() {
  const scroll = document.getElementById('editor-scroll');
  // Remove existing banner
  const existing = scroll.querySelector('.quick-fill-banner');
  if (existing) existing.remove();
  if (!this._isResumeEmpty()) return;

  const banner = document.createElement('div');
  banner.className = 'quick-fill-banner';
  banner.innerHTML = `
    <span>✨ <strong>首次使用？</strong> 填入示例内容快速上手</span>
    <button class="btn btn-primary">📝 填入完整示例</button>
    <button class="btn" id="quick-fill-dismiss">✕</button>
  `;
  banner.querySelector('.btn-primary').addEventListener('click', () => {
    // Fill with sample data (same data as _createSampleResume)
    Store.active.data = JSON.parse(JSON.stringify({
      personal: { name: '张三', email: 'zhangsan@example.com', phone: '13800000000', location: '北京', website: '', summary: '资深前端工程师，5年React开发经验。', photo: '', signature: '' },
      experiences: [{ id: Utils.uuid(), company: 'ABC科技', position: '前端工程师', department: '前端研发部', startDate: '2020-03', endDate: '2023-06', responsibilities: '负责核心产品前端架构设计与开发', achievements: '性能优化提升30%加载速度' }],
      education: [{ id: Utils.uuid(), school: '清华大学', major: '计算机科学', degree: '本科', gpa: '3.8', startDate: '2016-09', endDate: '2020-07', courses: '数据结构、操作系统、计算机网络、机器学习', honors: '校级优秀毕业生、ACM银奖' }],
      projects: [{ id: Utils.uuid(), name: '电商平台重构', role: '前端负责人', url: 'https://example.com', techStack: 'Vue3, TypeScript, Vite, Pinia', description: '重构核心交易链路，用户转化率提升15%', highlights: '从Vue2迁移到Vue3 + TS，零故障上线' }],
      skills: [{ category: '编程语言', items: ['JavaScript', 'TypeScript', 'Python'] }, { category: '框架', items: ['React', 'Vue3', 'Node.js'] }],
      customSections: [{ id: Utils.uuid(), title: '证书', content: 'AWS Certified Developer' }]
    }));
    Store.markDirty();
    this.populateForms();
    this.updatePreview();
    banner.remove();
  });
  banner.querySelector('#quick-fill-dismiss').addEventListener('click', () => banner.remove());
  scroll.insertBefore(banner, scroll.firstChild);
},
```

- [ ] **Step 3: Call `_showQuickFillBanner()` after `buildEditor()`**

In `buildEditor()`, add at the end after `UI._syncCollapseState()`:

```javascript
this._showQuickFillBanner();
```

But wait — `_showQuickFillBanner` is called each time `buildEditor` runs, including after edits. It checks `_isResumeEmpty()` so it won't show if data exists. But we should only call it on initial load. Let's use a flag:

```javascript
let _quickFillShown = false;

_showQuickFillBanner() {
  if (_quickFillShown) return;
  _quickFillShown = true;
  // ... rest of the method
},
```

Better yet, just check the flag outside: add `this._showQuickFillBanner()` only in the initial `buildEditor()` call path. Since `buildEditor()` is called from `INIT` and also from `fullRefresh()` after switching resumes, we can use a simpler approach:

Add after `buildEditor()` line 823:

```javascript
buildEditor() {
  // ... existing code ...
  UI._syncCollapseState();

  // Show quick-fill banner for empty resumes (once)
  if (!buildEditor._bannerChecked) {
    buildEditor._bannerChecked = true;
    this._showQuickFillBanner();
  }
},
```

- [ ] **Step 4: Replace placeholders with smart placeholders**

The placeholder values are set in `_buildPersonalSection()` (line 848-855) and `_createListItem()` (line 933). We need to update these. Since they're in template literal strings, we just update the placeholder attribute text.

In `_buildPersonalSection()`, lines 843-855, change the placeholders:

```javascript
// Line 849 area — change:
<input data-field="personal.name" placeholder="如：张三">
// Line 851:
<input data-field="personal.email" type="email" placeholder="如：you@example.com">
// Line 852:
<input data-field="personal.phone" placeholder="如：13800000000">
// Line 853:
<input data-field="personal.location" placeholder="如：北京">
// Line 854:
<input data-field="personal.website" placeholder="如：https://github.com/...">
// Line 855:
<textarea data-field="personal.summary" placeholder="如：5年前端开发经验，擅长React和TypeScript..."></textarea>
```

In `_createListItem()`, change the list item placeholders (around line 961):

For `experiences`:
- company placeholder: `如：字节跳动`
- position placeholder: `如：前端开发工程师`
- department placeholder: `如：基础架构部`
- responsibilities placeholder: `如：负责XX模块架构设计与开发，主导了从0到1的项目搭建`
- achievements placeholder: `如：性能优化QPS从100提升到1000`

For `education`:
- school placeholder: `如：清华大学`
- major placeholder: `如：计算机科学与技术`
- degree placeholder: `如：本科`
- gpa placeholder: `如：3.8/4.0`
- courses placeholder: `如：数据结构, 操作系统, 计算机网络`
- honors placeholder: `如：校级优秀毕业生`

For `projects`:
- name placeholder: `如：电商平台重构`
- role placeholder: `如：前端负责人`
- url placeholder: `如：https://github.com/...`
- techStack placeholder: `如：React, TypeScript, Node.js`
- description placeholder: `如：重构核心交易链路，用户转化率提升15%`
- highlights placeholder: `如：从Vue2迁移到Vue3 + TS，零故障上线`

Since these are in the `_createListItem` fields array, we need to modify the label array or add a separate placeholders config. Actually, the simplest approach is to modify the `label` values in the `fields` array for `_createListItem`. But those are used for display labels too.

Better approach: Instead of modifying the structural arrays, I'll add a `placeholders` map and use it when generating the HTML:

After the `textareaFields` const (around line 946), add:

```javascript
const placeholderMap = {
  experiences: {
    company: '如：字节跳动',
    position: '如：前端开发工程师',
    department: '如：基础架构部',
    startDate: '如：2020-03',
    endDate: '如：2023-06',
    responsibilities: '如：负责XX模块架构设计与开发，主导了从0到1的项目搭建',
    achievements: '如：性能优化QPS从100提升到1000，团队效能提升30%'
  },
  education: {
    school: '如：清华大学',
    major: '如：计算机科学与技术',
    degree: '如：本科',
    gpa: '如：3.8/4.0',
    startDate: '如：2016-09',
    endDate: '如：2020-07',
    courses: '如：数据结构, 操作系统, 计算机网络',
    honors: '如：校级优秀毕业生、ACM银奖'
  },
  projects: {
    name: '如：电商平台重构',
    role: '如：前端负责人',
    url: '如：https://github.com/user/project',
    techStack: '如：React, TypeScript, Node.js',
    description: '如：重构核心交易链路，用户转化率提升15%',
    highlights: '如：从Vue2迁移到Vue3 + TS，零故障上线'
  }
};
```

Then in the field rendering (around line 974-975), use the placeholder map:

```javascript
const ph = (placeholderMap[key] && placeholderMap[key][field]) ? `placeholder="${Utils.escapeHTML(placeholderMap[key][field])}"` : '';
```

This modifies the existing input/textarea generation to add the placeholder attribute. Let me show the exact change:

In lines 972-975, change:
```javascript
if (isTextarea) {
  html += `<div class="form-group"><label>${label}</label><textarea data-field="${key}.${idx}.${field}" rows="2">${Utils.escapeHTML(val)}</textarea></div>`;
} else {
  html += `<div class="form-group"><label>${label}</label><input data-field="${key}.${idx}.${field}" value="${Utils.escapeHTML(val)}" data-date="${field.includes('Date')?'true':'false'}"></div>`;
}
```

To:
```javascript
const ph = (placeholderMap[key] && placeholderMap[key][field]) ? ` placeholder="${Utils.escapeHTML(placeholderMap[key][field])}"` : '';
if (isTextarea) {
  html += `<div class="form-group"><label>${label}</label><textarea data-field="${key}.${idx}.${field}" rows="2"${ph}>${Utils.escapeHTML(val)}</textarea></div>`;
} else {
  html += `<div class="form-group"><label>${label}</label><input data-field="${key}.${idx}.${field}" value="${Utils.escapeHTML(val)}" data-date="${field.includes('Date')?'true':'false'}"${ph}>`;
}
```

And for skills (line 999-1000):
```javascript
html += `<div class="form-group"><label>分组名称</label><input data-field="skills.${idx}.category" value="${Utils.escapeHTML(group.category||'')}" placeholder="如：编程语言">`;
html += `<div class="form-group"><label>技能（逗号分隔）</label><input data-field="skills.${idx}.items" value="${Utils.escapeHTML((group.items||[]).join(', '))}" placeholder="如：JavaScript, React, Node.js">`;
```

For custom sections (line 1014-1015):
```javascript
html += `<div class="form-group"><label>标题</label><input data-field="customSections.${idx}.title" value="${Utils.escapeHTML(sec.title||'')}" placeholder="如：证书与认证">`;
html += `<div class="form-group"><label>内容</label><textarea data-field="customSections.${idx}.content" placeholder="如：AWS Solutions Architect Professional">${Utils.escapeHTML(sec.content||'')}</textarea></div>`;
```

- [ ] **Step 5: Verify**

Open fresh (clear localStorage). Editor should show blue "✨ 首次使用？填入示例内容快速上手" banner. Click it — sample data fills in. Banner disappears. All placeholders show helpful text.

---

### Task 9: JS — AI Chat Panel

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — UI module

- [ ] **Step 1: Add chat state and `_openChat()`**

Add after the undo/redo methods area:

```javascript
// Chat state (session-only, not persisted)
_chatMessages: [],

_openChat() {
  const panel = document.getElementById('chat-panel');
  const isOpen = panel.style.display !== 'none';
  if (isOpen) {
    panel.style.display = 'none';
    return;
  }

  const config = Store.ui.llm;
  if (!config.apiKey) {
    alert('请先配置AI供应商（点击顶部⚙️设置）');
    return;
  }

  panel.style.display = 'flex';
  document.getElementById('chat-model-badge').textContent = `🟢 ${LLM_PROVIDERS[config.provider]?.name || config.provider} · ${config.model}`;

  // If no messages yet, show welcome
  if (this._chatMessages.length === 0) {
    const messagesEl = document.getElementById('chat-messages');
    messagesEl.innerHTML = `<div class="chat-msg assistant">
      <div class="chat-bubble">你好！我是你的AI简历助手。当前简历已加载，你可以：<br>
        · 📋 粘贴JD让我分析匹配度<br>
        · ✏️ 让我帮你优化工作经历<br>
        · 🔑 让我从JD中提取关键词<br>
        · 📝 让我帮你改写自我评价<br><br>直接输入你的问题吧！</div>
    </div>`;
  }

  // Focus input
  document.getElementById('chat-input').focus();
},

_updateAIChatButton() {
  const btn = document.getElementById('btn-ai-chat');
  if (!btn) return;
  const config = Store.ui.llm;
  if (config.apiKey && config.endpoint) {
    btn.classList.add('configured');
  } else {
    btn.classList.remove('configured');
  }
},
```

- [ ] **Step 2: Add `_sendMessage()` method**

```javascript
async _sendMessage() {
  const input = document.getElementById('chat-input');
  const text = input.value.trim();
  if (!text) return;

  const config = Store.ui.llm;
  if (!config.apiKey || !config.endpoint) {
    alert('请先配置AI供应商');
    return;
  }

  // Disable send button
  const sendBtn = document.getElementById('btn-chat-send');
  sendBtn.disabled = true;
  input.disabled = true;

  // Add user message
  this._chatMessages.push({ role: 'user', content: text });
  this._appendChatBubble('user', text);
  input.value = '';

  // Add loading bubble
  const loadingEl = this._appendChatBubble('assistant', '思考中...', true);

  try {
    // Build messages with system context
    const attachResume = document.getElementById('chat-attach-resume').checked;
    let messages = [];
    if (attachResume && Store.data) {
      messages.push({
        role: 'system',
        content: `你是一个专业的ATS简历优化助手。以下是用户的简历数据（JSON格式），请基于此数据回答用户的问题，给出具体、可操作的建议。\n\n简历数据：\n${JSON.stringify(Store.data, null, 2)}`
      });
    }
    messages = messages.concat(this._chatMessages);

    const reply = await this._callLLM(messages, 'chat');

    // Remove loading bubble
    loadingEl.remove();

    // Add assistant reply
    this._chatMessages.push({ role: 'assistant', content: reply });
    this._appendChatBubble('assistant', reply);
  } catch (err) {
    loadingEl.remove();
    this._appendChatBubble('assistant', '❌ 出错了：' + err.message);
  }

  sendBtn.disabled = false;
  input.disabled = false;
  input.focus();

  // Scroll to bottom
  const messagesEl = document.getElementById('chat-messages');
  messagesEl.scrollTop = messagesEl.scrollHeight;
},
```

- [ ] **Step 3: Add `_appendChatBubble()` helper**

```javascript
_appendChatBubble(role, text, isLoading = false) {
  const messagesEl = document.getElementById('chat-messages');
  const div = document.createElement('div');
  div.className = `chat-msg ${role}${isLoading ? ' loading' : ''}`;

  // Simple markdown: **bold**, *italic*, newlines
  let html = text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');

  div.innerHTML = `<div class="chat-bubble">${html}</div>`;
  messagesEl.appendChild(div);
  messagesEl.scrollTop = messagesEl.scrollHeight;
  return div;
},
```

- [ ] **Step 4: Add quick prompt handlers and enter-to-send**

Add event bindings for the chat panel in `bindEvents()`, after the keyboard shortcuts section:

```javascript
// AI Chat button
document.getElementById('btn-ai-chat').addEventListener('click', () => this._openChat());

// Chat close
document.getElementById('btn-chat-close').addEventListener('click', () => {
  document.getElementById('chat-panel').style.display = 'none';
});

// Chat send
document.getElementById('btn-chat-send').addEventListener('click', () => this._sendMessage());

// Chat input — Enter to send, Shift+Enter for newline
document.getElementById('chat-input').addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    this._sendMessage();
  }
});

// Quick prompts
document.querySelectorAll('#chat-panel .chat-quick-prompts button').forEach(btn => {
  btn.addEventListener('click', () => {
    const prompt = btn.dataset.prompt;
    const input = document.getElementById('chat-input');
    switch (prompt) {
      case 'match':
        input.value = '请分析我的简历与以下岗位的匹配度：\n\n[请在此粘贴职位描述(JD)]';
        break;
      case 'improve':
        input.value = '请帮我优化工作经历的描述，使用更有影响力的动词（如"主导""推动""实现"），并量化成果（如百分比、金额、用户数等）';
        break;
      case 'keywords':
        input.value = '请从以下JD中提取10-15个核心关键词和技能要求：\n\n[请在此粘贴职位描述(JD)]';
        break;
      case 'summary':
        input.value = '请帮我改写自我评价，突出我的核心竞争力和与目标岗位的匹配点';
        break;
    }
    input.focus();
  });
});

// Update AI button state on load
this._updateAIChatButton();
```

- [ ] **Step 5: Verify**

Click 💬 AI助手 button → chat panel opens below preview. Type a message, press Enter → loading animation → AI response appears. Quick prompt buttons auto-fill the input. Close button hides panel.

---

### Task 10: JS — Final integration and verification

**Files:**
- Modify: `D:\简历工具\resume-builder.js` — INIT section

- [ ] **Step 1: Update INIT log message**

At line 2876, change the shortcuts log:

```javascript
console.log('   Shortcuts: ? = Help, Ctrl+Z/Y = Undo/Redo, Ctrl+P = Print, Ctrl+S = Export');
```

- [ ] **Step 2: Full smoke test**

Open `resume-builder.html` in browser. Verify:
1. ⚙️ Settings → click different providers → endpoint+model auto-fill → save
2. 💬 AI chat → type message → get reply
3. Edit field → wait 3s → ↩ Undo → preview pulses yellow → content reverts
4. ↪ Redo → content restores
5. Ctrl+Z outside input → undo; Ctrl+Y → redo
6. Ctrl+P → print dialog
7. Ctrl+S → JSON export
8. ? key → shortcut help modal
9. Empty resume → blue quick-fill banner → click → sample data fills
10. Smart placeholders visible on all fields

- [ ] **Step 3: Commit**

```bash
git add resume-builder.html resume-builder.css resume-builder.js docs/superpowers/plans/2026-06-01-resume-builder-v4-plan.md
git commit -m "feat(v4): LLM provider presets, AI chat, undo/redo, keyboard shortcuts, quick-fill"
```
