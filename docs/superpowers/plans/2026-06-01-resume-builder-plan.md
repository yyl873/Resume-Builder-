# Resume Builder Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single HTML file resume builder with 5 templates, left-right split editing, multi-format export, drag-to-reorder, smart import, and full localStorage persistence.

**Architecture:** Single HTML file organized by comment-section modules. Uni-directional data flow: user input → state update → debounced re-render → autosave. Templates are pure functions receiving data + style objects, returning HTML strings. CSS driven by custom properties for theming, template switching via `<style disabled>`, and print via `@media print`.

**Tech Stack:** HTML5, CSS3, ES6+ JavaScript. Zero build tools. Optional CDN libs (html2canvas, SortableJS, Tesseract.js) with 5s-load-timeout fallback.

---

## File Structure

This project produces ONE file with logical sections:

```
D:\简历工具\resume-builder.html
  ├── <head>       — meta, CDN preconnects, ALL <style> blocks, ALL <template> blocks
  ├── <body>       — top bar, left panel (forms), right panel (preview), modals
  └── <script>     — IIFE wrapping [CONFIG] [STORE] [UTILS] [TEMPLATES] [UI] [INIT]
```

The file is built incrementally across 12 tasks. Each task adds specific sections to the same file.

---

### Task 1: HTML Skeleton & CSS Framework

**Files:**
- Create: `D:\简历工具\resume-builder.html`

- [ ] **Step 1: Write the document skeleton**

Create `D:\简历工具\resume-builder.html` with doctype, head, body, and script scaffold:

```html
<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Resume Builder — 简历制作工具</title>
<style>
/* ===== CSS Custom Properties ===== */
:root, [data-theme="light"] {
  --app-bg: #f5f6fa;
  --app-surface: #ffffff;
  --app-text: #2c3e50;
  --app-text-secondary: #6c757d;
  --app-border: #dee2e6;
  --app-accent: #2563eb;
  --app-accent-hover: #1d4ed8;
  --app-danger: #dc3545;
  --app-warning: #f59e0b;
  --app-success: #10b981;
  --topbar-bg: #ffffff;
  --topbar-border: #e5e7eb;
  --panel-bg: #ffffff;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.07);
  --radius: 8px;
  --radius-sm: 4px;
  --transition: 150ms ease;
}

[data-theme="dark"] {
  --app-bg: #0f172a;
  --app-surface: #1e293b;
  --app-text: #e2e8f0;
  --app-text-secondary: #94a3b8;
  --app-border: #334155;
  --app-accent: #3b82f6;
  --app-accent-hover: #60a5fa;
  --app-danger: #ef4444;
  --app-warning: #fbbf24;
  --app-success: #34d399;
  --topbar-bg: #1e293b;
  --topbar-border: #334155;
  --panel-bg: #1e293b;
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.2);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.3);
}

/* ===== Reset & Base ===== */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html,body{height:100%;overflow:hidden}
body{
  font-family:system-ui,-apple-system,'Segoe UI',sans-serif;
  background:var(--app-bg);color:var(--app-text);
  font-size:14px;line-height:1.5;
  display:flex;flex-direction:column;
}

/* ===== Top Bar ===== */
#topbar{
  height:48px;min-height:48px;
  display:flex;align-items:center;gap:10px;
  padding:0 16px;
  background:var(--topbar-bg);
  border-bottom:1px solid var(--topbar-border);
  z-index:10;
}
#topbar .logo{font-weight:700;font-size:16px;white-space:nowrap}
#topbar select,#topbar button{
  padding:6px 12px;border-radius:var(--radius-sm);
  border:1px solid var(--app-border);background:var(--app-surface);
  color:var(--app-text);font-size:13px;cursor:pointer;
}
#topbar button:hover{background:var(--app-accent);color:#fff;border-color:var(--app-accent)}
#topbar .spacer{flex:1}
#topbar .theme-btn{width:32px;height:32px;border-radius:50%;padding:0;font-size:16px;line-height:32px;text-align:center}

/* ===== Main Layout ===== */
#main{
  flex:1;display:flex;overflow:hidden;min-height:0;
}

/* ===== Left Panel (Editor) ===== */
#editor-panel{
  width:42%;min-width:360px;max-width:520px;
  background:var(--panel-bg);border-right:1px solid var(--app-border);
  display:flex;flex-direction:column;overflow:hidden;
}
#editor-panel .panel-header{
  padding:10px 14px;font-weight:600;font-size:13px;
  border-bottom:1px solid var(--app-border);
  display:flex;align-items:center;gap:8px;
}
#editor-scroll{
  flex:1;overflow-y:auto;padding:10px 12px;
}

/* ===== Collapsible Section ===== */
.collapsible{
  background:var(--app-surface);border:1px solid var(--app-border);
  border-radius:var(--radius);margin-bottom:8px;overflow:hidden;
}
.collapsible .sec-header{
  padding:10px 12px;font-weight:600;font-size:13px;
  cursor:pointer;display:flex;justify-content:space-between;align-items:center;
  user-select:none;border-bottom:1px solid transparent;
}
.collapsible.open .sec-header{border-bottom-color:var(--app-border)}
.collapsible .sec-header .arrow{transition:transform var(--transition);font-size:10px}
.collapsible.open .sec-header .arrow{transform:rotate(180deg)}
.collapsible .sec-body{padding:10px 12px;display:none}
.collapsible.open .sec-body{display:block}

/* ===== Form Fields ===== */
.form-group{margin-bottom:10px}
.form-group label{display:block;font-size:12px;color:var(--app-text-secondary);margin-bottom:3px}
.form-group input,.form-group textarea,.form-group select{
  width:100%;padding:7px 10px;font-size:13px;
  border:1px solid var(--app-border);border-radius:var(--radius-sm);
  background:var(--app-bg);color:var(--app-text);
  font-family:inherit;resize:vertical;
}
.form-group input:focus,.form-group textarea:focus{outline:2px solid var(--app-accent);outline-offset:-1px}
.form-group textarea{min-height:60px}
.form-group .field-error{border-color:var(--app-danger) !important}
.form-row{display:flex;gap:8px}
.form-row .form-group{flex:1}

.list-item{
  border:1px solid var(--app-border);border-radius:var(--radius-sm);
  padding:10px;margin-bottom:8px;position:relative;
  background:var(--app-bg);
}
.list-item .drag-handle{
  position:absolute;top:4px;right:8px;cursor:grab;color:var(--app-text-secondary);
  font-size:14px;user-select:none;
}
.list-item .remove-btn{
  position:absolute;top:4px;right:28px;
  background:none;border:none;color:var(--app-danger);
  cursor:pointer;font-size:16px;line-height:1;
}

.btn{
  padding:6px 14px;border-radius:var(--radius-sm);
  border:1px solid var(--app-border);background:var(--app-surface);
  color:var(--app-text);font-size:12px;cursor:pointer;
}
.btn:hover{opacity:0.85}
.btn-primary{background:var(--app-accent);color:#fff;border-color:var(--app-accent)}
.btn-danger{background:var(--app-danger);color:#fff;border-color:var(--app-danger)}
.btn-sm{padding:4px 10px;font-size:11px}

/* ===== Resize Handle ===== */
#resize-handle{
  width:4px;cursor:col-resize;background:transparent;
  transition:background var(--transition);flex-shrink:0;
}
#resize-handle:hover,#resize-handle.active{background:var(--app-accent)}

/* ===== Right Panel (Preview) ===== */
#preview-panel{
  flex:1;display:flex;flex-direction:column;
  background:#e2e8f0;overflow:auto;align-items:center;
  padding:24px;
}
[data-theme="dark"] #preview-panel{background:#0f172a}

#preview-toolbar{
  display:flex;gap:8px;padding:10px 0;flex-wrap:wrap;
  align-items:center;justify-content:center;
}

/* ===== A4 Page Container ===== */
#preview-container{
  background:#fff;box-shadow:0 2px 12px rgba(0,0,0,0.15);
  width:210mm;min-height:297mm;padding:15mm 20mm;
  overflow:hidden;position:relative;
  font-size:14px;line-height:1.5;color:#333;
  transform-origin:top center;
}
#preview-container.overflow{border:2px dashed var(--app-danger)}
#preview-container *{box-sizing:border-box}

/* ===== Bottom Bar ===== */
#bottombar{
  height:28px;min-height:28px;display:flex;align-items:center;
  justify-content:space-between;padding:0 14px;
  background:var(--topbar-bg);border-top:1px solid var(--topbar-border);
  font-size:11px;color:var(--app-text-secondary);
}

/* ===== Modal Overlay ===== */
.modal-overlay{
  display:none;position:fixed;inset:0;
  background:rgba(0,0,0,0.4);z-index:100;
  align-items:center;justify-content:center;
}
.modal-overlay.active{display:flex}
.modal{
  background:var(--app-surface);border-radius:var(--radius);
  padding:20px 24px;max-width:600px;width:90%;max-height:80vh;overflow-y:auto;
  box-shadow:0 8px 30px rgba(0,0,0,0.2);
}
.modal h3{margin-bottom:12px}
.modal .btn-row{display:flex;gap:8px;justify-content:flex-end;margin-top:16px}

/* ===== Responsive ===== */
@media(max-width:768px){
  #main{flex-direction:column}
  #editor-panel{width:100%;max-width:none;min-width:0;max-height:50vh}
  #preview-panel{flex:1;padding:12px}
  #resize-handle{display:none}
  #preview-container{width:100%;min-height:auto}
}
</style>
</head>
<body>
<!-- Top Bar -->
<header id="topbar">
  <span class="logo">📄 Resume Builder</span>
  <select id="resume-selector" title="切换简历"></select>
  <button id="btn-new-resume" title="新建简历">+ 新建</button>
  <button id="btn-import" title="智能导入">📥 导入</button>
  <div class="spacer"></div>
  <select id="template-selector" title="模板切换"></select>
  <button id="btn-ats" title="ATS友好模式">🤖 ATS</button>
  <button id="btn-theme" class="theme-btn" title="切换深色模式">🌙</button>
</header>

<!-- Main Content -->
<div id="main">
  <!-- Editor Panel -->
  <div id="editor-panel">
    <div class="panel-header">✏️ 简历编辑</div>
    <div id="editor-scroll">
      <!-- Dynamic form sections inserted here by JS -->
    </div>
  </div>

  <!-- Resize Handle -->
  <div id="resize-handle"></div>

  <!-- Preview Panel -->
  <div id="preview-panel">
    <div id="preview-toolbar">
      <button class="btn btn-primary" id="btn-compress">📐 压缩到一页</button>
      <button class="btn" id="btn-restore">↩ 还原排版</button>
      <button class="btn" id="btn-style-panel">🎨 样式设置</button>
      <button class="btn" id="btn-print">🖨 打印PDF</button>
      <button class="btn" id="btn-image">📷 导出PNG</button>
      <button class="btn" id="btn-json-export">📥 导出JSON</button>
    </div>
    <div id="preview-wrapper" style="overflow:auto;flex:1;width:100%;display:flex;justify-content:center;align-items:flex-start">
      <div id="preview-container"></div>
    </div>
  </div>
</div>

<!-- Bottom Bar -->
<footer id="bottombar">
  <span id="status-save">💾 已保存</span>
  <span id="status-stats">字数: 0 | 阅读: ~0分钟</span>
</footer>

<!-- Modals (hidden by default) -->
<div class="modal-overlay" id="modal-overlay">
  <div class="modal" id="modal-content"></div>
</div>

<script>
'use strict';
(function(){
// ============================================================
//  ALL JavaScript code will be added in subsequent tasks
// ============================================================
})();
</script>
</body>
</html>
```

- [ ] **Step 2: Open in browser to verify skeleton renders**

Open `D:\简历工具\resume-builder.html` in browser. Verify:
- Top bar visible with logo, selectors, buttons
- Left panel with "简历编辑" header
- Right panel with gray background and preview toolbar
- Bottom bar showing save status and stats
- Light theme by default

- [ ] **Step 3: Verify dark mode toggle**

Open browser devtools console and run: `document.documentElement.setAttribute('data-theme','dark')`. Verify colors switch to dark palette. Switch back: `document.documentElement.setAttribute('data-theme','light')`.

---

### Task 2: CONFIG & STORE — Data Layer

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add code inside the IIFE `<script>` block

- [ ] **Step 1: Add CONFIG constants**

Replace the comment inside the IIFE with:

```javascript
// ============================================================
// [1] CONFIG — All tunable constants
// ============================================================
const CONFIG = {
  LS_KEY: 'resume-builder-data',
  LS_SNAPSHOT_PREFIX: 'resume-builder-snapshot-',
  MAX_SNAPSHOTS: 5,
  SNAPSHOT_INTERVAL_MS: 300000, // 5 minutes
  AUTOSAVE_INTERVAL_MS: 3000,
  DEBOUNCE_MS: 30,
  CDN_TIMEOUT_MS: 5000,
  PHOTO_MAX_SIZE: 500 * 1024,
  PHOTO_MAX_DIM: 150,
  COMPRESS_STEPS: {
    lineHeight: [1.5, 1.3, 1.15, 1.0],
    paddingTop: [40, 30, 25, 20, 15],
    fontSize: [14, 13, 12, 11, 10, 9]
  },
  MIN_FONT_SIZE: 9,
  PAGE_SIZES: { A4: { w: 210, h: 297, unit: 'mm' } },
  DEFAULT_STYLE: {
    fontSize: 14, lineHeight: 1.5,
    paddingTop: 40, paddingBottom: 40,
    paddingLeft: 40, paddingRight: 40,
    primaryColor: '#2c3e50', fontFamily: 'system-ui',
    pageSize: 'A4'
  },
  SVG_ICONS: {
    phone: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
    mail: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>',
    location: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="10" r="3"/><path d="M12 21.7C17.3 17 20 13 20 10a8 8 0 1 0-16 0c0 3 2.7 7 8 11.7z"/></svg>',
    link: '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>'
  }
};
```

- [ ] **Step 2: Add STORE — state management**

Append after CONFIG:

```javascript
// ============================================================
// [2] STORE — Master state object
// ============================================================
const Store = {
  version: 1,
  activeId: null,
  resumes: [],
  ui: {
    theme: 'light',
    collapsed: { personal: false, experiences: false, education: true, projects: true, skills: true, custom: true }
  },

  // Get active resume
  get active() {
    return this.resumes.find(r => r.id === this.activeId) || null;
  },

  // Get active resume data (for templates)
  get data() {
    const a = this.active;
    return a ? a.data : null;
  },

  // Get active resume style
  get style() {
    const a = this.active;
    return a ? a.style : { ...CONFIG.DEFAULT_STYLE };
  },

  // Dirty tracking for autosave
  _dirty: false,
  _lastSaved: '',

  markDirty() {
    this._dirty = true;
    if (this.active) this.active.updatedAt = Date.now();
  },

  // Load from localStorage
  load() {
    try {
      const raw = localStorage.getItem(CONFIG.LS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        this.version = parsed.version || 1;
        this.activeId = parsed.activeId || null;
        this.resumes = parsed.resumes || [];
        this.ui = parsed.ui || this.ui;
        if (!this.resumes.length) this._createSampleResume();
      } else {
        this._createSampleResume();
      }
      this._lastSaved = this._serialize();
      this._applyTheme();
    } catch (e) {
      console.warn('Failed to load data, starting fresh', e);
      this._createSampleResume();
    }
  },

  // Save to localStorage (only if dirty)
  save() {
    if (!this._dirty) return;
    const current = this._serialize();
    if (current === this._lastSaved) return;
    try {
      localStorage.setItem(CONFIG.LS_KEY, current);
      this._lastSaved = current;
      this._dirty = false;
      document.getElementById('status-save').textContent = '💾 已保存 ' + new Date().toLocaleTimeString();
    } catch (e) {
      if (e.name === 'QuotaExceededError') {
        alert('存储空间已满！请导出 JSON 备份后清理旧简历。');
      }
    }
  },

  _serialize() {
    return JSON.stringify({ version: this.version, activeId: this.activeId, resumes: this.resumes, ui: this.ui });
  },

  _applyTheme() {
    document.documentElement.setAttribute('data-theme', this.ui.theme);
    document.getElementById('btn-theme').textContent = this.ui.theme === 'dark' ? '☀️' : '🌙';
  },

  toggleTheme() {
    this.ui.theme = this.ui.theme === 'dark' ? 'light' : 'dark';
    this._applyTheme();
    this._dirty = true;
  },

  _createSampleResume() {
    const id = Utils.uuid();
    this.resumes = [{
      id, name: '我的简历',
      template: 'classic', atsMode: false,
      createdAt: Date.now(), updatedAt: Date.now(),
      originalStyle: { ...CONFIG.DEFAULT_STYLE },
      style: { ...CONFIG.DEFAULT_STYLE },
      data: {
        personal: { name: '张三', email: 'zhangsan@example.com', phone: '13800000000', location: '北京', website: '', summary: '资深前端工程师，5年React开发经验。', photo: '', signature: '' },
        experiences: [{ id: Utils.uuid(), company: 'ABC科技', position: '前端工程师', startDate: '2020-03', endDate: '2023-06', description: '负责核心产品前端架构设计与开发' }],
        education: [{ id: Utils.uuid(), school: '清华大学', major: '计算机科学', degree: '本科', startDate: '2016-09', endDate: '2020-07' }],
        projects: [{ id: Utils.uuid(), name: '电商平台重构', role: '前端负责人', url: 'https://example.com', description: 'Vue3 + TS重写核心模块' }],
        skills: [{ category: '编程语言', items: ['JavaScript', 'TypeScript', 'Python'] }, { category: '框架', items: ['React', 'Vue3', 'Node.js'] }],
        customSections: [{ id: Utils.uuid(), title: '证书', content: 'AWS Certified Developer' }]
      }
    }];
    this.activeId = id;
  }
};
```

- [ ] **Step 3: Verify in browser console**

Open `D:\简历工具\resume-builder.html`, open console and run:
```javascript
Store.load();
console.log('Active resume:', Store.active?.name);
console.log('Data:', Store.data);
```
Expected: shows sample resume data with "张三".

---

### Task 3: UTILS — Helper Functions

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — append inside IIFE after STORE

- [ ] **Step 1: Add UTILS object**

Append after STORE:

```javascript
// ============================================================
// [3] UTILS — Pure helper functions
// ============================================================
const Utils = {
  uuid() {
    return 'xxxx-xxxx-xxxx'.replace(/x/g, () => (Math.random() * 16 | 0).toString(16));
  },

  deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  },

  debounce(fn, ms) {
    let timer;
    return (...args) => { clearTimeout(timer); timer = setTimeout(() => fn(...args), ms); };
  },

  escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  },

  dateValidate(start, end) {
    if (!start || !end) return true;
    return start <= end;
  },

  countWords(text) {
    if (!text) return 0;
    text = text.replace(/<[^>]*>/g, ' ');
    const chinese = (text.match(/[一-鿿]/g) || []).length;
    const english = (text.match(/[a-zA-Z]+/g) || []).length;
    return chinese + english;
  },

  estimateReadTime(words) {
    return Math.max(1, Math.ceil(words / 250));
  },

  validateEmail(email) {
    if (!email) return { ok: true, level: 'none' };
    return /@/.test(email) ? { ok: true, level: 'none' } : { ok: false, level: 'warning', msg: '邮箱格式可能不正确' };
  },

  validatePhone(phone) {
    if (!phone) return { ok: true, level: 'none' };
    const digits = phone.replace(/\D/g, '');
    return digits.length >= 8 ? { ok: true, level: 'none' } : { ok: false, level: 'warning', msg: '电话号码可能不完整' };
  },

  validateName(name) {
    if (!name || !name.trim()) return { ok: false, level: 'error', msg: '姓名不能为空' };
    return { ok: true, level: 'none' };
  },

  validateJSONImport(obj) {
    const errors = [];
    if (!obj || typeof obj !== 'object') errors.push('格式错误：不是有效的JSON对象');
    if (!obj.data) errors.push('缺少 data 字段');
    if (!obj.template) errors.push('缺少 template 字段');
    return { valid: errors.length === 0, errors };
  },

  loadScript(url) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.onload = resolve;
      script.onerror = () => reject(new Error('CDN load failed: ' + url));
      document.head.appendChild(script);
      setTimeout(() => reject(new Error('CDN timeout: ' + url)), CONFIG.CDN_TIMEOUT_MS);
    });
  },

  triggerDownload(content, filename, type = 'application/json') {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  },

  // Scale photo and convert to base64
  processPhoto(file) {
    return new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) return reject(new Error('请选择图片文件'));
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = CONFIG.PHOTO_MAX_DIM;
          let w = img.width, h = img.height;
          if (w > h) { if (w > maxDim) { h *= maxDim / w; w = maxDim; } }
          else { if (h > maxDim) { w *= maxDim / h; h = maxDim; } }
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          if (base64.length > CONFIG.PHOTO_MAX_SIZE) return reject(new Error('照片过大，请使用更小的图片'));
          resolve(base64);
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }
};
```

- [ ] **Step 2: Verify utilities in console**

Open `D:\简历工具\resume-builder.html`, in console:
```javascript
console.log('UUID:', Utils.uuid());
console.log('Word count:', Utils.countWords('Hello 你好 world'));
console.log('Date valid:', Utils.dateValidate('2020-01', '2019-12'));
```
Expected: UUID shows random string, word count = 3, date valid = false.

---

### Task 4: TEMPLATES Part 1 — Classic & Minimal

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add template functions after UTILS, add template CSS blocks in `<head>` after main `<style>`

- [ ] **Step 1: Add template helper functions to script**

Append after UTILS:

```javascript
// ============================================================
// [4] TEMPLATES — Template rendering functions
// ============================================================

// --- Template Helpers ---
function h_escape(str) { return Utils.escapeHTML(str); }

function h_icon(key, color) {
  const svg = CONFIG.SVG_ICONS[key];
  if (!svg) return '';
  return svg.replace('currentColor', color || '#555');
}

function h_sectionHeading(title, color) {
  return `<div style="border-bottom:2px solid ${color || '#2c3e50'};padding-bottom:4px;margin-bottom:8px">
    <strong style="font-size:1.1em;color:${color || '#2c3e50'}">${h_escape(title)}</strong>
  </div>`;
}

function h_itemDates(start, end) {
  const s = start ? h_escape(start) : '';
  const e = end ? h_escape(end) : '至今';
  if (!s) return e;
  return `${s} — ${e}`;
}

function h_skillsInline(skills) {
  if (!skills || !skills.length) return '';
  const all = [];
  skills.forEach(g => { if (g.items && g.items.length) all.push(...g.items); });
  return all.map(s => h_escape(s)).join('、');
}

function h_skillsGrouped(skills) {
  if (!skills || !skills.length) return '';
  return skills.map(g => {
    const items = (g.items || []).map(s => `<span style="display:inline-block;background:#e8edf2;padding:2px 8px;border-radius:3px;margin:2px;font-size:0.85em">${h_escape(s)}</span>`).join('');
    return `<div style="margin-bottom:6px"><strong style="font-size:0.9em">${h_escape(g.category)}：</strong>${items}</div>`;
  }).join('');
}

// --- Template: Classic (经典上下) ---
function renderClassic(data, style) {
  const p = data.personal || {};
  const c = style.primaryColor || '#2c3e50';
  let html = '';

  // Header
  html += `<div style="text-align:center;margin-bottom:18px">`;
  if (p.photo) html += `<img src="${p.photo}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin-bottom:6px" alt="">`;
  html += `<h1 style="font-size:1.8em;margin:0;color:${c};letter-spacing:1px">${h_escape(p.name) || '您的姓名'}</h1>`;
  const contact = [];
  if (p.email) contact.push(`${h_icon('mail', c)} ${h_escape(p.email)}`);
  if (p.phone) contact.push(`${h_icon('phone', c)} ${h_escape(p.phone)}`);
  if (p.location) contact.push(`${h_icon('location', c)} ${h_escape(p.location)}`);
  if (p.website) contact.push(`${h_icon('link', c)} ${h_escape(p.website)}`);
  html += `<p style="font-size:0.85em;color:#666;margin:4px 0">${contact.join(' &nbsp;|&nbsp; ')}</p>`;
  html += `</div>`;

  if (p.summary) {
    html += h_sectionHeading('个人简介', c);
    html += `<p style="margin-bottom:12px;font-size:0.9em">${h_escape(p.summary)}</p>`;
  }

  // Experiences
  if (data.experiences && data.experiences.length) {
    html += h_sectionHeading('工作经历', c);
    data.experiences.forEach(exp => {
      html += `<div style="margin-bottom:10px">`;
      html += `<div style="display:flex;justify-content:space-between"><strong>${h_escape(exp.company)}</strong><span style="font-size:0.85em;color:#888">${h_itemDates(exp.startDate, exp.endDate)}</span></div>`;
      html += `<em style="font-size:0.85em;color:#555">${h_escape(exp.position)}</em>`;
      if (exp.description) html += `<p style="font-size:0.85em;margin:3px 0">${h_escape(exp.description)}</p>`;
      html += `</div>`;
    });
  }

  // Education
  if (data.education && data.education.length) {
    html += h_sectionHeading('教育经历', c);
    data.education.forEach(edu => {
      html += `<div style="margin-bottom:8px">`;
      html += `<strong>${h_escape(edu.school)}</strong> · ${h_escape(edu.major)} · ${h_escape(edu.degree)}`;
      html += `<span style="float:right;font-size:0.85em;color:#888">${h_itemDates(edu.startDate, edu.endDate)}</span>`;
      html += `</div>`;
    });
  }

  // Projects
  if (data.projects && data.projects.length) {
    html += h_sectionHeading('项目经历', c);
    data.projects.forEach(proj => {
      html += `<div style="margin-bottom:8px">`;
      html += `<strong>${h_escape(proj.name)}</strong> · ${h_escape(proj.role)}`;
      if (proj.url) html += ` · <span style="font-size:0.8em;color:#888">${h_escape(proj.url)}</span>`;
      if (proj.description) html += `<p style="font-size:0.85em;margin:3px 0">${h_escape(proj.description)}</p>`;
      html += `</div>`;
    });
  }

  // Skills
  if (data.skills && data.skills.length) {
    html += h_sectionHeading('技能', c);
    html += `<div>${h_skillsGrouped(data.skills)}</div>`;
  }

  // Custom Sections
  if (data.customSections && data.customSections.length) {
    data.customSections.forEach(sec => {
      html += h_sectionHeading(sec.title, c);
      html += `<p style="font-size:0.9em;margin-bottom:12px">${h_escape(sec.content)}</p>`;
    });
  }

  return html;
}

// --- Template: Minimal (极简风) ---
function renderMinimal(data, style) {
  const p = data.personal || {};
  const c = '#000';
  let html = '';

  html += `<h1 style="font-size:1.6em;margin-bottom:2px;letter-spacing:2px;text-transform:uppercase">${h_escape(p.name) || 'YOUR NAME'}</h1>`;
  const contact = [];
  if (p.email) contact.push(h_escape(p.email));
  if (p.phone) contact.push(h_escape(p.phone));
  if (p.location) contact.push(h_escape(p.location));
  if (p.website) contact.push(h_escape(p.website));
  html += `<p style="font-size:0.8em;color:#555;margin-bottom:14px">${contact.join(' | ')}</p>`;

  if (p.summary) {
    html += `<p style="font-size:0.85em;margin-bottom:14px">${h_escape(p.summary)}</p>`;
  }

  function minimalSection(title, items, renderItem) {
    if (!items || !items.length) return '';
    let s = `<div style="margin-bottom:14px">`;
    s += `<h2 style="font-size:0.95em;font-weight:700;text-transform:uppercase;letter-spacing:1px;border-bottom:1px solid #000;padding-bottom:2px;margin-bottom:6px">${title}</h2>`;
    items.forEach(item => { s += renderItem(item); });
    s += `</div>`;
    return s;
  }

  html += minimalSection('Experience', data.experiences, exp =>
    `<div style="margin-bottom:6px"><strong>${h_escape(exp.company)}</strong> — ${h_escape(exp.position)} <span style="font-size:0.8em;color:#777">(${h_itemDates(exp.startDate, exp.endDate)})</span>` +
    (exp.description ? `<p style="font-size:0.8em;margin:2px 0">${h_escape(exp.description)}</p>` : '') + `</div>`
  );

  html += minimalSection('Education', data.education, edu =>
    `<div style="margin-bottom:4px"><strong>${h_escape(edu.school)}</strong> — ${h_escape(edu.degree)} in ${h_escape(edu.major)} <span style="font-size:0.8em;color:#777">(${h_itemDates(edu.startDate, edu.endDate)})</span></div>`
  );

  html += minimalSection('Projects', data.projects, proj =>
    `<div style="margin-bottom:4px"><strong>${h_escape(proj.name)}</strong> — ${h_escape(proj.role)}` +
    (proj.description ? `<p style="font-size:0.8em;margin:2px 0">${h_escape(proj.description)}</p>` : '') + `</div>`
  );

  if (data.skills && data.skills.length) {
    html += minimalSection('Skills', [1], () => `<p style="font-size:0.85em">${h_skillsInline(data.skills)}</p>`);
  }

  if (data.customSections && data.customSections.length) {
    data.customSections.forEach(sec => {
      html += minimalSection(sec.title, [1], () => `<p style="font-size:0.85em">${h_escape(sec.content)}</p>`);
    });
  }

  return html;
}
```

- [ ] **Step 2: Add template CSS styles in head**

After the main `<style>` block, add:

```html
<!-- Template: Classic -->
<style id="tmpl-classic" disabled>
#preview-container{font-family:Georgia,'Times New Roman',serif}
</style>

<!-- Template: Minimal -->
<style id="tmpl-minimal" disabled>
#preview-container{font-family:system-ui,-apple-system,sans-serif;line-height:1.4}
h1,h2,h3{font-weight:600}
</style>
```

- [ ] **Step 3: Add TEMPLATE_REGISTRY**

Append after renderMinimal function:

```javascript
const TEMPLATE_REGISTRY = {
  classic: { name: '经典上下', render: renderClassic, atsCompatible: false },
  minimal: { name: '极简风', render: renderMinimal, atsCompatible: true }
};
```

- [ ] **Step 4: Verify templates in console**

Open `D:\简历工具\resume-builder.html`, in console:
```javascript
Store.load();
const data = Store.data;
const style = Store.style;
document.getElementById('preview-container').innerHTML = renderClassic(data, style);
```
Expected: Preview shows "张三" centered at top with contact info and sample experience/education.

Then try:
```javascript
document.getElementById('preview-container').innerHTML = renderMinimal(data, style);
```
Expected: Clean, minimal layout with uppercase name.

---

### Task 5: TEMPLATES Part 2 — Sidebar, Timeline, Creative

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add 3 more render functions + CSS blocks + registry entries

- [ ] **Step 1: Add renderSidebar function**

Append after renderMinimal:

```javascript
// --- Template: Sidebar (左右分栏) ---
function renderSidebar(data, style) {
  const p = data.personal || {};
  const c = style.primaryColor || '#2563eb';
  let html = `<div style="display:flex;gap:24px;min-height:100%"><div style="width:35%;background:${c};color:#fff;padding:16px;border-radius:4px">`;

  // Sidebar
  if (p.photo) html += `<div style="text-align:center;margin-bottom:12px"><img src="${p.photo}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid #fff" alt=""></div>`;
  html += `<h2 style="font-size:1.3em;margin-bottom:14px;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:6px">${h_escape(p.name) || '姓名'}</h2>`;

  html += `<div style="font-size:0.8em;margin-bottom:14px">`;
  if (p.email) html += `<div style="margin-bottom:4px">${h_icon('mail','#fff')} ${h_escape(p.email)}</div>`;
  if (p.phone) html += `<div style="margin-bottom:4px">${h_icon('phone','#fff')} ${h_escape(p.phone)}</div>`;
  if (p.location) html += `<div style="margin-bottom:4px">${h_icon('location','#fff')} ${h_escape(p.location)}</div>`;
  if (p.website) html += `<div style="margin-bottom:4px">${h_icon('link','#fff')} ${h_escape(p.website)}</div>`;
  html += `</div>`;

  if (data.skills && data.skills.length) {
    html += `<h3 style="font-size:0.9em;border-bottom:1px solid rgba(255,255,255,0.3);padding-bottom:4px;margin-bottom:8px">技能</h3>`;
    data.skills.forEach(g => {
      html += `<div style="margin-bottom:8px;font-size:0.8em"><strong>${h_escape(g.category)}</strong><br>${(g.items||[]).map(s=>h_escape(s)).join(', ')}</div>`;
    });
  }

  html += `</div><div style="flex:1;padding:8px 0">`;

  // Main content
  if (p.summary) html += `<p style="font-size:0.85em;margin-bottom:14px;color:#555">${h_escape(p.summary)}</p>`;

  function sidebarSection(title, items, renderItem) {
    if (!items || !items.length) return '';
    let s = `<div style="margin-bottom:12px"><h3 style="font-size:1em;color:${c};border-bottom:2px solid ${c};padding-bottom:3px;margin-bottom:6px">${title}</h3>`;
    items.forEach(item => { s += renderItem(item); });
    s += `</div>`;
    return s;
  }

  html += sidebarSection('工作经历', data.experiences, exp =>
    `<div style="margin-bottom:6px"><div style="display:flex;justify-content:space-between"><strong>${h_escape(exp.company)}</strong><span style="font-size:0.75em;color:#888">${h_itemDates(exp.startDate,exp.endDate)}</span></div><em style="font-size:0.8em;color:#666">${h_escape(exp.position)}</em>${exp.description?`<p style="font-size:0.8em;margin:2px 0">${h_escape(exp.description)}</p>`:''}</div>`
  );

  html += sidebarSection('教育经历', data.education, edu =>
    `<div style="margin-bottom:4px"><strong>${h_escape(edu.school)}</strong> · ${h_escape(edu.major)} · ${h_escape(edu.degree)} <span style="font-size:0.75em;color:#888">${h_itemDates(edu.startDate,edu.endDate)}</span></div>`
  );

  html += sidebarSection('项目经历', data.projects, proj =>
    `<div style="margin-bottom:4px"><strong>${h_escape(proj.name)}</strong> · ${h_escape(proj.role)}${proj.description?`<p style="font-size:0.8em;margin:2px 0">${h_escape(proj.description)}</p>`:''}</div>`
  );

  if (data.customSections && data.customSections.length) {
    data.customSections.forEach(sec => {
      html += sidebarSection(sec.title, [1], () => `<p style="font-size:0.85em">${h_escape(sec.content)}</p>`);
    });
  }

  html += `</div></div>`;
  return html;
}
```

- [ ] **Step 2: Add renderTimeline function**

Append after renderSidebar:

```javascript
// --- Template: Timeline (时间轴) ---
function renderTimeline(data, style) {
  const p = data.personal || {};
  const c = style.primaryColor || '#2c3e50';
  let html = '';

  html += `<h1 style="font-size:1.8em;margin-bottom:2px;color:${c}">${h_escape(p.name) || '姓名'}</h1>`;
  const contact = [];
  if (p.email) contact.push(h_escape(p.email));
  if (p.phone) contact.push(h_escape(p.phone));
  if (p.location) contact.push(h_escape(p.location));
  html += `<p style="font-size:0.8em;color:#888;margin-bottom:14px">${contact.join(' | ')}</p>`;
  if (p.summary) html += `<p style="font-size:0.85em;margin-bottom:16px">${h_escape(p.summary)}</p>`;

  function timelineSection(title, items, renderItem) {
    if (!items || !items.length) return '';
    let s = `<div style="margin-bottom:16px"><h3 style="color:${c};border-bottom:2px solid ${c};padding-bottom:4px;margin-bottom:10px">${title}</h3><div style="position:relative;padding-left:20px;border-left:2px solid ${c}">`;
    items.forEach((item, i) => {
      s += `<div style="position:relative;margin-bottom:12px">`;
      s += `<div style="position:absolute;left:-27px;top:4px;width:12px;height:12px;border-radius:50%;background:${c};border:2px solid #fff;box-shadow:0 0 0 2px ${c}"></div>`;
      s += renderItem(item, i);
      s += `</div>`;
    });
    s += `</div></div>`;
    return s;
  }

  html += timelineSection('工作经历', data.experiences, exp =>
    `<div><div style="display:flex;justify-content:space-between"><strong>${h_escape(exp.company)}</strong> · ${h_escape(exp.position)}</div><span style="font-size:0.8em;color:#888">${h_itemDates(exp.startDate,exp.endDate)}</span>${exp.description?`<p style="font-size:0.8em;margin:2px 0">${h_escape(exp.description)}</p>`:''}</div>`
  );

  html += timelineSection('教育经历', data.education, edu =>
    `<div><strong>${h_escape(edu.school)}</strong> · ${h_escape(edu.major)} · ${h_escape(edu.degree)}<br><span style="font-size:0.8em;color:#888">${h_itemDates(edu.startDate,edu.endDate)}</span></div>`
  );

  html += timelineSection('项目经历', data.projects, proj =>
    `<div><strong>${h_escape(proj.name)}</strong> · ${h_escape(proj.role)}${proj.description?`<p style="font-size:0.8em;margin:2px 0">${h_escape(proj.description)}</p>`:''}</div>`
  );

  if (data.skills && data.skills.length) {
    html += `<h3 style="color:${c};border-bottom:2px solid ${c};padding-bottom:4px;margin-bottom:6px">技能</h3>`;
    html += `<div>${h_skillsGrouped(data.skills)}</div>`;
  }

  if (data.customSections && data.customSections.length) {
    data.customSections.forEach(sec => {
      html += `<h3 style="color:${c};border-bottom:2px solid ${c};padding-bottom:4px;margin-bottom:6px;margin-top:12px">${h_escape(sec.title)}</h3>`;
      html += `<p style="font-size:0.85em">${h_escape(sec.content)}</p>`;
    });
  }

  return html;
}
```

- [ ] **Step 3: Add renderCreative function**

Append after renderTimeline:

```javascript
// --- Template: Creative (创意风) ---
function renderCreative(data, style) {
  const p = data.personal || {};
  const c = style.primaryColor || '#e94560';
  let html = '';

  html += `<div style="background:linear-gradient(135deg,${c},${c}dd);color:#fff;padding:20px 24px;border-radius:6px;margin-bottom:16px">`;
  if (p.photo) html += `<img src="${p.photo}" style="width:70px;height:70px;border-radius:50%;object-fit:cover;border:3px solid #fff;float:right;margin-left:12px" alt="">`;
  html += `<h1 style="font-size:1.8em;margin:0">${h_escape(p.name) || '姓名'}</h1>`;
  const contact = [];
  if (p.email) contact.push(h_escape(p.email));
  if (p.phone) contact.push(h_escape(p.phone));
  if (p.location) contact.push(h_escape(p.location));
  html += `<p style="font-size:0.8em;opacity:0.9;margin-top:4px">${contact.join('  ·  ')}</p>`;
  html += `</div>`;

  if (p.summary) html += `<div style="background:#fef3c7;border-left:4px solid ${c};padding:10px 14px;margin-bottom:14px;font-size:0.85em">${h_escape(p.summary)}</div>`;

  function creativeSection(title, items, renderItem, icon) {
    if (!items || !items.length) return '';
    let s = `<div style="margin-bottom:14px"><h3 style="color:${c};font-size:1em;display:flex;align-items:center;gap:6px;margin-bottom:8px">${icon||'▸'} ${title}</h3>`;
    items.forEach(item => { s += renderItem(item); });
    s += `</div>`;
    return s;
  }

  html += creativeSection('工作经历', data.experiences, exp =>
    `<div style="margin-bottom:8px;padding-left:12px;border-left:3px solid ${c}"><strong>${h_escape(exp.company)}</strong> · ${h_escape(exp.position)}<br><span style="font-size:0.8em;color:#888">${h_itemDates(exp.startDate,exp.endDate)}</span>${exp.description?`<p style="font-size:0.8em;margin:2px 0">${h_escape(exp.description)}</p>`:''}</div>`
  , '💼');

  html += creativeSection('教育经历', data.education, edu =>
    `<div style="margin-bottom:6px"><strong>${h_escape(edu.school)}</strong> · ${h_escape(edu.major)} · ${h_escape(edu.degree)} <span style="font-size:0.8em;color:#888">${h_itemDates(edu.startDate,edu.endDate)}</span></div>`
  , '🎓');

  html += creativeSection('项目经历', data.projects, proj =>
    `<div style="margin-bottom:6px;padding:8px;background:#f8f9fa;border-radius:4px"><strong>${h_escape(proj.name)}</strong> · ${h_escape(proj.role)}${proj.description?`<p style="font-size:0.8em">${h_escape(proj.description)}</p>`:''}</div>`
  , '🚀');

  if (data.skills && data.skills.length) {
    html += creativeSection('技能', [1], () => `<div>${h_skillsGrouped(data.skills)}</div>`, '🛠');
  }

  if (data.customSections && data.customSections.length) {
    data.customSections.forEach(sec => {
      html += creativeSection(sec.title, [1], () => `<p style="font-size:0.85em">${h_escape(sec.content)}</p>`, '📌');
    });
  }

  return html;
}
```

- [ ] **Step 4: Add template CSS blocks in head**

After the minimal template style, add:

```html
<!-- Template: Sidebar -->
<style id="tmpl-sidebar" disabled>
#preview-container{font-family:system-ui,-apple-system,sans-serif;font-size:13px;line-height:1.4}
</style>

<!-- Template: Timeline -->
<style id="tmpl-timeline" disabled>
#preview-container{font-family:Georgia,'Times New Roman',serif;line-height:1.5}
</style>

<!-- Template: Creative -->
<style id="tmpl-creative" disabled>
#preview-container{font-family:'Segoe UI',system-ui,sans-serif;line-height:1.5}
</style>
```

- [ ] **Step 5: Update TEMPLATE_REGISTRY**

Replace the existing TEMPLATE_REGISTRY with:

```javascript
const TEMPLATE_REGISTRY = {
  classic: { name: '经典上下', render: renderClassic, atsCompatible: false },
  sidebar: { name: '左右分栏', render: renderSidebar, atsCompatible: false },
  timeline: { name: '时间轴', render: renderTimeline, atsCompatible: false },
  minimal: { name: '极简风', render: renderMinimal, atsCompatible: true },
  creative: { name: '创意风', render: renderCreative, atsCompatible: false }
};
```

- [ ] **Step 6: Verify all 5 templates**

In console, test each:
```javascript
['classic','sidebar','timeline','minimal','creative'].forEach(t => {
  document.getElementById('preview-container').innerHTML = TEMPLATE_REGISTRY[t].render(Store.data, Store.style);
  console.log(t, 'rendered OK');
});
```

---

### Task 6: UI Layer Part 1 — Form Builder & Editor Panel

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add UI functions after TEMPLATES

- [ ] **Step 1: Add UI namespace and form builders**

Append after TEMPLATE_REGISTRY:

```javascript
// ============================================================
// [5] UI — Form builders, events, preview, export
// ============================================================
const UI = {
  // --- Build collapsible form sections ---
  buildEditor() {
    const scroll = document.getElementById('editor-scroll');
    scroll.innerHTML = '';
    scroll.appendChild(UI._buildPersonalSection());
    scroll.appendChild(UI._buildListSection('experiences', '工作经历', ['company','公司','position','职位','startDate','开始','endDate','结束','description','描述']));
    scroll.appendChild(UI._buildListSection('education', '教育经历', ['school','学校','major','专业','degree','学位','startDate','开始','endDate','结束']));
    scroll.appendChild(UI._buildListSection('projects', '项目经历', ['name','项目名','role','角色','url','链接','description','描述']));
    scroll.appendChild(UI._buildSkillsSection());
    scroll.appendChild(UI._buildCustomSection());
    UI._syncCollapseState();
  },

  _buildPersonalSection() {
    const wrapper = document.createElement('div');
    wrapper.className = 'collapsible open';
    wrapper.dataset.section = 'personal';
    wrapper.innerHTML = `<div class="sec-header" data-action="toggle"><span>👤 个人信息</span><span class="arrow">▼</span></div>
      <div class="sec-body">
        <div class="form-row"><div class="form-group"><label>姓名 *</label><input data-field="personal.name" placeholder="必填"></div>
        <div class="form-group"><label>照片</label><input type="file" accept="image/*" data-action="upload-photo" style="padding:4px"></div></div>
        <div class="form-row"><div class="form-group"><label>邮箱</label><input data-field="personal.email" type="email" placeholder="you@example.com"></div>
        <div class="form-group"><label>电话</label><input data-field="personal.phone" placeholder="13800000000"></div></div>
        <div class="form-row"><div class="form-group"><label>地址</label><input data-field="personal.location" placeholder="城市"></div>
        <div class="form-group"><label>个人网站</label><input data-field="personal.website" placeholder="https://"></div></div>
        <div class="form-group"><label>个人简介</label><textarea data-field="personal.summary" placeholder="简短的自我介绍..."></textarea></div>
        <div class="form-group"><label>手写签名</label><input type="file" accept="image/*" data-action="upload-signature" style="padding:4px"></div>
      </div>`;
    return wrapper;
  },

  _buildListSection(key, title, fields) {
    // fields: flat array of [fieldName, label, fieldName, label, ...]
    const wrapper = document.createElement('div');
    wrapper.className = 'collapsible open';
    wrapper.dataset.section = key;
    const emoji = key === 'experiences' ? '💼' : key === 'education' ? '🎓' : '📁';
    wrapper.innerHTML = `<div class="sec-header" data-action="toggle"><span>${emoji} ${title} <span class="count">(0)</span></span><span class="arrow">▼</span></div>
      <div class="sec-body" data-list="${key}">
        <div class="list-items"></div>
        <button class="btn btn-sm" data-action="add-item" data-list="${key}" style="margin-top:6px">+ 添加条目</button>
      </div>`;
    // Store fields config
    wrapper._fieldConfig = fields;
    return wrapper;
  },

  _buildSkillsSection() {
    const wrapper = document.createElement('div');
    wrapper.className = 'collapsible open';
    wrapper.dataset.section = 'skills';
    wrapper.innerHTML = `<div class="sec-header" data-action="toggle"><span>🛠 技能 <span class="count">(0)</span></span><span class="arrow">▼</span></div>
      <div class="sec-body" data-list="skills">
        <div class="list-items"></div>
        <button class="btn btn-sm" data-action="add-skill-category" style="margin-top:6px">+ 添加技能组</button>
      </div>`;
    return wrapper;
  },

  _buildCustomSection() {
    const wrapper = document.createElement('div');
    wrapper.className = 'collapsible open';
    wrapper.dataset.section = 'custom';
    wrapper.innerHTML = `<div class="sec-header" data-action="toggle"><span>📌 自定义模块 <span class="count">(0)</span></span><span class="arrow">▼</span></div>
      <div class="sec-body" data-list="customSections">
        <div class="list-items"></div>
        <button class="btn btn-sm" data-action="add-custom-section" style="margin-top:6px">+ 添加模块</button>
      </div>`;
    return wrapper;
  },

  // --- Populate form with current data ---
  populateForms() {
    const data = Store.data;
    if (!data) return;

    // Personal fields
    document.querySelectorAll('[data-field]').forEach(el => {
      const path = el.dataset.field.split('.');
      let val = data;
      for (const k of path) val = val ? val[k] : '';
      if (el.type === 'file') return; // don't set file inputs
      el.value = val || '';
    });

    // List sections
    this._populateList('experiences', data.experiences);
    this._populateList('education', data.education);
    this._populateList('projects', data.projects);
    this._populateSkills(data.skills);
    this._populateCustom(data.customSections);
    this._updateAllCounts();
  },

  _populateList(key, items) {
    const container = document.querySelector(`[data-list="${key}"] .list-items`);
    if (!container) return;
    container.innerHTML = '';
    (items || []).forEach((item, idx) => {
      container.appendChild(this._createListItem(key, item, idx));
    });
  },

  _createListItem(key, item, idx) {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.dataset.index = idx;
    div.dataset.id = item.id;

    const sections = {
      experiences: [['company','公司'],['position','职位'],['startDate','开始日期'],['endDate','结束日期'],['description','描述']],
      education: [['school','学校'],['major','专业'],['degree','学位'],['startDate','开始日期'],['endDate','结束日期']],
      projects: [['name','项目名'],['role','角色'],['url','链接'],['description','描述']]
    };

    const fields = sections[key] || [];
    let html = `<span class="drag-handle" title="拖拽排序">⋮⋮</span><button class="remove-btn" data-action="remove-item" data-list="${key}" data-index="${idx}">×</button>`;
    fields.forEach(([field, label]) => {
      const val = item[field] || '';
      html += `<div class="form-group"><label>${label}</label><input data-field="${key}.${idx}.${field}" value="${Utils.escapeHTML(val)}" data-date="${field.includes('Date')?'true':'false'}"></div>`;
    });
    div.innerHTML = html;
    return div;
  },

  _populateSkills(skills) {
    const container = document.querySelector('[data-list="skills"] .list-items');
    if (!container) return;
    container.innerHTML = '';
    (skills || []).forEach((group, idx) => {
      const div = document.createElement('div');
      div.className = 'list-item';
      div.dataset.index = idx;
      div.innerHTML = `<span class="drag-handle">⋮⋮</span><button class="remove-btn" data-action="remove-skill-group" data-index="${idx}">×</button>
        <div class="form-group"><label>分组名称</label><input data-field="skills.${idx}.category" value="${Utils.escapeHTML(group.category||'')}"></div>
        <div class="form-group"><label>技能（逗号分隔）</label><input data-field="skills.${idx}.items" value="${Utils.escapeHTML((group.items||[]).join(', '))}"></div>`;
      container.appendChild(div);
    });
  },

  _populateCustom(sections) {
    const container = document.querySelector('[data-list="customSections"] .list-items');
    if (!container) return;
    container.innerHTML = '';
    (sections || []).forEach((sec, idx) => {
      const div = document.createElement('div');
      div.className = 'list-item';
      div.dataset.index = idx;
      div.innerHTML = `<span class="drag-handle">⋮⋮</span><button class="remove-btn" data-action="remove-custom-section" data-index="${idx}">×</button>
        <div class="form-group"><label>标题</label><input data-field="customSections.${idx}.title" value="${Utils.escapeHTML(sec.title||'')}"></div>
        <div class="form-group"><label>内容</label><textarea data-field="customSections.${idx}.content">${Utils.escapeHTML(sec.content||'')}</textarea></div>`;
      container.appendChild(div);
    });
  },

  _updateAllCounts() {
    const data = Store.data || {};
    UI._updateCount('experiences', data.experiences);
    UI._updateCount('education', data.education);
    UI._updateCount('projects', data.projects);
    UI._updateCount('skills', data.skills);
    UI._updateCount('customSections', data.customSections);
  },

  _updateCount(key, arr) {
    const el = document.querySelector(`[data-list="${key}"]`)?.parentElement?.querySelector('.count');
    if (el) el.textContent = `(${(arr||[]).length})`;
  },

  _syncCollapseState() {
    const state = Store.ui.collapsed;
    Object.entries(state).forEach(([section, isCollapsed]) => {
      const el = document.querySelector(`.collapsible[data-section="${section}"]`);
      if (el) {
        if (isCollapsed) el.classList.remove('open');
        else el.classList.add('open');
      }
    });
  }
};
```

- [ ] **Step 2: Verify form rendering**

In console after page loads:
```javascript
Store.load();
UI.buildEditor();
UI.populateForms();
```
Expected: Left panel shows 6 collapsible sections (个人信息, 工作经历, 教育经历, 项目经历, 技能, 自定义模块), with sample data pre-filled. "个人信息" shows "张三" in name field. Sections expand/collapse on header click.

---

### Task 7: UI Layer Part 2 — Event Bindings & Preview Update

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — extend UI with event handlers and preview

- [ ] **Step 1: Add event binding and preview update functions**

Append inside the UI object (before the closing `};` of UI):

```javascript
// --- Event Binding ---
bindEvents() {
  const editorScroll = document.getElementById('editor-scroll');

  // Collapse toggle
  editorScroll.addEventListener('click', (e) => {
    const header = e.target.closest('[data-action="toggle"]');
    if (header) {
      const section = header.closest('.collapsible');
      section.classList.toggle('open');
      const secName = section.dataset.section;
      Store.ui.collapsed[secName] = !section.classList.contains('open');
      Store.markDirty();
    }
  });

  // Add item button
  editorScroll.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add-item"]');
    if (btn) {
      e.preventDefault();
      const listKey = btn.dataset.list;
      this._addListItem(listKey);
    }
  });

  // Remove item button
  editorScroll.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="remove-item"]');
    if (btn) {
      e.preventDefault();
      const listKey = btn.dataset.list;
      const idx = parseInt(btn.dataset.index);
      Store.data[listKey].splice(idx, 1);
      Store.markDirty();
      this.populateForms();
      this.updatePreview();
    }
  });

  // Add/remove skills
  editorScroll.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add-skill-category"]');
    if (btn) {
      e.preventDefault();
      Store.data.skills.push({ category: '', items: [] });
      Store.markDirty();
      this.populateForms();
    }
    const rmBtn = e.target.closest('[data-action="remove-skill-group"]');
    if (rmBtn) {
      e.preventDefault();
      const idx = parseInt(rmBtn.dataset.index);
      Store.data.skills.splice(idx, 1);
      Store.markDirty();
      this.populateForms();
      this.updatePreview();
    }
  });

  // Add/remove custom sections
  editorScroll.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="add-custom-section"]');
    if (btn) {
      e.preventDefault();
      Store.data.customSections.push({ id: Utils.uuid(), title: '', content: '' });
      Store.markDirty();
      this.populateForms();
    }
    const rmBtn = e.target.closest('[data-action="remove-custom-section"]');
    if (rmBtn) {
      e.preventDefault();
      const idx = parseInt(rmBtn.dataset.index);
      Store.data.customSections.splice(idx, 1);
      Store.markDirty();
      this.populateForms();
      this.updatePreview();
    }
  });

  // Photo upload
  editorScroll.addEventListener('change', (e) => {
    if (e.target.dataset.action === 'upload-photo') {
      const file = e.target.files[0];
      if (!file) return;
      Utils.processPhoto(file).then(base64 => {
        Store.data.personal.photo = base64;
        Store.markDirty();
        this.updatePreview();
      }).catch(err => alert(err.message));
    }
    if (e.target.dataset.action === 'upload-signature') {
      const file = e.target.files[0];
      if (!file) return;
      Utils.processPhoto(file).then(base64 => {
        Store.data.personal.signature = base64;
        Store.markDirty();
        this.updatePreview();
      }).catch(err => alert(err.message));
    }
  });

  // Input changes — sync to store + update preview
  editorScroll.addEventListener('input', Utils.debounce((e) => {
    const el = e.target;
    if (!el.dataset.field) return;
    const path = el.dataset.field.split('.');
    const listMatch = path[0].match(/^(\w+)$/);
    if (listMatch && path.length >= 3 && /^\d+$/.test(path[1])) {
      // List item field: experiences.0.company
      const listKey = path[0];
      const idx = parseInt(path[1]);
      const field = path[2];
      const list = Store.data[listKey];
      if (list && list[idx]) {
        list[idx][field] = el.value;
        // Date validation visual
        if (el.dataset.date === 'true') {
          if (listKey === 'experiences') {
            const item = list[idx];
            if (!Utils.dateValidate(item.startDate, item.endDate)) {
              el.classList.add('field-error');
            } else {
              el.classList.remove('field-error');
            }
          }
        }
      }
      // Rebuild that specific item on blur to keep sync
    } else if (path.length === 2) {
      // Personal field: personal.name
      Store.data[path[0]][path[1]] = el.value;
    } else if (path.length === 3 && /^\d+$/.test(path[1])) {
      // skills.0.category / customSections.0.title
      const listKey = path[0];
      const idx = parseInt(path[1]);
      const field = path[2];
      const list = Store.data[listKey];
      if (list && list[idx]) {
        if (listKey === 'skills' && field === 'items') {
          list[idx].items = el.value.split(',').map(s => s.trim()).filter(Boolean);
        } else {
          list[idx][field] = el.value;
        }
      }
    }
    Store.markDirty();
    this.updatePreview();
  }, CONFIG.DEBOUNCE_MS));

  // Blur event on date fields — check date validity
  editorScroll.addEventListener('blur', (e) => {
    if (e.target.dataset.date === 'true') {
      const path = e.target.dataset.field.split('.');
      if (path.length >= 3) {
        const listKey = path[0];
        const idx = parseInt(path[1]);
        const list = Store.data[listKey];
        if (list && list[idx]) {
          const item = list[idx];
          const valid = Utils.dateValidate(item.startDate, item.endDate);
          if (!valid) {
            e.target.classList.add('field-error');
            // Also mark the other date field
            const otherField = document.querySelector(`[data-field="${listKey}.${idx}.${path[2]==='startDate'?'endDate':'startDate'}"]`);
            if (otherField) otherField.classList.add('field-error');
          } else {
            e.target.classList.remove('field-error');
            const otherField = document.querySelector(`[data-field="${listKey}.${idx}.${path[2]==='startDate'?'endDate':'startDate'}"]`);
            if (otherField) otherField.classList.remove('field-error');
          }
        }
      }
    }
  });

  // Template selector
  document.getElementById('template-selector').addEventListener('change', (e) => {
    const active = Store.active;
    if (active) {
      active.template = e.target.value;
      Store.markDirty();
      this.updatePreview();
    }
  });

  // Theme toggle
  document.getElementById('btn-theme').addEventListener('click', () => {
    Store.toggleTheme();
    Store.save();
  });

  // New resume
  document.getElementById('btn-new-resume').addEventListener('click', () => this._showNewResumeDialog());

  // Resume selector
  document.getElementById('resume-selector').addEventListener('change', (e) => {
    Store.activeId = e.target.value;
    Store.markDirty();
    this.fullRefresh();
  });

  // Import button
  document.getElementById('btn-import').addEventListener('click', () => this._showImportDialog());

  // ATS toggle
  document.getElementById('btn-ats').addEventListener('click', () => this._toggleATS());

  // Preview toolbar buttons
  document.getElementById('btn-compress').addEventListener('click', () => this.compressToPage());
  document.getElementById('btn-restore').addEventListener('click', () => this.restoreStyle());
  document.getElementById('btn-print').addEventListener('click', () => window.print());
  document.getElementById('btn-image').addEventListener('click', () => this.exportImage());
  document.getElementById('btn-json-export').addEventListener('click', () => this.exportJSON());
  document.getElementById('btn-style-panel').addEventListener('click', () => this._showStylePanel());

  // Resize handle
  this._initResizeHandle();

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); Store.save(); }
    if ((e.ctrlKey || e.metaKey) && e.key === 'p') { e.preventDefault(); window.print(); }
  });

  // Modal close
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) {
      document.getElementById('modal-overlay').classList.remove('active');
    }
  });
},

// --- Add list item ---
_addListItem(listKey) {
  const templates = {
    experiences: { id: Utils.uuid(), company: '', position: '', startDate: '', endDate: '', description: '' },
    education: { id: Utils.uuid(), school: '', major: '', degree: '', startDate: '', endDate: '' },
    projects: { id: Utils.uuid(), name: '', role: '', url: '', description: '' }
  };
  if (templates[listKey]) {
    Store.data[listKey].push(Utils.deepClone(templates[listKey]));
    Store.markDirty();
    this.populateForms();
    this.updatePreview();
  }
},

// --- Preview Update ---
updatePreview() {
  const active = Store.active;
  if (!active) return;
  const templateName = active.atsMode ? 'minimal' : active.template;
  const registry = TEMPLATE_REGISTRY[templateName];
  if (!registry) return;

  const data = active.data;
  const style = active.style;

  // Apply style CSS variables
  const container = document.getElementById('preview-container');
  container.style.fontSize = style.fontSize + 'px';
  container.style.lineHeight = style.lineHeight;
  container.style.padding = `${style.paddingTop}px ${style.paddingRight}px ${style.paddingBottom}px ${style.paddingLeft}px`;

  // Render
  container.innerHTML = registry.render(data, style);

  // Toggle template CSS
  Object.keys(TEMPLATE_REGISTRY).forEach(key => {
    const styleEl = document.getElementById('tmpl-' + key);
    if (styleEl) styleEl.disabled = (key !== templateName);
  });

  // Update stats
  const allText = container.innerText || '';
  const words = Utils.countWords(allText);
  document.getElementById('status-stats').textContent = `字数: ${words} | 阅读: ~${Utils.estimateReadTime(words)}分钟`;

  // Scale to fit
  this._scalePreview();

  // Update template selector
  document.getElementById('template-selector').value = active.template;

  // Update ATS button
  document.getElementById('btn-ats').style.background = active.atsMode ? 'var(--app-success)' : '';
  document.getElementById('btn-ats').style.color = active.atsMode ? '#fff' : '';

  // Update resume selector
  document.getElementById('resume-selector').value = active.id;
},

_scalePreview() {
  const wrapper = document.getElementById('preview-wrapper');
  const container = document.getElementById('preview-container');
  const maxW = wrapper.clientWidth - 40;
  const scale = Math.min(1, maxW / 794); // 794 = ~210mm in px at 96dpi
  container.style.transform = `scale(${scale})`;
},

// --- Full refresh (switch resume, etc.) ---
fullRefresh() {
  this.populateForms();
  this.updatePreview();
  this._updateResumeSelector();
},

_updateResumeSelector() {
  const sel = document.getElementById('resume-selector');
  sel.innerHTML = Store.resumes.map(r =>
    `<option value="${r.id}" ${r.id === Store.activeId ? 'selected' : ''}>${Utils.escapeHTML(r.name)}</option>`
  ).join('');
},

// --- Resize Handle ---
_initResizeHandle() {
  const handle = document.getElementById('resize-handle');
  const editor = document.getElementById('editor-panel');
  let dragging = false, startX, startW;

  handle.addEventListener('mousedown', (e) => {
    dragging = true;
    startX = e.clientX;
    startW = editor.offsetWidth;
    handle.classList.add('active');
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  });

  document.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const diff = e.clientX - startX;
    const newW = Math.max(320, Math.min(600, startW + diff));
    editor.style.width = newW + 'px';
  });

  document.addEventListener('mouseup', () => {
    if (dragging) {
      dragging = false;
      handle.classList.remove('active');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }
  });
},
```

- [ ] **Step 2: Verify live preview**

Open `D:\简历工具\resume-builder.html` in browser.
- Change the name field from "张三" to "李四"
- Right panel should update within ~30ms
- Click different template in dropdown → preview switches

---

### Task 8: Export & Compression Functions

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add export and compression methods to UI

- [ ] **Step 1: Add export functions to UI**

Append inside UI object:

```javascript
// --- Export JSON ---
exportJSON() {
  const active = Store.active;
  if (!active) return;
  const data = Utils.deepClone(active);
  delete data.originalStyle;
  Utils.triggerDownload(JSON.stringify(data, null, 2), `${active.name || 'resume'}.json`);
},

// --- Export Image (PNG) ---
async exportImage() {
  const container = document.getElementById('preview-container');
  // Check field warnings
  const warnings = this._checkFieldWarnings();
  if (warnings.length) {
    if (!confirm(`以下字段需要注意：\n${warnings.join('\n')}\n\n仍然导出？`)) return;
  }

  // Temporarily remove scale transform
  const origTransform = container.style.transform;
  container.style.transform = 'none';

  try {
    if (typeof html2canvas === 'undefined') {
      try { await Utils.loadScript('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js'); }
      catch { container.style.transform = origTransform; alert('图片导出组件加载失败，请使用"打印"功能导出PDF'); return; }
    }
    const canvas = await html2canvas(container, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
    canvas.toBlob(blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `${Store.active?.name || 'resume'}.png`;
      document.body.appendChild(a); a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  } catch (e) {
    alert('导出图片失败: ' + e.message);
  }
  container.style.transform = origTransform;
},

// --- Field validation warnings ---
_checkFieldWarnings() {
  const p = Store.data?.personal || {};
  const warnings = [];
  const nameCheck = Utils.validateName(p.name);
  if (!nameCheck.ok) warnings.push('🔴 ' + nameCheck.msg);
  const emailCheck = Utils.validateEmail(p.email);
  if (!emailCheck.ok) warnings.push('🟠 ' + emailCheck.msg);
  const phoneCheck = Utils.validatePhone(p.phone);
  if (!phoneCheck.ok) warnings.push('🟠 ' + phoneCheck.msg);
  return warnings;
},

// --- Compression ---
compressToPage() {
  const active = Store.active;
  if (!active) return;
  // Save original
  if (!active.originalStyle) {
    active.originalStyle = { ...active.style };
  }
  const container = document.getElementById('preview-container');
  const steps = CONFIG.COMPRESS_STEPS;
  let compressed = false;

  const measure = () => container.scrollHeight > container.clientHeight + 5;

  // Try line-height
  for (const lh of steps.lineHeight) {
    if (active.style.lineHeight <= lh) continue;
    active.style.lineHeight = lh;
    this.updatePreview();
    if (!measure()) { compressed = true; break; }
  }

  // Try padding
  if (!compressed) {
    for (const p of steps.paddingTop) {
      if (active.style.paddingTop <= p) continue;
      active.style.paddingTop = p;
      active.style.paddingBottom = p;
      this.updatePreview();
      if (!measure()) { compressed = true; break; }
    }
  }

  // Try font size
  if (!compressed) {
    for (const fs of steps.fontSize) {
      if (active.style.fontSize <= fs) continue;
      active.style.fontSize = fs;
      this.updatePreview();
      if (!measure()) { compressed = true; break; }
    }
  }

  // Still overflow?
  if (!measure()) {
    document.getElementById('preview-container').classList.remove('overflow');
    alert('✅ 已压缩到一页！');
  } else {
    document.getElementById('preview-container').classList.add('overflow');
    alert('⚠️ 内容仍超过一页，请手动删减内容或继续调整样式。超出的内容已用红色虚线标出。');
  }
  Store.markDirty();
},

// --- Restore original style ---
restoreStyle() {
  const active = Store.active;
  if (!active || !active.originalStyle) {
    alert('没有可还原的排版设置');
    return;
  }
  active.style = { ...active.originalStyle };
  active.originalStyle = null;
  document.getElementById('preview-container').classList.remove('overflow');
  Store.markDirty();
  this.updatePreview();
},
```

- [ ] **Step 2: Add @media print CSS**

Append in `<head>` after template styles:

```html
<style>
/* ===== Print Styles ===== */
@media print {
  @page { size: A4; margin: 0; }
  body { visibility: hidden; background: #fff; }
  #preview-container,
  #preview-container * { visibility: visible; }
  #preview-container {
    position: absolute; left: 0; top: 0;
    width: 210mm; min-height: 297mm;
    box-shadow: none !important;
    transform: none !important;
    border: none !important;
    padding: 15mm 20mm !important;
  }
  #topbar, #editor-panel, #resize-handle, #preview-toolbar, #bottombar, .modal-overlay {
    display: none !important;
  }
  #preview-panel { background: #fff !important; overflow: visible !important; padding: 0 !important; }
  #preview-wrapper { overflow: visible !important; }
}
</style>
```

- [ ] **Step 3: Test export and compression**

In browser:
- Click "压缩到一页" → font/padding should decrease
- Click "还原排版" → restores original
- Click "🖨 打印PDF" → print dialog opens with A4 preview
- Click "📥 导出JSON" → downloads .json file
- Click "📷 导出PNG" → downloads .png (html2canvas loads from CDN on first use)

---

### Task 9: Multi-Resume Management & Autosave

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add management dialogs + autosave loop

- [ ] **Step 1: Add resume management functions to UI**

Append inside UI object:

```javascript
// --- New Resume Dialog ---
_showNewResumeDialog() {
  const name = prompt('请输入新简历名称:', '新建简历');
  if (!name || !name.trim()) return;
  const id = Utils.uuid();
  const newResume = {
    id, name: name.trim(),
    template: 'classic', atsMode: false,
    createdAt: Date.now(), updatedAt: Date.now(),
    originalStyle: null,
    style: { ...CONFIG.DEFAULT_STYLE },
    data: {
      personal: { name: '', email: '', phone: '', location: '', website: '', summary: '', photo: '', signature: '' },
      experiences: [], education: [], projects: [],
      skills: [{ category: '编程语言', items: [] }],
      customSections: []
    }
  };
  Store.resumes.push(newResume);
  Store.activeId = id;
  Store.markDirty();
  this.fullRefresh();
},

// --- Import Dialog ---
_showImportDialog() {
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = `
    <h3>📥 智能导入</h3>
    <div style="display:flex;gap:10px;margin-bottom:14px">
      <button class="btn" id="import-mode-text" style="flex:1">📄 粘贴文本</button>
      <button class="btn" id="import-mode-image" style="flex:1">🖼 上传图片OCR</button>
    </div>
    <div id="import-text-area" style="display:none">
      <textarea id="import-text-input" placeholder="在此粘贴简历文本内容..." style="width:100%;height:160px;font-size:13px;padding:10px;border:1px solid var(--app-border);border-radius:var(--radius-sm)"></textarea>
      <div style="margin-top:10px;text-align:right"><button class="btn btn-primary" id="import-parse-text">解析并预览</button></div>
    </div>
    <div id="import-image-area" style="display:none;text-align:center;padding:20px;border:2px dashed var(--app-border);border-radius:var(--radius)">
      <p style="color:var(--app-text-secondary);margin-bottom:8px">拖拽简历图片或点击上传</p>
      <input type="file" accept="image/*" id="import-image-input">
      <div id="import-ocr-progress" style="display:none;margin-top:8px;color:var(--app-text-secondary)">OCR识别中...</div>
    </div>
    <div id="import-preview" style="display:none">
      <h4 style="margin-bottom:8px">解析结果预览</h4>
      <div id="import-preview-table" style="max-height:300px;overflow-y:auto"></div>
      <div class="btn-row">
        <button class="btn" id="import-cancel">取消</button>
        <button class="btn btn-primary" id="import-confirm">确认导入</button>
      </div>
    </div>
    <div class="btn-row" style="margin-top:10px"><button class="btn" id="modal-close">关闭</button></div>
  `;
  overlay.classList.add('active');

  // Mode switching
  content.querySelector('#import-mode-text').addEventListener('click', () => {
    content.querySelector('#import-text-area').style.display = 'block';
    content.querySelector('#import-image-area').style.display = 'none';
  });
  content.querySelector('#import-mode-image').addEventListener('click', () => {
    content.querySelector('#import-text-area').style.display = 'none';
    content.querySelector('#import-image-area').style.display = 'block';
    this._initImageImport(content);
  });
  content.querySelector('#modal-close').addEventListener('click', () => overlay.classList.remove('active'));
  content.querySelector('#import-cancel')?.addEventListener('click', () => overlay.classList.remove('active'));

  content.querySelector('#import-parse-text').addEventListener('click', () => {
    const text = content.querySelector('#import-text-input').value;
    if (!text.trim()) { alert('请粘贴简历文本'); return; }
    const parsed = this._parseResumeText(text);
    this._showImportPreview(parsed, content);
  });
},

// --- Text Parser ---
_parseResumeText(text) {
  const blocks = text.split(/\n\s*\n/).filter(b => b.trim());
  const result = {
    personal: { name: '', email: '', phone: '', location: '', website: '', summary: '' },
    experiences: [],
    education: [],
    skills: [{ category: '技能', items: [] }]
  };

  const firstBlock = blocks[0] || '';
  const emailMatch = firstBlock.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
  if (emailMatch) { result.personal.email = emailMatch[1]; }

  const phoneMatch = firstBlock.match(/(1[3-9]\d{9}|(?:\d{2,4}-)?\d{7,})/);
  if (phoneMatch) { result.personal.phone = phoneMatch[1]; }

  // First line as name
  const lines = firstBlock.split('\n').filter(l => l.trim());
  if (lines.length > 0) {
    const firstLine = lines[0].replace(emailMatch?.[0]||'', '').replace(phoneMatch?.[0]||'', '').replace(/[|·•\-—]/g,' ').trim();
    if (firstLine.length < 20) result.personal.name = firstLine;
  }

  blocks.forEach(block => {
    const lower = block.toLowerCase();
    if (/工作|experience|employ|job/.test(lower)) {
      result.experiences = this._parseItems(block, ['company','position','startDate','endDate','description']);
    } else if (/教育|education|university|college|school/.test(lower)) {
      result.education = this._parseItems(block, ['school','major','degree','startDate','endDate']);
    } else if (/技能|skill|技术/.test(lower)) {
      const skillsStr = block.replace(/技能|skill|技术/gi, '').trim();
      const items = skillsStr.split(/[,，、\s]+/).filter(s => s.length > 1);
      result.skills[0].items = items;
    } else if (/项目|project/.test(lower)) {
      result.projects = this._parseItems(block, ['name','role','url','description']);
    } else if (block.length > 20 && !result.personal.summary) {
      result.personal.summary = block.replace(/\n/g, ' ').trim().substring(0, 200);
    }
  });

  return result;
},

_parseItems(block, fields) {
  const items = [];
  const lines = block.split('\n').filter(l => l.trim() && !/工作|经历|教育|项目/i.test(l));
  lines.forEach(line => {
    const item = {};
    const parts = line.split(/[|·•\-—]/).map(s => s.trim());
    fields.forEach((f, i) => { item[f] = parts[i] || ''; });
    if (Object.values(item).some(v => v)) {
      item.id = Utils.uuid();
      items.push(item);
    }
  });
  return items;
},

_showImportPreview(parsed, content) {
  const previewDiv = content.querySelector('#import-preview');
  const table = content.querySelector('#import-preview-table');
  let html = '<table style="width:100%;font-size:12px;border-collapse:collapse"><tr style="background:var(--app-border)"><th style="padding:4px 8px;text-align:left">模块</th><th style="padding:4px 8px;text-align:left">字段</th><th style="padding:4px 8px;text-align:left">识别值</th></tr>';

  const addRow = (section, field, val) => {
    if (val) html += `<tr><td style="padding:4px 8px">${section}</td><td style="padding:4px 8px">${field}</td><td style="padding:4px 8px">${Utils.escapeHTML(String(val))}</td></tr>`;
  };

  addRow('个人信息', '姓名', parsed.personal.name);
  addRow('个人信息', '邮箱', parsed.personal.email);
  addRow('个人信息', '电话', parsed.personal.phone);
  addRow('个人信息', '简介', parsed.personal.summary);

  parsed.experiences.forEach((e,i) => addRow('工作经历', `#${i+1}`, `${e.company} ${e.position}`));
  parsed.education.forEach((e,i) => addRow('教育经历', `#${i+1}`, `${e.school} ${e.major}`));
  if (parsed.skills[0]?.items.length) addRow('技能', '技能', parsed.skills[0].items.join(', '));

  html += '</table>';
  table.innerHTML = html;
  previewDiv.style.display = 'block';

  content.querySelector('#import-confirm').onclick = () => {
    const data = Store.data;
    if (parsed.personal.name) data.personal.name = parsed.personal.name;
    if (parsed.personal.email) data.personal.email = parsed.personal.email;
    if (parsed.personal.phone) data.personal.phone = parsed.personal.phone;
    if (parsed.personal.summary) data.personal.summary = parsed.personal.summary;
    if (parsed.experiences.length) data.experiences = parsed.experiences;
    if (parsed.education.length) data.education = parsed.education;
    if (parsed.skills[0]?.items.length) data.skills = parsed.skills;
    Store.markDirty();
    this.fullRefresh();
    document.getElementById('modal-overlay').classList.remove('active');
  };
},

_initImageImport(content) {
  const input = content.querySelector('#import-image-input');
  const progress = content.querySelector('#import-ocr-progress');
  input.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    progress.style.display = 'block';
    try {
      if (typeof Tesseract === 'undefined') {
        await Utils.loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js');
      }
      const { data: { text } } = await Tesseract.recognize(file, 'chi_sim+eng');
      progress.style.display = 'none';
      const parsed = this._parseResumeText(text);
      this._showImportPreview(parsed, content);
    } catch (e) {
      progress.style.display = 'none';
      alert('OCR识别失败：' + e.message + '\n请尝试粘贴文本导入。');
    }
  });
},

// --- ATS Mode Toggle ---
_toggleATS() {
  const active = Store.active;
  if (!active) return;
  active.atsMode = !active.atsMode;
  if (active.atsMode) active.template = 'minimal';
  Store.markDirty();
  this.updatePreview();
},

// --- Style Panel ---
_showStylePanel() {
  const active = Store.active;
  if (!active) return;
  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  const s = active.style;
  content.innerHTML = `
    <h3>🎨 样式设置</h3>
    <div class="form-row"><div class="form-group"><label>主色调</label><input type="color" id="style-primary" value="${s.primaryColor}"></div>
    <div class="form-group"><label>字体族</label><select id="style-font">
      <option value="system-ui" ${s.fontFamily==='system-ui'?'selected':''}>系统默认</option>
      <option value="Georgia,serif" ${s.fontFamily.includes('Georgia')?'selected':''}>Georgia (衬线)</option>
      <option value="Arial,sans-serif" ${s.fontFamily==='Arial,sans-serif'?'selected':''}>Arial</option>
      <option value="'Segoe UI',sans-serif" ${s.fontFamily.includes('Segoe')?'selected':''}>Segoe UI</option>
      <option value="'Noto Sans SC',sans-serif" ${s.fontFamily.includes('Noto')?'selected':''}>Noto Sans SC</option>
    </select></div></div>
    <div class="form-row"><div class="form-group"><label>页面上边距(px)</label><input type="number" id="style-pt" value="${s.paddingTop}" min="10" max="60"></div>
    <div class="form-group"><label>字体大小(px)</label><input type="number" id="style-fs" value="${s.fontSize}" min="9" max="20"></div></div>
    <div class="form-group"><label>行高</label><input type="range" id="style-lh" value="${s.lineHeight}" min="1" max="2" step="0.05"><span id="style-lh-val">${s.lineHeight}</span></div>
    <div class="btn-row"><button class="btn" id="modal-close-style">关闭</button></div>
  `;
  overlay.classList.add('active');

  const updateStyle = () => {
    s.primaryColor = document.getElementById('style-primary').value;
    s.fontFamily = document.getElementById('style-font').value;
    s.paddingTop = parseInt(document.getElementById('style-pt').value);
    s.paddingBottom = s.paddingTop;
    s.fontSize = parseInt(document.getElementById('style-fs').value);
    s.lineHeight = parseFloat(document.getElementById('style-lh').value);
    document.getElementById('style-lh-val').textContent = s.lineHeight;
    Store.markDirty();
    this.updatePreview();
  };

  content.querySelector('#style-primary').addEventListener('input', updateStyle);
  content.querySelector('#style-font').addEventListener('change', updateStyle);
  content.querySelector('#style-pt').addEventListener('input', updateStyle);
  content.querySelector('#style-fs').addEventListener('input', updateStyle);
  content.querySelector('#style-lh').addEventListener('input', updateStyle);
  content.querySelector('#modal-close-style').addEventListener('click', () => overlay.classList.remove('active'));
},

// --- Resume context menu (rename/copy/delete) ---
showResumeActions() {
  const sel = document.getElementById('resume-selector');
  const action = prompt('操作: rename=重命名, copy=复制, delete=删除', 'rename');
  if (!action) return;
  const id = sel.value;
  const idx = Store.resumes.findIndex(r => r.id === id);
  if (idx === -1) return;

  if (action === 'rename') {
    const newName = prompt('新名称:', Store.resumes[idx].name);
    if (newName && newName.trim()) {
      Store.resumes[idx].name = newName.trim();
      Store.markDirty();
      this._updateResumeSelector();
    }
  } else if (action === 'copy') {
    const clone = Utils.deepClone(Store.resumes[idx]);
    clone.id = Utils.uuid();
    clone.name = clone.name + ' (副本)';
    clone.createdAt = Date.now();
    clone.updatedAt = Date.now();
    Store.resumes.push(clone);
    Store.activeId = clone.id;
    Store.markDirty();
    this.fullRefresh();
  } else if (action === 'delete') {
    if (Store.resumes.length <= 1) { alert('不能删除最后一份简历'); return; }
    if (confirm(`确定删除「${Store.resumes[idx].name}」？此操作不可恢复。`)) {
      Store.resumes.splice(idx, 1);
      if (Store.activeId === id) Store.activeId = Store.resumes[0].id;
      Store.markDirty();
      this.fullRefresh();
    }
  }
}
```

- [ ] **Step 2: Wire up resume selector right-click and add autosave**

After `bindEvents()`, at the end of `bindEvents`, add:

```javascript
// Resume selector context menu
document.getElementById('resume-selector').addEventListener('contextmenu', (e) => {
  e.preventDefault();
  this.showResumeActions();
});
```

And add autosave to the INIT section (will be done in Task 12).

- [ ] **Step 3: Test multi-resume management**

- Click "+ 新建" → enter name → new blank resume appears
- Right-click resume selector → rename/copy/delete
- Verify can't delete last resume

---

### Task 10: Drag Sort & Version History

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add sortable integration + snapshots

- [ ] **Step 1: Add drag sort initialization**

Append inside UI object:

```javascript
// --- Initialize Drag Sort ---
async initDragSort() {
  // Panel sort
  const panelContainer = document.getElementById('editor-scroll');
  try {
    if (typeof Sortable === 'undefined') {
      await Utils.loadScript('https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js');
    }
    Sortable.create(panelContainer, {
      handle: '.sec-header',
      animation: 150,
      onEnd: () => {
        // Reorder sections in UI state (panel order is visual only, data stays)
        Store.markDirty();
      }
    });

    // List items sort
    document.querySelectorAll('.list-items').forEach(listEl => {
      Sortable.create(listEl, {
        handle: '.drag-handle',
        animation: 150,
        onEnd: (evt) => {
          const listKey = listEl.parentElement.dataset.list;
          if (listKey && Store.data[listKey]) {
            const arr = Store.data[listKey];
            const [moved] = arr.splice(evt.oldIndex, 1);
            arr.splice(evt.newIndex, 0, moved);
            Store.markDirty();
            this.populateForms();
            this.updatePreview();
          }
        }
      });
    });
  } catch (e) {
    // Fallback: manual up/down buttons
    console.warn('SortableJS unavailable, using manual sort fallback');
    this._addManualSortButtons();
  }
},

_addManualSortButtons() {
  document.querySelectorAll('.list-item .drag-handle').forEach(handle => {
    handle.style.cursor = 'default';
    const btnUp = document.createElement('button');
    btnUp.textContent = '▲';
    btnUp.className = 'btn btn-sm';
    btnUp.style.cssText = 'position:absolute;top:4px;right:48px;padding:2px 6px';
    btnUp.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = handle.closest('.list-item');
      const listEl = item.parentElement;
      const listKey = listEl.parentElement.dataset.list;
      const idx = parseInt(item.dataset.index);
      if (idx > 0 && Store.data[listKey]) {
        const arr = Store.data[listKey];
        [arr[idx-1], arr[idx]] = [arr[idx], arr[idx-1]];
        Store.markDirty();
        this.populateForms();
        this.updatePreview();
      }
    });
    const btnDown = document.createElement('button');
    btnDown.textContent = '▼';
    btnDown.className = 'btn btn-sm';
    btnDown.style.cssText = 'position:absolute;top:4px;right:66px;padding:2px 6px';
    btnDown.addEventListener('click', (e) => {
      e.stopPropagation();
      const item = handle.closest('.list-item');
      const listEl = item.parentElement;
      const listKey = listEl.parentElement.dataset.list;
      const idx = parseInt(item.dataset.index);
      if (Store.data[listKey] && idx < Store.data[listKey].length - 1) {
        const arr = Store.data[listKey];
        [arr[idx], arr[idx+1]] = [arr[idx+1], arr[idx]];
        Store.markDirty();
        this.populateForms();
        this.updatePreview();
      }
    });
    handle.parentElement.appendChild(btnUp);
    handle.parentElement.appendChild(btnDown);
  });
},
```

- [ ] **Step 2: Add version history (snapshots)**

Append inside UI object:

```javascript
// --- Version History Snapshots ---
_lastSnapshot: 0,

takeSnapshot() {
  const now = Date.now();
  if (now - this._lastSnapshot < CONFIG.SNAPSHOT_INTERVAL_MS) return;
  this._lastSnapshot = now;

  const snapshots = this._getSnapshots();
  const snapshot = {
    time: now,
    label: new Date(now).toLocaleString(),
    data: Utils.deepClone(Store.active)
  };
  snapshots.push(snapshot);
  if (snapshots.length > CONFIG.MAX_SNAPSHOTS) snapshots.shift();
  try {
    localStorage.setItem(CONFIG.LS_SNAPSHOT_PREFIX + Store.activeId, JSON.stringify(snapshots));
  } catch(e) { /* silently fail */ }
},

_getSnapshots() {
  try {
    const raw = localStorage.getItem(CONFIG.LS_SNAPSHOT_PREFIX + Store.activeId);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
},

showSnapshots() {
  const snapshots = this._getSnapshots();
  if (!snapshots.length) { alert('暂无版本历史'); return; }

  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = `<h3>📋 版本历史（最近5个快照）</h3>
    <div style="max-height:300px;overflow-y:auto">${snapshots.map((s, i) =>
      `<div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--app-border)">
        <span>${s.label}</span>
        <button class="btn btn-sm btn-primary restore-snapshot" data-index="${i}">恢复</button>
      </div>`
    ).join('')}</div>
    <div class="btn-row"><button class="btn" id="modal-close-snapshot">关闭</button></div>`;

  overlay.classList.add('active');
  content.querySelectorAll('.restore-snapshot').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index);
      const snap = snapshots[idx];
      if (snap && snap.data) {
        const activeIdx = Store.resumes.findIndex(r => r.id === Store.activeId);
        if (activeIdx !== -1) {
          Store.resumes[activeIdx] = { ...snap.data, id: Store.activeId, updatedAt: Date.now() };
          Store.markDirty();
          this.fullRefresh();
        }
      }
      overlay.classList.remove('active');
    });
  });
  content.querySelector('#modal-close-snapshot').addEventListener('click', () => overlay.classList.remove('active'));
}
```

- [ ] **Step 3: Add version history button to topbar**

In the topbar HTML, after the ATS button, add:

```html
<button id="btn-history" title="版本历史">🕐</button>
```

Then in `bindEvents()`:

```javascript
document.getElementById('btn-history').addEventListener('click', () => this.showSnapshots());
```

And trigger snapshots periodically. At the end of load:

```javascript
setInterval(() => { UI.takeSnapshot(); }, 60000); // every minute
```

---

### Task 11: Spell Check & Polish

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — add spell check dictionary + misc polish

- [ ] **Step 1: Add spell check dictionary and checker**

Append after CONFIG:

```javascript
// Spell check — common errors dictionary
const SPELL_DICT = {
  'experince': 'experience',
  'experiance': 'experience',
  'recieve': 'receive',
  'acheive': 'achieve',
  'acheivement': 'achievement',
  'adress': 'address',
  'managment': 'management',
  'managment': 'management',
  'developement': 'development',
  'impliment': 'implement',
  'implimentation': 'implementation',
  'responsable': 'responsible',
  'responsability': 'responsibility',
  'architechture': 'architecture',
  'maintainance': 'maintenance',
  'independant': 'independent',
  'profesional': 'professional',
  'succesful': 'successful',
  'comittee': 'committee',
  'enviroment': 'environment',
  'occured': 'occurred'
};
```

Append inside UI object:

```javascript
// --- Spell Check ---
spellCheck() {
  const active = Store.active;
  if (!active) return;
  const allText = JSON.stringify(active.data).toLowerCase();
  const found = [];

  Object.entries(SPELL_DICT).forEach(([wrong, correct]) => {
    if (allText.includes(wrong)) {
      found.push({ wrong, correct });
    }
  });

  if (!found.length) { alert('✅ 未发现常见拼写错误'); return; }

  const overlay = document.getElementById('modal-overlay');
  const content = document.getElementById('modal-content');
  content.innerHTML = `<h3>🔍 拼写检查 — 发现 ${found.length} 个可疑词汇</h3>
    <table style="width:100%;font-size:13px;border-collapse:collapse">
      <tr style="background:var(--app-border)"><th style="padding:6px 10px;text-align:left">可疑</th><th style="padding:6px 10px;text-align:left">建议</th></tr>
      ${found.map(f => `<tr><td style="padding:6px 10px;color:var(--app-danger)">${f.wrong}</td><td style="padding:6px 10px;color:var(--app-success)">${f.correct}</td></tr>`).join('')}
    </table>
    <p style="margin-top:10px;font-size:12px;color:var(--app-text-secondary)">提示：在编辑器中手动查找替换</p>
    <div class="btn-row"><button class="btn" id="modal-close-spell">关闭</button></div>`;
  overlay.classList.add('active');
  content.querySelector('#modal-close-spell').addEventListener('click', () => overlay.classList.remove('active'));
}
```

- [ ] **Step 2: Add spell check button to topbar**

In topbar HTML, after history button:

```html
<button id="btn-spell" title="拼写检查">🔍</button>
```

In `bindEvents()`:

```javascript
document.getElementById('btn-spell').addEventListener('click', () => this.spellCheck());
```

- [ ] **Step 3: Add export warnings integration**

In `bindEvents()`, before print and export buttons, add warning check:

```javascript
// Override print to check warnings
const origPrintBtn = document.getElementById('btn-print');
origPrintBtn.addEventListener('click', (e) => {
  const warnings = this._checkFieldWarnings();
  if (warnings.length > 0) {
    if (!confirm(`以下字段建议完善：\n${warnings.join('\n')}\n\n仍然继续打印？`)) {
      e.stopImmediatePropagation();
      return;
    }
  }
  // Also take snapshot before print
  this.takeSnapshot();
});
```

Hmm, the print button already has a click handler. Let me adjust — instead of overriding, modify the existing handler in Task 7 to include the warning check. The modification is:

In the existing `bindEvents()` where we have `document.getElementById('btn-print').addEventListener('click', () => window.print());`, replace with:

```javascript
document.getElementById('btn-print').addEventListener('click', () => {
  const warnings = this._checkFieldWarnings();
  if (warnings.length > 0) {
    if (!confirm(`以下字段建议完善：\n${warnings.join('\n')}\n\n仍然继续打印？`)) return;
  }
  window.print();
});
```

And for JSON export button, add similar:

```javascript
document.getElementById('btn-json-export').addEventListener('click', () => {
  const warnings = this._checkFieldWarnings();
  if (warnings.length > 0) {
    if (!confirm(`以下字段建议完善：\n${warnings.join('\n')}\n\n仍然导出？`)) return;
  }
  this.exportJSON();
});
```

---

### Task 12: INIT — Glue Everything Together

**Files:**
- Modify: `D:\简历工具\resume-builder.html` — replace the empty IIFE comment with init code

- [ ] **Step 1: Add INIT section at end of script**

After all UI methods, add:

```javascript
// ============================================================
// [6] INIT — Bootstrap the application
// ============================================================
(function init() {
  // Load stored data
  Store.load();

  // Populate template selector
  const templateSel = document.getElementById('template-selector');
  Object.entries(TEMPLATE_REGISTRY).forEach(([key, val]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = val.name;
    templateSel.appendChild(opt);
  });

  // Build editor forms
  UI.buildEditor();

  // Bind all events
  UI.bindEvents();

  // Full refresh (populate + preview + selector)
  UI.fullRefresh();

  // Initialize drag sort
  UI.initDragSort();

  // Start autosave loop
  setInterval(() => {
    Store.save();
    UI.takeSnapshot();
  }, CONFIG.AUTOSAVE_INTERVAL_MS);

  // Log success
  console.log('✅ Resume Builder initialized');
  console.log(`   ${Store.resumes.length} resume(s) loaded`);
  console.log(`   Active: ${Store.active?.name}`);
  console.log(`   Template: ${Store.active?.template}`);
  console.log(`   Theme: ${Store.ui.theme}`);
  console.log('   Shortcuts: Ctrl+S = Save, Ctrl+P = Print');
})();
```

- [ ] **Step 2: End-to-end test**

Open `D:\简历工具\resume-builder.html` and verify:

1. **Load**: Sample resume "张三" loads with data pre-filled
2. **Edit**: Change name → preview updates within 30ms
3. **Template switch**: Select each of 5 templates → preview changes
4. **Add item**: Click "添加条目" under work experience → new blank item
5. **Date validation**: Enter end date earlier than start → red border
6. **Collapse**: Click section headers → sections collapse/expand
7. **Theme**: Click 🌙 → dark mode, click ☀️ → light mode
8. **Compress**: Click "压缩到一页" → font/padding shrinks
9. **Restore**: Click "还原排版" → original style restored
10. **Export JSON**: Downloads .json file
11. **Print**: Ctrl+P or click button → print dialog with A4
12. **Import**: Click "导入" → paste text → parse → confirm
13. **New resume**: "新建" → name → fresh resume
14. **Autosave**: Close and reopen → data persists
15. **Resize**: Drag the divider between panels
16. **Spell check**: Click 🔍 → checks common errors

- [ ] **Step 3: Fix any issues found during end-to-end testing**

Common issues to check:
- Template CSS not applying: verify `<style id="tmpl-xxx">` tags exist and `disabled` toggling works
- Form population after add/remove item: verify `populateForms()` is called
- Photo upload: test with a real image file
- CDN fallback: disconnect internet, verify html2canvas/SortableJS fallback messages

- [ ] **Step 4: Final validation checklist**

```
[_] 5 templates all render correctly with sample data
[_] Form ↔ preview two-way sync
[_] Autosave persists across page reload
[_] Multi-resume CRUD works
[_] Compress + restore works
[_] PDF print output is A4 with correct margins
[_] JSON export → import roundtrip preserves all data
[_] Dark mode toggle works
[_] Drag panels to resize
[_] No console errors on load
[_] Responsive: <768px stacks vertically
```

---

## Implementation Order Summary

| Task | What | Dependencies |
|------|------|-------------|
| 1 | HTML Skeleton + CSS Framework | None |
| 2 | CONFIG + STORE | Task 1 |
| 3 | UTILS | Task 2 |
| 4 | Templates Part 1 (classic, minimal) | Task 3 |
| 5 | Templates Part 2 (sidebar, timeline, creative) | Task 4 |
| 6 | Form Builder UI | Task 3, Task 5 |
| 7 | Event Bindings + Preview Update | Task 6 |
| 8 | Export + Compression | Task 7 |
| 9 | Multi-Resume + Autosave + Import | Task 7, Task 8 |
| 10 | Drag Sort + Version History | Task 9 |
| 11 | Spell Check + Polish | Task 10 |
| 12 | INIT + End-to-end Test | Task 1-11 |

Tasks are sequential (each builds on previous). Estimated total effort: 12 tasks × ~15 min = ~3 hours.
```

---

## Self-Review Checklist (for plan author)

- [ ] **Spec coverage**: Each spec requirement maps to ≥1 task step — confirmed via Section 10 feature checklist
- [ ] **No placeholders**: Zero TBD/TODO/fill-in-later — all steps have actual code or explicit instructions
- [ ] **Type consistency**: `Store.active` returns resume object, `Store.data` is `.data` sub-object — consistent across all tasks
- [ ] **File paths exact**: Single file `D:\简历工具\resume-builder.html` — all modifications point to it
- [ ] **Task dependencies correct**: Sequential chain, each references prior task's additions
