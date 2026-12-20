// ==================== 1. DATA & STATE ====================

let appState = {
  currentMode: 'course', // 'course', 'notebook', 'ai'
  currentChapterIdx: 0,
  currentChapterTab: 'learn',
  completedChapters: new Set(),
  quizAnswers: {},
  quizBestScores: {},   // { chIdx: { correct: N, total: N, pts: N } } — permanent record
  retakeMode: {},       // { chIdx: true } — active practice retakes (not persisted)
  totalScore: 0,
  soundEnabled: true,
  geminiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
  aiResponseMode: 'instant', // 'instant' | 'thinking'
  theme: 'dark',
  studentName: 'Abraz Baloch Mentee'
};

// Storage Keys
const STORAGE_KEY_STATE = 'py_seekho_v1_state';
const STORAGE_KEY_KEY = 'py_seekho_gemini_api_key';

function loadPersistedData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STATE);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed.completed) appState.completedChapters = new Set(parsed.completed);
      if (parsed.quizAnswers) appState.quizAnswers = parsed.quizAnswers;
      if (parsed.quizBestScores) appState.quizBestScores = parsed.quizBestScores;
      if (parsed.retakeMode) appState.retakeMode = parsed.retakeMode;
      if (parsed.totalScore !== undefined) appState.totalScore = parsed.totalScore;
      if (parsed.currentChapterIdx !== undefined) appState.currentChapterIdx = parsed.currentChapterIdx;
      if (parsed.studentName) appState.studentName = parsed.studentName;
      if (parsed.soundEnabled !== undefined) appState.soundEnabled = parsed.soundEnabled;
    }
    const savedKey = localStorage.getItem(STORAGE_KEY_KEY);
    if (savedKey) appState.geminiApiKey = savedKey.replace(/['"\s]/g, '');
    const savedModel = localStorage.getItem('py_seekho_gemini_model');
    if (savedModel && !savedModel.startsWith('gemini-1.5')) {
      appState.geminiModel = savedModel;
    }
    const savedAiMode = localStorage.getItem('py_seekho_ai_response_mode');
    if (savedAiMode === 'instant' || savedAiMode === 'thinking') {
      appState.aiResponseMode = savedAiMode;
    }
    const savedTheme = localStorage.getItem('py_seekho_theme');
    if (savedTheme) appState.theme = savedTheme;
  } catch(e) {
    console.warn("Storage load error", e);
  }
}

function persistData() {
  try {
    const data = {
      completed: Array.from(appState.completedChapters),
      quizAnswers: appState.quizAnswers,
      quizBestScores: appState.quizBestScores,
      retakeMode: appState.retakeMode,
      totalScore: appState.totalScore,
      currentChapterIdx: appState.currentChapterIdx,
      studentName: appState.studentName,
      soundEnabled: appState.soundEnabled
    };
    localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(data));
    if (appState.geminiApiKey !== undefined) localStorage.setItem(STORAGE_KEY_KEY, appState.geminiApiKey);
    if (appState.geminiModel) localStorage.setItem('py_seekho_gemini_model', appState.geminiModel);
    if (appState.aiResponseMode) localStorage.setItem('py_seekho_ai_response_mode', appState.aiResponseMode);
  } catch(e) {
    console.warn("Storage save error", e);
  }
}

// ==================== 2. SOUND EFFECTS (Web Audio API) ====================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function getAudioContext() {
  if (!audioCtx && AudioCtx) audioCtx = new AudioCtx();
  return audioCtx;
}

function playAudioEffect(type) {
  if (!appState.soundEnabled) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'correct') {
      osc.frequency.setValueAtTime(523.25, ctx.currentTime);
      osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.16);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === 'wrong') {
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(160, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } else if (type === 'fanfare') {
      [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.connect(g); g.connect(ctx.destination);
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.1, ctx.currentTime + i * 0.1);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.1 + 0.3);
        o.start(ctx.currentTime + i * 0.1);
        o.stop(ctx.currentTime + i * 0.1 + 0.3);
      });
    }
  } catch(e) {}
}

// ==================== 3. TOAST NOTIFICATIONS ====================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  const icon = type === 'success'? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M20 6L9 17l-5-5"/></svg>': type === 'error'? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M18 6L6 18M6 6l12 12"/></svg>': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>';
  toast.className = 'custom-toast';
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => { if (toast.parentNode) toast.parentNode.removeChild(toast); }, 300);
  }, 3500);
}

// ==================== 4. PYODIDE PYTHON WASM ENGINE & SIMULATOR ====================
let pyodideInstance = null;
let pyodideState = 'unloaded';
let pyodideGlobalEnv = {};

async function initPyodideKernel() {
  if (pyodideState === 'loading' || pyodideState === 'ready') return;
  pyodideState = 'loading';
  updateKernelPill('loading', 'Loading Python 3.12...');
  
  try {
    if (typeof loadPyodide !== 'function') {
      await new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
        sc.onload = resolve;
        sc.onerror = () => reject(new Error('Pyodide script failed to load'));
        document.head.appendChild(sc);
      });
    }
    if (typeof loadPyodide === 'function') {
      pyodideInstance = await loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/"
      });
      await pyodideInstance.runPythonAsync(`
import sys
import io

class WebCapture(io.StringIO):
    def __init__(self):
        super().__init__()
    def write(self, s):
        super().write(s)

sys.stdout = WebCapture()
sys.stderr = WebCapture()
`);
      pyodideState = 'ready';
      updateKernelPill('ready', 'Python 3.12 (Pyodide Kernel)');
      showToast(' Python 3.12 Kernel Ready in browser!', 'success');
    } else {
      throw new Error('loadPyodide not found');
    }
  } catch(err) {
    console.warn("Pyodide fallback to offline simulator", err);
    pyodideState = 'failed';
    updateKernelPill('simulator', 'Simulator Engine (Offline)');
  }
}

function updateKernelPill(status, text) {
  const dot = document.getElementById('kernel-dot');
  const lbl = document.getElementById('kernel-label');
  const nbBadge = document.getElementById('nb-kernel-badge');
  if (dot) {
    dot.className = status === 'ready' 
      ? 'w-2 h-2 rounded-full bg-success' 
      : status === 'loading' 
      ? 'w-2 h-2 rounded-full bg-warning animate-pulse' 
      : 'w-2 h-2 rounded-full bg-info';
  }
  if (lbl) lbl.textContent = text;
  if (nbBadge) {
    nbBadge.textContent = status === 'loading' ? 'Starting Kernel...' : 'Python 3.13 (XPython)';
  }
}

async function runPythonCode(code) {
  if (pyodideState === 'ready' && pyodideInstance) {
    try {
      await pyodideInstance.runPythonAsync(`
import sys
sys.stdout.seek(0)
sys.stdout.truncate(0)
sys.stderr.seek(0)
sys.stderr.truncate(0)
`);
      const evalResult = await pyodideInstance.runPythonAsync(code);
      const stdout = await pyodideInstance.runPythonAsync("sys.stdout.getvalue()");
      const stderr = await pyodideInstance.runPythonAsync("sys.stderr.getvalue()");

      let output = "";
      if (stdout) output += stdout;
      if (stderr) output += (output ? "\n" : "") + stderr;
      if (evalResult !== undefined && evalResult !== null && String(evalResult) !== 'None') {
        if (output && !output.endsWith('\n')) output += '\n';
        output += String(evalResult);
      }
      return { success: true, output: output || "(Code executed successfully with no output)" };
    } catch(err) {
      return { success: false, output: String(err.message || err) };
    }
  } else {
    return simulatePythonCode(code);
  }
}

// Fallback Simulator
function simulatePythonCode(code) {
  try {
    let out = [];
    const lines = code.split('\n');
    for (let line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      
      if (trimmed.startsWith('print(') && trimmed.endsWith(')')) {
        const inner = trimmed.slice(6, -1);
        out.push(evalSimExpr(inner, pyodideGlobalEnv));
      } else if (trimmed.includes('=') && !trimmed.includes('==') && !trimmed.startsWith('if') && !trimmed.startsWith('for')) {
        const parts = trimmed.split('=');
        const vname = parts[0].trim();
        const vexpr = parts.slice(1).join('=').trim();
        if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(vname)) {
          pyodideGlobalEnv[vname] = evalSimExpr(vexpr, pyodideGlobalEnv);
        }
      }
    }
    return { success: true, output: out.length ? out.join('\n') : '(Code executed successfully)' };
  } catch(e) {
    return { success: false, output: 'Syntax/Execution Error: ' + e.message };
  }
}

function evalSimExpr(expr, scope) {
  expr = expr.trim();
  if ((expr.startsWith('"') && expr.endsWith('"')) || (expr.startsWith("'") && expr.endsWith("'"))) {
    return expr.slice(1, -1);
  }
  if (expr.startsWith('f"') || expr.startsWith("f'")) {
    let s = expr.slice(2, -1);
    return s.replace(/\{(.+?)\}/g, (_, g) => evalSimExpr(g, scope));
  }
  if (!isNaN(expr) && expr !== '') return Number(expr);
  if (expr === 'True') return true;
  if (expr === 'False') return false;
  if (scope[expr] !== undefined) return scope[expr];
  try {
    let code = expr;
    for (let k in scope) {
      code = code.replace(new RegExp('\\b' + k + '\\b', 'g'), JSON.stringify(scope[k]));
    }
    return Function('"use strict"; return (' + code + ')')();
  } catch(e) {
    return expr;
  }
}

// ==================== 5. JUPYTER NOTEBOOK STATE & ACTIONS (Authentic JupyterLab 7) ====================
let notebookState = {
  title: 'Untitled.ipynb',
  executionCounter: 1,
  focusedCellId: 'nb_c2',
  // id: 'nb_c3'
  clipboardCell: null,
  cells: [
    {
      id: 'nb_c1',
      type: 'code',
      content: '',
      output: '',
      status: 'idle',
      execCount: null
    },
    {
      id: 'nb_c2',
      type: 'code',
      content: '',
      output: '',
      status: 'idle',
      execCount: null
    }
  ]
};

function syncAllCellEditorsFromDOM() {
  notebookState.cells.forEach(c => {
    const el = document.getElementById(`editor-${c.id}`);
    if (el) c.content = el.value;
  });
}

function autoResizeJupyterTextarea(el) {
  if (!el) return;
  el.style.height = '32px';
  const sc = el.scrollHeight;
  el.style.height = Math.max(32, sc) + 'px';
}

function renderNotebook() {
  const container = document.getElementById('notebook-cells-container');
  if (!container) return;
  container.innerHTML = '';

  if (!notebookState.focusedCellId && notebookState.cells.length) {
    notebookState.focusedCellId = notebookState.cells[0].id;
  }

  notebookState.cells.forEach((cell, idx) => {
    const isFocused = cell.id === notebookState.focusedCellId;
    const row = document.createElement('div');
    row.className = `jp-cell-row ${isFocused ? 'focused' : ''}`;
    row.id = `cell-card-${cell.id}`;
    row.onclick = () => { setFocusedCell(cell.id); };

    const promptStr = cell.status === 'running'
      ? '[*]:'
      : cell.type === 'code'
      ? `[${cell.execCount !== null ? cell.execCount : ' '}]:`
      : '';

    // 6 Authentic Jupyter In-Cell Action Buttons (Duplicate, Move Up, Move Down, Insert Above, Insert Below, Delete) + Ask Abraz
    const actionsToolbar = `
      <div class="jp-cell-actions" onclick="event.stopPropagation();">
        <button type="button" class="jp-cell-action-btn" onclick="askGeminiAboutCode('${cell.id}')" title="Ask Abraz AI about this cell">
          
        </button>
        <button type="button" class="jp-cell-action-btn" onclick="duplicateCell('${cell.id}')" title="Duplicate this cell">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/><path d="M15.5 12.5v6M12.5 15.5h6"/></svg>
        </button>
        <button type="button" class="jp-cell-action-btn" onclick="moveCell('${cell.id}', -1)" ${idx === 0 ? 'disabled' : ''} title="Move this cell up">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
        </button>
        <button type="button" class="jp-cell-action-btn" onclick="moveCell('${cell.id}', 1)" ${idx === notebookState.cells.length - 1 ? 'disabled' : ''} title="Move this cell down">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M19 12l-7 7-7-7"/></svg>
        </button>
        <button type="button" class="jp-cell-action-btn" onclick="insertCellRelative('${cell.id}', 'above')" title="Insert a cell above">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v8M8 7h8"/><rect x="3" y="14" width="18" height="6" rx="1"/></svg>
        </button>
        <button type="button" class="jp-cell-action-btn" onclick="insertCellRelative('${cell.id}', 'below')" title="Insert a cell below">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="6" rx="1"/><path d="M12 13v8M8 17h8"/></svg>
        </button>
        <button type="button" class="jp-cell-action-btn" onclick="deleteCell('${cell.id}')" title="Delete this cell">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14z"/></svg>
        </button>
      </div>
    `;

    if (cell.type === 'code' || cell.type === 'raw') {
      row.innerHTML = `
        <div class="jp-cell-input-row">
          <div class="jp-blue-bar"></div>
          <div class="jp-prompt">${promptStr}</div>
          <div class="jp-input-container">
            <textarea class="jp-code-textarea" id="editor-${cell.id}" rows="1" spellcheck="false"
              onfocus="setFocusedCell('${cell.id}')"
              oninput="autoResizeJupyterTextarea(this); updateCellContent('${cell.id}', this.value)"
              onkeydown="handleCellKeyDown(event, '${cell.id}')">${escapeHtml(cell.content)}</textarea>
            ${actionsToolbar}
          </div>
        </div>
        ${cell.output ? `
          <div class="jp-cell-output-row">
            <div class="jp-output-prompt">[${cell.execCount !== null ? cell.execCount : ' '}]:</div>
            <div class="jp-output-box ${cell.status === 'error'? 'error': ''}">${escapeHtml(cell.output)}${cell.status === 'error'? `<div class="mt-2"><button type="button" class="btn btn-xs btn-error btn-outline text-[11px]" onclick="askGeminiToFix('${cell.id}')"> Fix Error with Abraz</button></div>`: ''}</div>
          </div>
        ` : ''}
      `;
    } else {
      // Markdown cell
      const isEditingMd = cell.editing === true || !cell.content.trim();
      const renderedHtml = window.marked ? marked.parse(cell.content || '*Empty Markdown cell (double-click to edit)*') : escapeHtml(cell.content);
      row.innerHTML = `
        <div class="jp-cell-input-row">
          <div class="jp-blue-bar"></div>
          <div class="jp-prompt"></div>
          <div class="jp-input-container" style="${!isEditingMd ? 'background:#ffffff; border-color:transparent;' : ''}">
            <div class="jp-md-rendered ${isEditingMd ? 'hidden' : ''}" id="md-view-${cell.id}" ondblclick="toggleMarkdownEdit('${cell.id}', true)">
              ${renderedHtml}
            </div>
            <textarea class="jp-code-textarea ${isEditingMd ? '' : 'hidden'}" id="editor-${cell.id}" rows="1"
              placeholder="Markdown text likhein (Shift+Enter to render)..."
              onfocus="setFocusedCell('${cell.id}')"
              oninput="autoResizeJupyterTextarea(this); updateCellContent('${cell.id}', this.value)"
              onblur="toggleMarkdownEdit('${cell.id}', false)"
              onkeydown="handleCellKeyDown(event, '${cell.id}')">${escapeHtml(cell.content)}</textarea>
            ${actionsToolbar}
          </div>
        </div>
      `;
    }

    container.appendChild(row);
    const ta = document.getElementById(`editor-${cell.id}`);
    if (ta) autoResizeJupyterTextarea(ta);
  });

  syncToolbarCellTypeDropdown();
}

function updateCellContent(id, val) {
  const cell = notebookState.cells.find(c => c.id === id);
  if (cell) cell.content = val;
}

function syncToolbarCellTypeDropdown() {
  const sel = document.getElementById('jp-cell-type-select');
  if (!sel) return;
  const cell = notebookState.cells.find(c => c.id === notebookState.focusedCellId);
  if (cell) sel.value = cell.type || 'code';
}

function setFocusedCell(id) {
  notebookState.focusedCellId = id;
  document.querySelectorAll('.jp-cell-row').forEach(c => c.classList.remove('focused'));
  const card = document.getElementById(`cell-card-${id}`);
  if (card) card.classList.add('focused');
  syncToolbarCellTypeDropdown();
}

function handleCellKeyDown(e, id) {
  if (e.key === 'Enter' && e.shiftKey) {
    e.preventDefault();
    executeCellAndAdvance(id);
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    const target = e.target;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    target.value = target.value.substring(0, start) + "    " + target.value.substring(end);
    target.selectionStart = target.selectionEnd = start + 4;
    updateCellContent(id, target.value);
  }
}

async function executeCell(id) {
  syncAllCellEditorsFromDOM();
  const cell = notebookState.cells.find(c => c.id === id);
  if (!cell) return;

  if (cell.type === 'markdown') {
    cell.editing = false;
    renderNotebook();
    return;
  }
  if (cell.type === 'raw') {
    renderNotebook();
    return;
  }

  const kCircle = document.getElementById('jp-kernel-circle');
  if (kCircle) kCircle.classList.add('busy');

  cell.status = 'running';
  renderNotebook();

  const res = await runPythonCode(cell.content);
  cell.execCount = notebookState.executionCounter++;
  cell.status = res.success ? 'success' : 'error';
  cell.output = res.output === '(Code executed successfully with no output)' || res.output === '(Code executed successfully)' ? '' : res.output;
  if (kCircle) kCircle.classList.remove('busy');
  renderNotebook();
}

async function executeCellAndAdvance(id) {
  await executeCell(id);
  const idx = notebookState.cells.findIndex(c => c.id === id);
  if (idx !== -1 && idx < notebookState.cells.length - 1) {
    const nextId = notebookState.cells[idx + 1].id;
    setFocusedCell(nextId);
    const nextTa = document.getElementById(`editor-${nextId}`);
    if (nextTa) nextTa.focus();
  } else {
    // At the last cell: insert a new blank cell below and focus it, just like Jupyter!
    insertCellRelative(id, 'below');
  }
}

async function executeAllNotebookCells() {
  syncAllCellEditorsFromDOM();
  for (let cell of notebookState.cells) {
    if (cell.type === 'code' && cell.content.trim()) {
      await executeCell(cell.id);
    } else if (cell.type === 'markdown') {
      cell.editing = false;
    }
  }
  renderNotebook();
  showToast(' All cells executed!', 'success');
}

function addNotebookCell(type = 'code') {
  syncAllCellEditorsFromDOM();
  const newId = 'nb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const newCell = {
    id: newId,
    type: type,
    content: '',
    output: '',
    status: 'idle',
    execCount: null,
    editing: type === 'markdown'
  };
  const curIdx = notebookState.cells.findIndex(c => c.id === notebookState.focusedCellId);
  if (curIdx !== -1) {
    notebookState.cells.splice(curIdx + 1, 0, newCell);
  } else {
    notebookState.cells.push(newCell);
  }
  notebookState.focusedCellId = newId;
  renderNotebook();
  const ta = document.getElementById(`editor-${newId}`);
  if (ta) ta.focus();
}

function insertCellRelative(refId, pos) {
  syncAllCellEditorsFromDOM();
  const idx = notebookState.cells.findIndex(c => c.id === refId);
  if (idx === -1) return addNotebookCell('code');
  const newId = 'nb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const newCell = {
    id: newId,
    type: 'code',
    content: '',
    output: '',
    status: 'idle',
    execCount: null
  };
  const insertIdx = pos === 'above' ? idx : idx + 1;
  notebookState.cells.splice(insertIdx, 0, newCell);
  notebookState.focusedCellId = newId;
  renderNotebook();
  const ta = document.getElementById(`editor-${newId}`);
  if (ta) ta.focus();
}

function duplicateCell(id) {
  syncAllCellEditorsFromDOM();
  const idx = notebookState.cells.findIndex(c => c.id === id);
  if (idx === -1) return;
  const orig = notebookState.cells[idx];
  const copyId = 'nb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  notebookState.cells.splice(idx + 1, 0, {
    id: copyId,
    type: orig.type,
    content: orig.content,
    output: orig.output,
    status: orig.status,
    execCount: orig.execCount
  });
  notebookState.focusedCellId = copyId;
  renderNotebook();
}

function cutFocusedCell() {
  syncAllCellEditorsFromDOM();
  if (!notebookState.focusedCellId) return;
  const idx = notebookState.cells.findIndex(c => c.id === notebookState.focusedCellId);
  if (idx === -1) return;
  notebookState.clipboardCell = { ...notebookState.cells[idx] };
  if (notebookState.cells.length > 1) {
    notebookState.cells.splice(idx, 1);
    const nextFocus = notebookState.cells[Math.min(idx, notebookState.cells.length - 1)];
    notebookState.focusedCellId = nextFocus ? nextFocus.id : null;
  } else {
    notebookState.cells[0].content = '';
    notebookState.cells[0].output = '';
    notebookState.cells[0].execCount = null;
  }
  renderNotebook();
}

function copyFocusedCell() {
  syncAllCellEditorsFromDOM();
  const cell = notebookState.cells.find(c => c.id === notebookState.focusedCellId);
  if (!cell) return;
  notebookState.clipboardCell = { ...cell };
  showToast(' Cell copied to clipboard', 'info');
}

function pasteCellBelow() {
  syncAllCellEditorsFromDOM();
  if (!notebookState.clipboardCell) return;
  const idx = notebookState.cells.findIndex(c => c.id === notebookState.focusedCellId);
  const newId = 'nb_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
  const pasted = {
    ...notebookState.clipboardCell,
    id: newId,
    execCount: null
  };
  if (idx !== -1) notebookState.cells.splice(idx + 1, 0, pasted);
  else notebookState.cells.push(pasted);
  notebookState.focusedCellId = newId;
  renderNotebook();
}

function changeFocusedCellType(newType) {
  syncAllCellEditorsFromDOM();
  const cell = notebookState.cells.find(c => c.id === notebookState.focusedCellId);
  if (!cell) return;
  cell.type = newType;
  if (newType === 'markdown') {
    cell.editing = true;
    cell.output = '';
  }
  renderNotebook();
}

function deleteCell(id) {
  syncAllCellEditorsFromDOM();
  if (notebookState.cells.length <= 1) {
    notebookState.cells[0].content = '';
    notebookState.cells[0].output = '';
    notebookState.cells[0].execCount = null;
    renderNotebook();
    return;
  }
  const idx = notebookState.cells.findIndex(c => c.id === id);
  notebookState.cells = notebookState.cells.filter(c => c.id !== id);
  if (notebookState.focusedCellId === id) {
    const nextCell = notebookState.cells[Math.min(idx, notebookState.cells.length - 1)];
    notebookState.focusedCellId = nextCell ? nextCell.id : null;
  }
  renderNotebook();
}

function moveCell(id, dir) {
  syncAllCellEditorsFromDOM();
  const idx = notebookState.cells.findIndex(c => c.id === id);
  if (idx === -1) return;
  const targetIdx = idx + dir;
  if (targetIdx < 0 || targetIdx >= notebookState.cells.length) return;
  const temp = notebookState.cells[idx];
  notebookState.cells[idx] = notebookState.cells[targetIdx];
  notebookState.cells[targetIdx] = temp;
  notebookState.focusedCellId = id;
  renderNotebook();
}

function toggleMarkdownEdit(id, isEdit) {
  syncAllCellEditorsFromDOM();
  const cell = notebookState.cells.find(c => c.id === id);
  if (!cell) return;
  cell.editing = isEdit;
  renderNotebook();
  if (isEdit) {
    const editor = document.getElementById(`editor-${id}`);
    if (editor) editor.focus();
  }
}

function clearAllNotebookOutputs() {
  notebookState.cells.forEach(c => { c.output = ''; c.status = 'idle'; c.execCount = null; });
  renderNotebook();
  showToast('Outputs cleared', 'info');
}

function restartNotebookKernel() {
  pyodideGlobalEnv = {};
  clearAllNotebookOutputs();
  showToast(' Kernel restarted & memory cleared!', 'success');
}

function exportNotebookFile() {
  const nbFormat = {
    nbformat: 4,
    nbformat_minor: 2,
    metadata: { language_info: { name: "python", version: "3.12" } },
    cells: notebookState.cells.map(c => ({
      cell_type: c.type,
      metadata: {},
      source: c.content.split('\n').map(l => l + '\n'),
      outputs: c.output ? [{ output_type: "stream", name: "stdout", text: [c.output] }] : [],
      execution_count: c.execCount
    }))
  };
  const blob = new Blob([JSON.stringify(nbFormat, null, 2)], { type: "application/json" });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = notebookState.title || "notebook.ipynb";
  a.click();
  showToast(" Notebook exported as.ipynb!", "success");
}

function loadChapterToNotebook(idx) {
  const ch = chaptersData[idx];
  if (!ch) return;
  const newCells = [
    {
      id: 'nb_' + Date.now() + '_1',
      type: 'markdown',
      content: `##  Chapter ${idx + 1}: ${ch.title}\n**${ch.subtitle}**\n\n${ch.learn.intro}`,
      rendered: true
    }
  ];
  ch.learn.examples.forEach((ex, i) => {
    newCells.push({
      id: 'nb_' + Date.now() + '_ex_' + i,
      type: 'code',
      content: `# Example: ${ex.title}\n${ex.code}`,
      output: '',
      status: 'idle',
      execCount: null
    });
  });
  if (ch.practice && ch.practice.length) {
    ch.practice.forEach((p, i) => {
      newCells.push({
        id: 'nb_' + Date.now() + '_p_' + i,
        type: 'code',
        content: `#  Practice Exercise: ${p.title}\n# ${p.desc}\n\n${p.starter}`,
        output: '',
        status: 'idle',
        execCount: null
      });
    });
  }
  notebookState.cells = newCells;
  const firstCodeCell = newCells.find(c => c.type === 'code') || newCells[0];
  notebookState.focusedCellId = firstCodeCell ? firstCodeCell.id : null;
  notebookState.title = `Ch${idx + 1}_${ch.title.replace(/[^a-zA-Z0-9]/g, '_')}.ipynb`;
  const titleInput = document.getElementById('notebook-title-input');
  if (titleInput) titleInput.value = notebookState.title;
  switchAppMode('notebook');
  renderNotebook();
  showToast(` Loaded Ch ${idx + 1} into Jupyter Notebook!`, 'success');
}

// ==================== 6. GEMINI AI ASSISTANT & REASONING MODE ENGINE ====================
let aiChatHistory = [];

// ==================== PROVIDER AUTO-DETECTION ====================
const AI_PROVIDERS = {
  gemini: {
    name: 'Google Gemini',
    icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/></svg>',
    color: 'text-info',
    modelInstant:  'gemini-2.5-flash',
    modelThinking: 'gemini-2.5-pro',
    test: k => /^AIza/.test(k)
  },
  openai: {
    name: 'OpenAI',
    icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M13 2L3 14h9l-1 8 10-12h-9z"/></svg>',
    color: 'text-success',
    modelInstant:  'gpt-4o-mini',
    modelThinking: 'gpt-4o',
    test: k => /^sk-proj-/.test(k) || (/^sk-/.test(k) && !/^sk-ant-/.test(k) && !/^sk-or-/.test(k))
  },
  groq: {
    name: 'Groq',
    icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M13 2L3 14h9l-1 8 10-12h-9z"/></svg>',
    color: 'text-warning',
    modelInstant:  'llama-3.3-70b-versatile',
    modelThinking: 'deepseek-r1-distill-llama-70b',
    test: k => /^gsk_/.test(k)
  },
  anthropic: {
    name: 'Anthropic Claude',
    icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.5A2.5 2.5 0 0 0 4.5 7.5 2.5 2.5 0 0 0 3 10a2.5 2.5 0 0 0 1.5 2.3A2.5 2.5 0 0 0 6 17a2.5 2.5 0 0 0 3.5 2.3V2zM14.5 2A2.5 2.5 0 0 1 17 4.5v.5a2.5 2.5 0 0 1 2.5 2.5A2.5 2.5 0 0 1 21 10a2.5 2.5 0 0 1-1.5 2.3A2.5 2.5 0 0 1 18 17a2.5 2.5 0 0 1-3.5 2.3V2z"/></svg>',
    color: 'text-secondary',
    modelInstant:  'claude-3-5-haiku-latest',
    modelThinking: 'claude-3-7-sonnet-latest',
    test: k => /^sk-ant-/.test(k)
  },
  openrouter: {
    name: 'OpenRouter',
    icon: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/></svg>',
    color: 'text-accent',
    modelInstant:  'google/gemini-2.5-flash',
    modelThinking: 'meta-llama/llama-3.3-70b-instruct',
    test: k => /^sk-or-/.test(k)
  }
};

function detectProvider(key) {
  if (!key) return null;
  const k = key.trim();
  for (const [id, p] of Object.entries(AI_PROVIDERS)) {
    if (p.test(k)) return { id, ...p };
  }
  return null;
}

function getProviderModel(provider, mode) {
  if (!provider) return 'gemini-2.5-flash';
  return mode === 'thinking' ? provider.modelThinking : provider.modelInstant;
}

// ==================== RAG ENGINE ====================
// Build a lightweight in-memory keyword index across all 48 chapters
// Called once after chaptersData is available (see initRagIndex())
let _ragIndex = null;

function initRagIndex() {
  if (_ragIndex) return;
  _ragIndex = chaptersData.map(ch => {
    // Gather all searchable text from the chapter
    const textParts = [
      ch.title,
      ch.subtitle || '',
      ch.tier || '',
      (ch.learn?.intro || '').replace(/<[^>]+>/g, ''),
      ...(ch.learn?.points || []).map(p => `${p.heading} ${p.text} ${p.highlight || ''}`),
      ...(ch.learn?.examples || []).map(e => `${e.title || ''} ${e.code || ''}`),
      ...(ch.practice || []).map(p => `${p.title} ${p.desc}`),
      ...(ch.quiz || []).map(q => `${q.q} ${(q.options || []).join(' ')}`)
    ];
    const fullText = textParts.join(' ').toLowerCase();
    // Extract keywords (words >= 3 chars, stripped of HTML)
    const keywords = [...new Set(fullText.match(/[a-z_]{3,}/g) || [])];
    return { ch, keywords, fullText };
  });
}

// Fuzzy-ish token overlap: returns a similarity score 0..N
function ragScore(queryTokens, entry) {
  let score = 0;
  for (const qt of queryTokens) {
    if (qt.length < 2) continue;
    for (const kw of entry.keywords) {
      if (kw === qt)              { score += 4; break; }
      if (kw.startsWith(qt))     { score += 2; break; }
      if (qt.startsWith(kw) && kw.length >= 4) { score += 2; break; }
      // Simple 1-char typo tolerance: share first 3 chars
      if (qt.length >= 4 && kw.length >= 4 && qt.slice(0, 3) === kw.slice(0, 3)) { score += 1; break; }
    }
  }
  return score;
}

// Return top-K most relevant chapters for a query string
function ragSearch(query, topK = 3) {
  initRagIndex();
  const tokens = query.toLowerCase().match(/[a-z_]{2,}/g) || [];
  const scored = _ragIndex.map(entry => ({ ch: entry.ch, score: ragScore(tokens, entry) }));
  scored.sort((a, b) => b.score - a.score);
  return scored.filter(r => r.score > 0).slice(0, topK).map(r => r.ch);
}

// Build the rich context string to inject into the system prompt
function buildRagContext(query) {
  const currentCh = chaptersData[appState.currentChapterIdx] || chaptersData[0];
  const topChapters = ragSearch(query, 3);

  // Always include current chapter; merge with RAG results (deduplicate by id)
  const seen = new Set();
  const relevant = [currentCh, ...topChapters].filter(ch => {
    if (seen.has(ch.id)) return false;
    seen.add(ch.id);
    return true;
  }).slice(0, 4);

  // Also grab any code currently in practice editor
  let editorCode = '';
  const practiceEl = document.querySelector('.code-editor-textarea');
  if (practiceEl && practiceEl.value && practiceEl.value.trim()) {
    editorCode = `\nStudent ka abhi ka code (Practice Editor):\n\`\`\`python\n${practiceEl.value.trim()}\n\`\`\`\n`;
  }

  const ctxParts = relevant.map(ch => {
    const ex = ch.learn?.examples?.[0];
    const pts = (ch.learn?.points || []).map(p => `  • ${p.heading}: ${p.text.replace(/<[^>]+>/g, '')}`).join('\n');
    return `--- Chapter ${ch.id}: ${ch.title} (${ch.subtitle || ''}) ---
${(ch.learn?.intro || '').replace(/<[^>]+>/g, '')}
${pts}${ex ? `\nMisaal:\n\`\`\`python\n${ex.code}\n\`\`\`` : ''}`;
  });

  const chapterList = chaptersData.map(c => `Ch ${c.id}: ${c.title}`).join(' | ');
  return `Course: Python Seekho (48 chapters, Roman Urdu). Chapter index: ${chapterList}\n\nMatlab wale chapters:\n${ctxParts.join('\n\n')}${editorCode}`;
}

// ==================== PROVIDER-AWARE API DISPATCHER ====================
// Calls the right provider endpoint based on the detected key prefix
async function callProviderApi(prompt, systemContext, isTestPing, mode) {
  const rawKey = (appState.geminiApiKey || '').replace(/['"\s]/g, '');
  const provider = detectProvider(rawKey);

  if (!rawKey || !provider) {
    return generateOfflineAiResponse(prompt, systemContext, mode);
  }

  // Auto-select model based on provider + mode (unless user manually set one)
  const model = appState._userPickedModel
    ? (appState.geminiModel || getProviderModel(provider, mode))
    : getProviderModel(provider, mode);

  if (provider.id === 'gemini') {
    return callGeminiApi(prompt, systemContext, isTestPing, mode);
  } else if (provider.id === 'openai' || provider.id === 'groq' || provider.id === 'openrouter') {
    return callOpenAICompatibleApi(rawKey, provider, model, prompt, systemContext, isTestPing, mode);
  } else if (provider.id === 'anthropic') {
    return callAnthropicApi(rawKey, model, prompt, systemContext, isTestPing, mode);
  }
  return callGeminiApi(prompt, systemContext, isTestPing, mode);
}

// OpenAI-compatible endpoint (OpenAI, Groq, OpenRouter)
async function callOpenAICompatibleApi(key, provider, model, prompt, context, isTestPing, mode) {
  const ENDPOINTS = {
    openai:     'https://api.openai.com/v1/chat/completions',
    groq:       'https://api.groq.com/openai/v1/chat/completions',
    openrouter: 'https://openrouter.ai/api/v1/chat/completions'
  };
  const endpoint = ENDPOINTS[provider.id];
  const modeDirective = mode === 'thinking'
    ? 'Pehle apni soch andar rakhein, phir comprehensive Roman Urdu + Python solution dein.'
    : 'Directly aur concisely jawab dein, bilkul bhi filler mat likhein.';

  const systemMsg = `Aap Ask Abraz hain — ek expert aur meharbaan AI Python mentor jo Pakistani students ko Roman Urdu aur clear English mein padhate hain. Abraz Baloch ne banaya (AI Developer & SMIT Mentee).
${modeDirective}
Rules: sawal ka seedha jawab pehle dein, phir tafseel; student ki zubaan (Roman Urdu/Hinglish ya English) match karein; code sawal par mukammal chalne wala Python example aur line-by-line wazahat dein; course context se relevant chapter cite karein (jaise "Ch 12: Functions"); pichli baaton ka context yaad rakhein; adhure ya generic jawab na dein.
Hamesha code Markdown code blocks mein likhein.
${context ? `\nContext:\n${context}` : ''}`;

  const messages = isTestPing
    ? [{ role: 'user', content: 'Reply with: OK' }]
    : [
        { role: 'system', content: systemMsg },
        ...aiChatHistory.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
        { role: 'user', content: prompt }
      ];

  const body = { model, messages };
  if (!isTestPing) {
    body.temperature = mode === 'thinking' ? 0.7 : 0.6;
    body.max_tokens = mode === 'thinking' ? 4096 : 2048;
  }

  const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${key}` };
  if (provider.id === 'openrouter') {
    headers['HTTP-Referer'] = 'https://python-seekho.vercel.app';
    headers['X-Title'] = 'Python Seekho';
  }

  try {
    const res = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const reply = data.choices?.[0]?.message?.content || 'OK';
      if (!isTestPing) {
        aiChatHistory.push({ role: 'user', text: prompt, mode });
        aiChatHistory.push({ role: 'model', text: reply, mode });
      }
      return reply;
    }
    const errMsg = data.error?.message || `HTTP ${res.status}`;
    if (res.status === 429) return `**Rate limit / quota khatam (${provider.name}):** ${errMsg}\n\nThodi der baad try karein ya Settings mein doosra provider chunein.`;
    if (res.status === 401 || res.status === 403) return `**API key ka masla (${provider.name}):** ${errMsg}\n\nSettings khol kar key dobara check karein.`;
    return `**${provider.name} Error:** ${errMsg}`;
  } catch (e) {
    return `**Network Error (${provider.name}):** ${e.message}`;
  }
}

// Anthropic Claude endpoint
async function callAnthropicApi(key, model, prompt, context, isTestPing, mode) {
  const systemContent = `Aap Ask Abraz hain — ek expert AI Python mentor (Roman Urdu + English). Abraz Baloch ne banaya.
${mode === 'thinking' ? 'Gehri soch ke sath comprehensive jawab dein.' : 'Fast aur direct jawab dein.'}
Rules: seedha jawab pehle, phir tafseel; student ki zubaan match karein; code par mukammal runnable Python example; relevant chapter cite karein; pichli baaton ka context yaad rakhein.
Hamesha code Markdown blocks mein likhein.${context ? `\n\nContext:\n${context}` : ''}`;

  const messages = isTestPing
    ? [{ role: 'user', content: 'Reply with: OK' }]
    : [
        ...aiChatHistory.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),
        { role: 'user', content: prompt }
      ];

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': key,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({ model, messages, system: systemContent, max_tokens: mode === 'thinking' ? 4096 : 2048 })
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const reply = data.content?.[0]?.text || 'OK';
      if (!isTestPing) {
        aiChatHistory.push({ role: 'user', text: prompt, mode });
        aiChatHistory.push({ role: 'model', text: reply, mode });
      }
      return reply;
    }
    if (res.status === 429) return `**Rate limit / quota khatam (Anthropic):** ${data.error?.message || 'HTTP 429'}\n\nThodi der baad try karein.`;
    if (res.status === 401 || res.status === 403) return `**API key ka masla (Anthropic):** ${data.error?.message || 'HTTP ' + res.status}\n\nSettings khol kar key dobara check karein.`;
    return `**Anthropic Claude Error:** ${data.error?.message || `HTTP ${res.status}`}`;
  } catch (e) {
    return `**Network Error (Anthropic):** ${e.message}`;
  }
}

const VALID_AI_MODES = ['instant', 'thinking'];

const FALLBACK_GEMINI_MODELS = [
  'gemini-2.5-flash',
  'gemini-2.0-flash',
  'gemini-flash-latest',
  'gemini-2.5-pro',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash-latest'
];

// Validate and normalize response mode ('instant' | 'thinking')
function validateAiResponseMode(mode) {
  const normalized = String(mode || '').trim().toLowerCase();
  return VALID_AI_MODES.includes(normalized) ? normalized : 'instant';
}

// Check if a model natively supports Gemini 2.5 thinkingConfig (thinkingBudget)
function modelSupportsNativeThinking(modelName) {
  const m = String(modelName || '').toLowerCase();
  return m.includes('2.5-flash') || m.includes('2.5-pro') || m.includes('flash-thinking') || m.includes('gemini-flash-latest');
}

// Build model-specific generationConfig & reasoning settings based on validated mode
function buildModelReasoningConfig(modelName, validatedMode, includeNativeThinking = true) {
  const isThinking = validatedMode === 'thinking';
  const genConfig = isThinking
    ? {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 4096
      }
    : {
        temperature: 0.6,
        topP: 0.9,
        maxOutputTokens: 2048
      };

  if (includeNativeThinking && isThinking && modelSupportsNativeThinking(modelName)) {
    genConfig.thinkingConfig = {
      thinkingBudget: 4096
    };
  }
  return genConfig;
}

// Synchronize all segmented mode toggles and status labels across the app
function setAiResponseMode(newMode) {
  const validated = validateAiResponseMode(newMode);
  appState.aiResponseMode = validated;
  persistData();

  document.querySelectorAll('.ai-mode-segmented').forEach(seg => {
    seg.setAttribute('data-mode', validated);
    seg.querySelectorAll('.ai-mode-btn').forEach(btn => {
      const btnMode = btn.getAttribute('data-set-mode');
      btn.classList.toggle('active', btnMode === validated);
      btn.setAttribute('aria-checked', btnMode === validated ? 'true' : 'false');
    });
  });

  const labPill = document.getElementById('ai-lab-mode-pill');
  const labDesc = document.getElementById('ai-lab-mode-desc');
  const drawerSub = document.getElementById('drawer-mode-subtitle');

  if (validated === 'thinking') {
    if (labPill) {
      labPill.textContent = ' Thinking';
      labPill.className = 'badge badge-xs badge-secondary font-mono';
    }
    if (labDesc) labDesc.textContent = 'Deeper reasoning enabled for complex tasks & code architecture';
    if (drawerSub) drawerSub.textContent = ' Thinking Mode • Deep Reasoning Active';
  } else {
    if (labPill) {
      labPill.textContent = ' Instant';
      labPill.className = 'badge badge-xs badge-primary font-mono';
    }
    if (labDesc) labDesc.textContent = 'Fast responses with low reasoning effort';
    if (drawerSub) drawerSub.textContent = ' Instant Mode • Fast & Direct';
  }
}

async function discoverAvailableGeminiModel(apiKey) {
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.models || !Array.isArray(data.models)) return null;
    const supported = data.models.filter(m =>
      Array.isArray(m.supportedGenerationMethods) &&
      m.supportedGenerationMethods.includes('generateContent') &&
      m.name && m.name.includes('gemini')
    );
    if (!supported.length) return null;
    const flash = supported.find(m => m.name.includes('2.5-flash') || m.name.includes('2.0-flash') || m.name.includes('flash'));
    const chosen = (flash || supported[0]).name.replace(/^models\//, '');
    return chosen;
  } catch (e) {
    return null;
  }
}

async function requestGeminiModel(apiKey, modelName, baseContents, validatedMode, isTestPing = false) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const genConfig = isTestPing
    ? { maxOutputTokens: 32, temperature: 0.1 }
    : buildModelReasoningConfig(modelName, validatedMode, true);

  const payload = {
    contents: baseContents,
    generationConfig: genConfig
  };

  let res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  let data = await res.json().catch(() => ({}));

  // Handle models that do not support configurable reasoning (thinkingConfig) gracefully:
  if (!res.ok && res.status === 400 && payload.generationConfig && payload.generationConfig.thinkingConfig) {
    const errText = JSON.stringify(data).toLowerCase();
    if (errText.includes('thinking') || errText.includes('unknown name') || errText.includes('not supported') || errText.includes('invalid')) {
      const fallbackConfig = buildModelReasoningConfig(modelName, validatedMode, false);
      const retryPayload = {
        contents: baseContents,
        generationConfig: fallbackConfig
      };
      res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(retryPayload)
      });
      data = await res.json().catch(() => ({}));
    }
  }

  return { ok: res.ok, status: res.status, data };
}

function extractGeminiResponseParts(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  let thoughts = [];
  let mainText = [];
  for (const part of parts) {
    if (part.thought === true && part.text) {
      thoughts.push(part.text);
    } else if (part.text) {
      mainText.push(part.text);
    }
  }
  let fullReply = mainText.join('\n').trim();
  // Also parse <thought>...</thought> tags if emitted by non-native thinking models
  const thoughtTagMatch = fullReply.match(/<thought>([\s\S]*?)<\/thought>/i);
  if (thoughtTagMatch) {
    thoughts.push(thoughtTagMatch[1].trim());
    fullReply = fullReply.replace(/<thought>[\s\S]*?<\/thought>/i, '').trim();
  }
  return {
    reply: fullReply,
    thoughts: thoughts.join('\n\n').trim()
  };
}

async function callGeminiApi(promptText, systemContext = "", isTestPing = false, requestedMode = null) {
  const apiKey = (appState.geminiApiKey || '').replace(/['"\s]/g, '');
  const preferredModel = appState.geminiModel || 'gemini-2.5-flash';
  const validatedMode = validateAiResponseMode(requestedMode || appState.aiResponseMode);

  if (!apiKey) {
    return generateOfflineAiResponse(promptText, systemContext, validatedMode);
  }

  const modeDirective = validatedMode === 'thinking'
    ? `REASONING MODE: THINKING (HIGH EFFORT).
Before giving the final answer, enclose your step-by-step analytical reasoning inside <thought>...</thought> tags (analyzing edge cases, complexity, and root causes), then provide a comprehensive, well-structured Roman Urdu + Python solution.`
    : `REASONING MODE: INSTANT (LOW EFFORT / FAST).
Respond immediately, concisely, and directly with zero fluff. Focus on the quickest accurate answer and working code snippet.`;

  const fullSystemPrompt = `You are Ask Abraz, an expert and deeply caring AI Python programming mentor created for Pakistani students by Abraz Baloch (AI Developer & SMIT Mentee).
You teach and explain concepts in natural, friendly Roman Urdu and clear English.
${modeDirective}
Rules:
- Answer the student's exact question directly first, then explain in detail with a short example.
- Match the student's language: if they write Roman Urdu/Hinglish, reply in Roman Urdu; if English, reply in English.
- For any code question, give a complete, runnable Python example and explain each important line.
- Use the course context below; when relevant, cite the chapter like "Ch 12: Functions" and tell them to open it in the sidebar.
- Remember the earlier turns of this conversation and use them for follow-ups.
- Never give vague or generic answers; if something is unclear, ask one short clarifying question.
- Always format code in standard Markdown code blocks.`;

  // Preserve recent conversation history (up to last 6 messages) for multi-turn context
  const historyContents = isTestPing ? [] : aiChatHistory.slice(-12).map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.text }]
  }));

  const currentTurnText = isTestPing
    ? "Reply with: OK"
    : `${fullSystemPrompt}\n\nContext:\n${systemContext}\n\n[Mode: ${validatedMode.toUpperCase()}]\nStudent Question:\n${promptText}`;

  const baseContents = [
    ...historyContents,
    {
      role: "user",
      parts: [{ text: currentTurnText }]
    }
  ];

  // Prioritize reasoning-capable models first when in Thinking mode
  const candidates = [preferredModel, ...FALLBACK_GEMINI_MODELS.filter(m => m !== preferredModel)];
  let lastErrorMsg = "";
  let lastStatus = 0;

  for (const modelName of candidates) {
    try {
      const { ok, status, data } = await requestGeminiModel(apiKey, modelName, baseContents, validatedMode, isTestPing);
      if (ok) {
        if (appState.geminiModel !== modelName) {
          appState.geminiModel = modelName;
          persistData();
          const sel = document.getElementById('gemini-model-select');
          if (sel) {
            if (![...sel.options].some(o => o.value === modelName)) {
              const opt = document.createElement('option');
              opt.value = modelName;
              opt.textContent = `${modelName} (Auto-Detected)`;
              sel.appendChild(opt);
            }
            sel.value = modelName;
          }
        }
        const extracted = extractGeminiResponseParts(data);
        if (!isTestPing) {
          aiChatHistory.push({ role: 'user', text: promptText, mode: validatedMode });
          aiChatHistory.push({ role: 'model', text: extracted.reply || "OK", mode: validatedMode });
        }
        if (extracted.thoughts && validatedMode === 'thinking') {
          return `<thought>${extracted.thoughts}</thought>\n\n${extracted.reply || "OK"}`;
        }
        return extracted.reply || "OK";
      }

      lastStatus = status;
      lastErrorMsg = data.error?.message || `HTTP ${status}`;

      if (status === 400 && (lastErrorMsg.toLowerCase().includes('api key') || lastErrorMsg.toLowerCase().includes('key not valid'))) {
        break;
      }
      if (status === 403) {
        break;
      }
    } catch (networkErr) {
      lastErrorMsg = networkErr.message || "Network connection error";
      break;
    }
  }

  if (lastStatus === 404 || lastErrorMsg.toLowerCase().includes('not found')) {
    const discoveredModel = await discoverAvailableGeminiModel(apiKey);
    if (discoveredModel) {
      try {
        const { ok, data, status } = await requestGeminiModel(apiKey, discoveredModel, baseContents, validatedMode, isTestPing);
        if (ok) {
          appState.geminiModel = discoveredModel;
          persistData();
          const extracted = extractGeminiResponseParts(data);
          if (extracted.thoughts && validatedMode === 'thinking') {
            return `<thought>${extracted.thoughts}</thought>\n\n${extracted.reply || "OK"}`;
          }
          return extracted.reply || "OK";
        }
        lastErrorMsg = data.error?.message || `HTTP ${status}`;
      } catch (e) {
        lastErrorMsg = e.message;
      }
    }
  }

  console.warn("Gemini API error after fallbacks:", lastErrorMsg);
  const low = (lastErrorMsg || '').toLowerCase();
  if (lastStatus === 429 || low.includes('quota') || low.includes('rate limit') || low.includes('resource_exhausted')) {
    return `**Rate limit / quota khatam:** ${lastErrorMsg}\n\nThodi der baad dobara koshish karein, ya Settings mein doosra provider/model select karein.`;
  }
  if (lastStatus === 400 || lastStatus === 401 || lastStatus === 403 || low.includes('api key') || low.includes('key not valid')) {
    return `**API key ka masla:** ${lastErrorMsg}\n\nSettings khol kar apni API key dobara check/paste karein (Google AI Studio se free key milti hai).`;
  }
  return `**Live AI Error:** ${lastErrorMsg}\n\nSettings khol kar apni API key aur model check karein, ya thodi der baad dobara try karein.`;
}

// Curriculum-Aware Local Assistant — RAG-powered offline mode
function generateOfflineAiResponse(prompt, context, mode) {
  mode = mode || 'thinking';
  var p = prompt.toLowerCase().trim();

  // Try RAG search first (top 2 matches)
  initRagIndex();
  var topMatches = ragSearch(prompt, 2);
  // Also check if user asked about current lesson
  var isCurrentQ = /current|lesson samjhao|abhi|yahan|chapter|is topic/.test(p);
  var curCh = chaptersData[appState.currentChapterIdx] || chaptersData[0];
  if (isCurrentQ && !topMatches.find(function(c){ return c.id === curCh.id; })) {
    topMatches.unshift(curCh);
  }

  if (topMatches.length > 0) {
    var parts = topMatches.slice(0, 2).map(function(ch) {
      var ex = ch.learn && ch.learn.examples && ch.learn.examples[0];
      var pts = ((ch.learn && ch.learn.points) || [])
        .map(function(pt){ return '**' + pt.heading + ':** ' + pt.text.replace(/<[^>]+>/g, ''); })
        .join('\n\n');
      var intro = ((ch.learn && ch.learn.intro) || '').replace(/<[^>]+>/g, '');
      var exBlock = ex ? ('\n\n**Misaal:**\n```python\n' + ex.code + '\n```') : '';
      return '### Ch ' + ch.id + ': ' + ch.title + '\n*' + (ch.subtitle || '') + '*\n\n' + intro + '\n\n' + pts + exBlock;
    });

    var matchedNames = topMatches.slice(0, 2).map(function(c){ return 'Ch ' + c.id + ': ' + c.title; }).join(', ');
    var refLine = '\n\n**Related chapter:** ' + matchedNames + ' \u2014 sidebar mein is chapter ko khol kar practice aur quiz bhi kar sakte hain.';
    var banner = '\n\n---\n> Aur gehri wazahat ke liye — AI drawer mein ap ki  tap karein aur apni free API key paste karein (Google Gemini, Groq, OpenAI, ya Anthropic — sab supported hain).\n> *Abhi: ' + matchedNames + ' se relevant content dikha raha hun.*';

    return parts.join('\n\n---\n\n') + refLine + banner;
  }

  // Fallback: special pattern matches
  if (/farq|difference|list.*tuple|tuple.*list/.test(p)) {
    return '### List vs Tuple vs Dictionary\n\n1. **List `[ ]`** — Mutable hai (items add/delete ho sakte hain)\n2. **Tuple `( )`** — Immutable hai (banane ke baad change nahi hoti)\n3. **Dictionary `{ }`** — Key-value pairs hote hain (fast lookup ke liye)\n\n---\n> Ghahri comparison ke liye  mein apni API key add karein.';
  }
  if (/challenge|task|practice/.test(p)) {
    var pr = curCh.practice && curCh.practice[0];
    return '### Practice: ' + (pr ? pr.title : curCh.title) + '\n\n' + (pr ? pr.desc : '') + '\n```python\n' + (pr ? pr.starter : 'print("Hello Python!")') + '\n```';
  }

  // Generic no-match response (clean Roman Urdu, no Devanagari)
  var shortQ = prompt.length > 60 ? prompt.slice(0, 60) + '...' : prompt;
  return '### "' + shortQ + '"\n\nIs topic ka mujhe seedha match nahi mila course ke 48 chapters mein.\n\nAap ye try karein:\n- **Keyword aur short karo** (jaise: *"list slicing"*, *"for loop"*, *"oop"*)\n- **Chapter sidebar** mein directly dhoondein\n\n---\n> **Live AI jawab ke liye:** AI drawer mein  click karein aur apni free API key paste karein.\n> Google AI Studio (Gemini), Groq, OpenAI aur Anthropic — sab support karte hain.';
}

function appendAiMessage(containerId, role, text, modeUsed = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const isUser = role === 'user';
  const activeMode = validateAiResponseMode(modeUsed || appState.aiResponseMode);
  const chatDiv = document.createElement('div');
  chatDiv.className = `chat ${isUser ? 'chat-end' : 'chat-start'}`;

  let thoughtHtml = '';
  let cleanText = text || '';
  if (!isUser) {
    const thoughtMatch = cleanText.match(/<thought>([\s\S]*?)<\/thought>/i);
    if (thoughtMatch) {
      const rawThought = thoughtMatch[1].trim();
      cleanText = cleanText.replace(/<thought>[\s\S]*?<\/thought>/i, '').trim();
      const parsedThought = window.marked ? marked.parse(rawThought) : escapeHtml(rawThought).replace(/\n/g, '<br>');
      thoughtHtml = `
        <details class="thought-process-box" open>
          <summary> Reasoning Process (Thinking Mode)</summary>
          <div class="mt-1.5 text-xs opacity-85 leading-relaxed">${parsedThought}</div>
        </details>
      `;
    }
  }

  const modeBadgeHtml = (!isUser && activeMode === 'thinking')
    ? `<div class="chat-header mb-1 flex items-center gap-1.5 text-[10px] opacity-70">
         <span>Ask Abraz</span>
         <span class="badge badge-xs badge-secondary font-mono"> Thinking</span>
       </div>`
    : '';

  const parsedText = window.marked ? marked.parse(cleanText) : cleanText.replace(/\n/g, '<br>');
  chatDiv.innerHTML = `
    <div class="chat-image avatar">
      <div class="w-8 rounded-full ${isUser ? 'bg-secondary text-secondary-content' : 'bg-primary text-primary-content'} flex items-center justify-center font-bold text-xs">
        ${isUser ? 'You' : 'AI'}
      </div>
    </div>
    ${modeBadgeHtml}
    <div class="chat-bubble ${isUser ? 'chat-bubble-secondary' : 'chat-bubble-primary'} text-sm leading-relaxed">
      ${thoughtHtml}
      <div class="ai-response-body">${parsedText}</div>
    </div>
  `;
  container.appendChild(chatDiv);
  container.scrollTop = container.scrollHeight;
}

async function handleAiSubmit(inputEl, containerId, extraContext = "") {
  const query = inputEl.value.trim();
  if (!query) return;
  inputEl.value = '';

  const requestMode = validateAiResponseMode(appState.aiResponseMode);
  appendAiMessage(containerId, 'user', query, requestMode);

  // Build rich RAG context: top-3 relevant chapters + current chapter + editor code
  const ragContext = buildRagContext(query);
  const context = extraContext ? `${ragContext}\n${extraContext}` : ragContext;

  const loadingIndicatorId = 'ai-loading-' + Date.now();
  const container = document.getElementById(containerId);
  const loadingDiv = document.createElement('div');
  loadingDiv.id = loadingIndicatorId;
  loadingDiv.className = 'chat chat-start';
  loadingDiv.innerHTML = `
    <div class="chat-bubble chat-bubble-primary text-xs flex items-center gap-2">
      <span class="loading loading-dots loading-xs"></span>
      <span>${requestMode === 'thinking'? ' Abraz AI gehri soch (Deep Thinking) mein hai...': 'Abraz AI soch raha hai...'}</span>
    </div>
  `;
  container.appendChild(loadingDiv);
  container.scrollTop = container.scrollHeight;

  const reply = await callProviderApi(query, context, false, requestMode);
  const loadingEl = document.getElementById(loadingIndicatorId);
  if (loadingEl) loadingEl.remove();

  appendAiMessage(containerId, 'ai', reply, requestMode);
}

function askGeminiAboutCode(cellId) {
  const cell = notebookState.cells.find(c => c.id === cellId);
  if (!cell) return;
  openGeminiDrawer();
  const prompt = `Baraye meharbani is Python code ko step-by-step Roman Urdu mein explain karein:\n\n\`\`\`python\n${cell.content}\n\`\`\``;
  const input = document.getElementById('drawer-chat-input');
  if (input) {
    input.value = prompt;
    document.getElementById('drawer-chat-form').dispatchEvent(new Event('submit'));
  }
}

function askGeminiToFix(cellId) {
  const cell = notebookState.cells.find(c => c.id === cellId);
  if (!cell) return;
  openGeminiDrawer();
  const prompt = `Mere code mein ye error aa raha hai. Baraye meharbani isay debug karein aur sahi code dein:\n\nCode:\n\`\`\`python\n${cell.content}\n\`\`\`\n\nError Output:\n${cell.output}`;
  const input = document.getElementById('drawer-chat-input');
  if (input) {
    input.value = prompt;
    document.getElementById('drawer-chat-form').dispatchEvent(new Event('submit'));
  }
}

function openGeminiDrawer() {
  const drawer = document.getElementById('gemini-drawer');
  const fab = document.getElementById('ai-fab');
  if (drawer) drawer.classList.add('open');
  if (fab) fab.classList.add('hidden');
}
function closeGeminiDrawer() {
  const drawer = document.getElementById('gemini-drawer');
  const fab = document.getElementById('ai-fab');
  if (drawer) drawer.classList.remove('open');
  if (fab && appState.currentMode !== 'ai') fab.classList.remove('hidden');
}
function toggleGeminiDrawer() {
  const drawer = document.getElementById('gemini-drawer');
  if (drawer && drawer.classList.contains('open')) {
    closeGeminiDrawer();
  } else {
    openGeminiDrawer();
  }
}

// ==================== 7. COURSE MODE RENDERERS ====================
let collapsedTiers = new Set();

function renderCourseSidebar(filter = "") {
  const container = document.getElementById('chapters-nav-container');
  if (!container) return;
  container.innerHTML = '';

  const isFiltering = Boolean(filter && filter.trim());
  let currentTier = "";

  chaptersData.forEach((ch, idx) => {
    if (isFiltering) {
      const q = filter.toLowerCase().trim();
      const match = ch.title.toLowerCase().includes(q) ||
                    ch.subtitle.toLowerCase().includes(q) ||
                    ch.tier.toLowerCase().includes(q) ||
                    String(idx + 1) === q;
      if (!match) return;
    }

    if (ch.tier !== currentTier) {
      currentTier = ch.tier;
      const tierName = currentTier;
      const tierChapters = chaptersData.filter(c => c.tier === tierName);
      const tierDone = tierChapters.filter(c => appState.completedChapters.has(c.index)).length;
      const isCollapsed = !isFiltering && collapsedTiers.has(tierName);

      const th = document.createElement('div');
      th.className = 'tier-header';
      th.title = 'Click to Expand / Collapse Tier';
      th.innerHTML = `
        <span class="truncate pr-2">${tierName}</span>
        <span class="flex items-center gap-1.5 text-[10px] font-mono opacity-80 shrink-0">
          <span>${tierDone}/${tierChapters.length}</span>
          <span>${isCollapsed ? '▸' : '▾'}</span>
        </span>
      `;
      th.onclick = (e) => {
        e.stopPropagation();
        if (collapsedTiers.has(tierName)) {
          collapsedTiers.delete(tierName);
        } else {
          collapsedTiers.add(tierName);
        }
        renderCourseSidebar(filter);
      };
      container.appendChild(th);
    }

    if (!isFiltering && collapsedTiers.has(ch.tier)) {
      return;
    }

    const isCompleted = appState.completedChapters.has(idx);
    const isActive = appState.currentChapterIdx === idx && !document.getElementById('chapter-main-container')?.classList.contains('hidden');
    
    const item = document.createElement('div');
    item.className = `chapter-item ${isActive ? 'active' : ''} ${isCompleted ? 'completed' : ''}`;
    item.id = `sidebar-ch-item-${idx}`;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.innerHTML = `
      <div class="chapter-num">${isCompleted? '': idx + 1}</div>
      <div class="flex-1 min-w-0">
        <div class="text-xs font-semibold truncate leading-tight">${ch.title}</div>
        <div class="text-[10px] text-base-content/50 truncate">${ch.subtitle}</div>
      </div>
    `;
    const activateChapter = () => {
      if (appState.currentMode !== 'course') {
        switchAppMode('course');
      }
      loadChapter(idx, 'learn');
      if (window.innerWidth <= 768) {
        document.getElementById('course-sidebar').classList.remove('open');
        const bd = document.getElementById('mobile-sidebar-backdrop');
        if (bd) bd.classList.add('hidden');
      }
    };
    item.onclick = activateChapter;
    item.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateChapter();
      }
    };
    container.appendChild(item);
  });

  updateProgressDisplay();
}

// Rank tiers
const RANK_TIERS = [
  { min:0,   icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="15" r="5"/><path d="M8 3l2 5M16 3l-2 5"/></svg>', label:'Pehla Qadam'    },
  { min:50,  icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="15" r="5"/><path d="M8 3l2 5M16 3l-2 5"/></svg>', label:'Python Seedha'  },
  { min:150, icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="15" r="5"/><path d="M8 3l2 5M16 3l-2 5"/></svg>', label:'Python Explorer'},
  { min:300, icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="15" r="5"/><path d="M8 3l2 5M16 3l-2 5"/></svg>', label:'Code Ninja'     },
  { min:500, icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="15" r="5"/><path d="M8 3l2 5M16 3l-2 5"/></svg>', label:'Script Master'  },
  { min:800, icon:'<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4M17 6h3a2 2 0 0 1-2 4"/></svg>', label:'Python Champion'},
];
function getRank(pts) {
  let r = RANK_TIERS[0];
  for (const t of RANK_TIERS) { if (pts >= t.min) r = t; }
  return r;
}

function updateProgressDisplay() {
  const completedCount = appState.completedChapters.size;
  const total = chaptersData.length;
  const pct   = Math.round((completedCount / total) * 100);
  const pts   = appState.totalScore;

  // Sidebar bar + text
  const pb  = document.getElementById('course-progress-bar');
  const txt = document.getElementById('progress-text');
  if (pb)  pb.value = completedCount;
  if (txt) txt.textContent = `${completedCount} / ${total} Complete (${pct}%)`;

  // Pill text
  const pillTxt = document.getElementById('pill-pts-text');
  if (pillTxt) pillTxt.textContent = `${pts} pts`;

  // SVG ring (circumference = 2π×8 ≈ 50.27)
  const arc = document.getElementById('pill-ring-arc');
  if (arc) {
    const C = 50.27;
    arc.setAttribute('stroke-dashoffset', (C - (pct / 100) * C).toFixed(2));
  }

  // Popover values (update silently; popover may be hidden)
  const popCh    = document.getElementById('pop-ch-count');
  const popBar   = document.getElementById('pop-ch-bar');
  const popPct   = document.getElementById('pop-ch-pct');
  const popPts   = document.getElementById('pop-pts');
  const popIcon  = document.getElementById('pop-rank-icon');
  const popLabel = document.getElementById('pop-rank-label');
  if (popCh)    popCh.textContent   = `${completedCount} / ${total}`;
  if (popBar)   popBar.style.width  = `${pct}%`;
  if (popPct)   popPct.textContent  = `${pct}%`;
  if (popPts)   popPts.textContent  = ` ${pts} pts`;
  const rank = getRank(pts);
  if (popIcon)  popIcon.textContent  = rank.icon;
  if (popLabel) popLabel.textContent = rank.label;
}

let _popoverOpen = false;
function toggleProgressPopover() {
  const pop = document.getElementById('progress-popover');
  if (!pop) return;
  _popoverOpen = !_popoverOpen;
  pop.style.display = _popoverOpen ? 'block' : 'none';
  if (_popoverOpen) updateProgressDisplay();
}
// Close popover on outside click
document.addEventListener('click', e => {
  if (!_popoverOpen) return;
  const wrap = document.getElementById('progress-pill-wrap');
  if (wrap && !wrap.contains(e.target)) {
    _popoverOpen = false;
    const pop = document.getElementById('progress-popover');
    if (pop) pop.style.display = 'none';
  }
}, true);

function loadChapter(idx, forceTab = 'learn') {
  if (idx < 0 || idx >= chaptersData.length) return;
  appState.currentChapterIdx = idx;

  const ch = chaptersData[idx];
  // Ensure the active chapter's tier is expanded in the sidebar
  if (ch && collapsedTiers.has(ch.tier)) {
    collapsedTiers.delete(ch.tier);
  }

  document.getElementById('course-welcome-screen').classList.add('hidden');
  const mainCont = document.getElementById('chapter-main-container');
  mainCont.classList.remove('hidden');

  document.getElementById('ch-tier-badge').textContent = ch.tier;
  document.getElementById('ch-title-heading').textContent = `${idx + 1}. ${ch.title}`;
  document.getElementById('ch-subtitle-heading').textContent = ch.subtitle;
  document.getElementById('ch-quiz-count').textContent = ch.quiz.length;

  renderChapterLearn(ch, idx);
  renderChapterPractice(ch, idx);
  renderChapterQuiz(ch, idx);

  switchChapterTab(forceTab || 'learn');
  const searchVal = document.getElementById('chapter-search-input')?.value || '';
  renderCourseSidebar(searchVal);
  persistData();
  document.getElementById('course-content-panel').scrollTo({ top: 0, behavior: 'smooth' });

  // Scroll active sidebar item into view gently
  const activeSidebarItem = document.getElementById(`sidebar-ch-item-${idx}`);
  if (activeSidebarItem) {
    activeSidebarItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
}

function switchChapterTab(tabName) {
  appState.currentChapterTab = tabName;
  document.querySelectorAll('.ch-tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.ch-tab-content').forEach(c => c.classList.add('hidden'));
  const activeTabEl = document.getElementById(`ch-tab-${tabName}`);
  if (activeTabEl) activeTabEl.classList.remove('hidden');
}

function renderChapterLearn(ch, idx) {
  const container = document.getElementById('ch-tab-learn');
  let html = `<div class="concept-box"><p>${ch.learn.intro}</p></div>`;

  ch.learn.points.forEach(p => {
    html += `
      <div class="concept-box">
        <h3><span>${p.icon}</span> ${p.heading}</h3>
        <p>${p.text}</p>
        <div class="highlight-card">${p.highlight}</div>
      </div>
    `;
  });

  ch.learn.examples.forEach(ex => {
    html += `
      <div class="code-block">
        <div class="code-header">
          <span> ${ex.title}</span>
          <button class="btn btn-xs btn-ghost text-xs copy-code-btn" onclick="copySnippet(this)"> Copy</button>
        </div>
        <pre>${escapeHtml(ex.code)}</pre>
      </div>
      <div class="p-2.5 rounded-lg bg-base-300/40 border border-base-300 text-xs font-mono mb-4 text-success">
        <strong>Output:</strong><br>${escapeHtml(ex.output).replace(/\n/g, '<br>')}
      </div>
    `;
  });

  html += `
    <div class="pt-4 flex flex-wrap items-center justify-between gap-2 border-t border-base-300 mt-4">
      <div class="flex items-center gap-2">
        ${idx > 0 ? `<button class="btn btn-ghost btn-sm gap-1" onclick="loadChapter(${idx - 1}, 'learn')">← Ch ${idx}</button>` : ''}
        <button class="btn btn-outline btn-sm gap-1" onclick="loadChapterToNotebook(${idx})">
           Open in Jupyter Notebook
        </button>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn btn-primary btn-sm gap-1 font-bold" onclick="switchChapterTab('practice')">
           Practice Karo →
        </button>
        ${idx < chaptersData.length - 1 ? `<button class="btn btn-ghost btn-sm gap-1" onclick="loadChapter(${idx + 1}, 'learn')">Ch ${idx + 2} →</button>` : ''}
      </div>
    </div>
  `;
  container.innerHTML = html;
}

function renderChapterPractice(ch, idx) {
  const container = document.getElementById('ch-tab-practice');
  let html = '';

  ch.practice.forEach((p, pIdx) => {
    html += `
      <div class="concept-box">
        <h3 class="text-warning"><span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M9 3h6M10 3v6L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3"/></svg></span> ${p.title}</h3>
        <p class="mb-3">${p.desc}</p>
        <textarea class="code-editor-area" id="pr-editor-${idx}-${pIdx}">${escapeHtml(p.starter)}</textarea>
        <div class="flex flex-wrap items-center gap-2 mt-3">
          <button class="btn btn-sm btn-primary font-bold" onclick="runPracticeCode(${idx}, ${pIdx})">
            ▶ Chalao (Run)
          </button>
          <button class="btn btn-sm btn-warning btn-outline" onclick="togglePracticeHint(${idx}, ${pIdx})">
             Hint
          </button>
          <button class="btn btn-sm btn-ghost gap-1" onclick="loadChapterToNotebook(${idx})">
             Notebook mein chalao
          </button>
        </div>
        <div class="output-box hidden" id="pr-out-${idx}-${pIdx}"></div>
        <div class="p-3 bg-warning/10 border border-warning/30 rounded-lg text-xs text-warning mt-2 hidden" id="pr-hint-${idx}-${pIdx}">
           <strong>Hint:</strong> ${p.hint}
        </div>
      </div>
    `;
  });

  html += `
    <div class="pt-2 flex justify-end">
      <button class="btn btn-primary btn-sm gap-1 font-bold" onclick="switchChapterTab('quiz')">
         Quiz Hal Karo →
      </button>
    </div>
  `;
  container.innerHTML = html;
}

async function runPracticeCode(idx, pIdx) {
  const editor = document.getElementById(`pr-editor-${idx}-${pIdx}`);
  const outBox = document.getElementById(`pr-out-${idx}-${pIdx}`);
  if (!editor || !outBox) return;

  outBox.className = 'output-box info';
  outBox.classList.remove('hidden');
  outBox.textContent = '⏳ Executing Python code...';

  const res = await runPythonCode(editor.value);
  outBox.className = `output-box ${res.success ? 'success' : 'error'}`;
  outBox.textContent = res.output;
  if (res.success) playAudioEffect('correct');
  else playAudioEffect('wrong');
}

function togglePracticeHint(idx, pIdx) {
  const el = document.getElementById(`pr-hint-${idx}-${pIdx}`);
  if (el) el.classList.toggle('hidden');
}

function renderChapterQuiz(ch, idx) {
  const container = document.getElementById('ch-tab-quiz');
  const isCompleted  = appState.completedChapters.has(idx);
  const isPractice   = !!appState.retakeMode[idx];
  const best         = appState.quizBestScores[idx];
  let html = '';

  // ── Status banner (shown on completed chapters) ─────────────────
  if (best) {
    if (isPractice) {
      html += `
        <div class="flex items-center gap-2 px-3 py-2 rounded-xl mb-2 text-xs font-semibold"
             style="background:oklch(var(--p)/0.1);border:1px solid oklch(var(--p)/0.3);color:oklch(var(--p));">
           <span>Practice Mode</span>
          <span class="opacity-60 font-normal">Progress &amp; Points Saved — Retake freely</span>
          <button onclick="startRetakeMode(${idx})"
            class="ml-auto btn btn-xs btn-primary gap-1 font-bold">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
            Retry Again
          </button>
        </div>`;
    } else {
      html += `
        <div class="flex flex-wrap items-center gap-2 px-3 py-2.5 rounded-xl mb-3 text-xs"
             style="background:oklch(var(--su)/0.1);border:1px solid oklch(var(--su)/0.3);">
          <span class="font-bold text-success"> Chapter Completed</span>
          <span class="opacity-60">•</span>
          <span class="opacity-70">Best Score: <strong>${best.correct}/${best.total}</strong></span>
          <span class="opacity-60">•</span>
          <span class="font-mono text-warning text-[11px]">+${best.pts} pts (Locked)</span>
          <button onclick="startRetakeMode(${idx})"
            class="ml-auto btn btn-xs btn-primary gap-1 font-bold">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
            Retry Quiz
          </button>
        </div>`;
    }
  }

  // ── Questions ────────────────────────────────────────────────────
  // In practice mode use shuffled order stored on retakeMode, else original
  const questionOrder = (isPractice && appState.retakeMode[idx]?.order)
    ? appState.retakeMode[idx].order
    : ch.quiz.map((_, i) => i);

  questionOrder.forEach((qIdx, displayNum) => {
    const q = ch.quiz[qIdx];
    // In practice mode use temp answers; in normal mode use persisted answers
    const savedAns = isPractice
      ? (appState.retakeMode[idx]?.answers?.[qIdx])
      : appState.quizAnswers[`${idx}-${qIdx}`];

    // Build shuffled option order for practice mode
    const optOrder = (isPractice && appState.retakeMode[idx]?.optOrder?.[qIdx])
      ? appState.retakeMode[idx].optOrder[qIdx]
      : q.options.map((_, i) => i);

    html += `
      <div class="concept-box" id="q-wrap-${idx}-${qIdx}">
        <h3 class="text-secondary"><span> Sawaal ${displayNum + 1}</span></h3>
        <p class="font-semibold mb-3">${q.q}</p>
        <div class="space-y-2">
          ${optOrder.map((optIdx) => {
            let cls = 'quiz-opt-btn';
            if (savedAns !== undefined) {
              if (optIdx === q.correct) cls += ' correct';
              else if (optIdx === savedAns) cls += ' wrong';
            }
            return `<button class="${cls}" id="q-btn-${idx}-${qIdx}-${optIdx}"
              onclick="submitQuizAnswer(${idx}, ${qIdx}, ${optIdx})"
              ${savedAns !== undefined ? 'disabled' : ''}>
              ${q.options[optIdx]}
            </button>`;
          }).join('')}
        </div>
        <div class="p-3 rounded-lg text-xs mt-3 ${savedAns !== undefined
            ? (savedAns === q.correct ? 'bg-success/10 text-success border border-success/30'
                                      : 'bg-error/10 text-error border border-error/30')
            : 'hidden'}" id="q-fb-${idx}-${qIdx}">
          ${savedAns!== undefined? (savedAns === q.correct? ' Sahi Jawab! ': ' Galat! ') + q.exp: ''}
        </div>
      </div>`;
  });

  // ── Finish box ───────────────────────────────────────────────────
  if (!isPractice) {
    html += `
      <div class="concept-box text-center p-6 bg-base-300/40" id="ch-finish-box">
        <h3 class="justify-center text-lg font-black text-warning">
          ${isCompleted? ' Chapter Complete!': ' Chapter Finish'}
        </h3>
        <p class="text-xs text-base-content/60 mb-4">Tamam sawalat hal karne ke baad agla chapter unlock ho jata hai.</p>
        <button class="btn btn-primary btn-wide font-bold" onclick="completeChapterAction(${idx})">
          ${idx < chaptersData.length - 1? ' Agla Chapter Shuru Karo →': ' Certificate Hasil Karo! '}
        </button>
        ${best ? `<button class="btn btn-outline btn-sm mt-3 gap-1 font-bold" onclick="startRetakeMode(${idx})">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
          Retry Quiz
        </button>` : ''}
      </div>`;
  } else {
    html += `
      <div class="concept-box text-center p-4 bg-base-300/40" id="ch-finish-box">
        <p class="text-xs font-semibold text-base-content/60 mb-3">Practice session mukammal! Progress محفوظ ہے۔</p>
        <button class="btn btn-sm btn-outline gap-1" onclick="startRetakeMode(${idx})">
           Dobara Shuffle Karein
        </button>
        <button class="btn btn-sm btn-ghost ml-2" onclick="exitRetakeMode(${idx})">
           Normal View
        </button>
      </div>`;
  }

  container.innerHTML = html;
}

// Start a practice retake: shuffles questions + options, clears temp answers
function startRetakeMode(idx) {
  const ch = chaptersData[idx];
  if (!ch) return;

  // Fisher-Yates shuffle helper
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const qOrder = shuffle(ch.quiz.map((_, i) => i));
  const optOrder = {};
  ch.quiz.forEach((q, qi) => { optOrder[qi] = shuffle(q.options.map((_, i) => i)); });

  appState.retakeMode[idx] = { order: qOrder, optOrder, answers: {} };
  persistData();
  renderChapterQuiz(ch, idx);
  showToast('Retry started — questions shuffled. Best score safe hai.', 'info');
}

// Exit retake: go back to locked normal view
function exitRetakeMode(idx) {
  delete appState.retakeMode[idx];
  persistData();
  renderChapterQuiz(chaptersData[idx], idx);
}

function submitQuizAnswer(chIdx, qIdx, optIdx) {
  const isPractice = !!appState.retakeMode[chIdx];
  const key = `${chIdx}-${qIdx}`;

  // Guard: don't re-answer
  if (!isPractice && appState.quizAnswers[key] !== undefined) return;
  if (isPractice && appState.retakeMode[chIdx].answers[qIdx] !== undefined) return;

  const q = chaptersData[chIdx].quiz[qIdx];
  const isCorrect = optIdx === q.correct;

  if (isPractice) {
    // --- PRACTICE MODE: temp answer, no score/progress change ---
    appState.retakeMode[chIdx].answers[qIdx] = optIdx;

    if (isCorrect) {
      playAudioEffect('correct');
      showToast(' Sahi! (Practice Mode — pts already saved)', 'info');
    } else {
      playAudioEffect('wrong');
      showToast(' Galat! Try again next shuffle.', 'info');
    }

    // Check if all practice questions answered → check for new high score
    const allAnswered = chaptersData[chIdx].quiz.every((_, qi) =>
      appState.retakeMode[chIdx].answers[qi] !== undefined
    );
    if (allAnswered) {
      const correctCount = chaptersData[chIdx].quiz.filter((qx, qi) =>
        appState.retakeMode[chIdx].answers[qi] === qx.correct
      ).length;
      const best = appState.quizBestScores[chIdx];
      if (best && correctCount > best.correct) {
        const diff = (correctCount - best.correct) * 10;
        appState.totalScore += diff;
        appState.quizBestScores[chIdx] = { correct: correctCount, total: chaptersData[chIdx].quiz.length, pts: best.pts + diff };
        persistData();
        updateProgressDisplay();
        showToast(`New Best Score! ${correctCount}/${chaptersData[chIdx].quiz.length} — +${diff} bonus pts!`, 'success');
        if (window.confetti) confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      } else if (best) {
        persistData();
        updateProgressDisplay();
        showToast(`Retry complete: ${correctCount}/${chaptersData[chIdx].quiz.length}. Best score ${best.correct}/${best.total} safe hai.`, 'info');
      }
    }
  } else {
    // --- NORMAL MODE: permanent save ---
    appState.quizAnswers[key] = optIdx;

    if (isCorrect) {
      appState.totalScore += 10;
      playAudioEffect('correct');
      showToast(' Sahi jawab! +10 Points', 'success');
    } else {
      playAudioEffect('wrong');
    }

    // Check if this chapter's quiz is now fully answered → record best score
    const allAnswered = chaptersData[chIdx].quiz.every((_, qi) =>
      appState.quizAnswers[`${chIdx}-${qi}`] !== undefined
    );
    if (allAnswered) {
      const correctCount = chaptersData[chIdx].quiz.filter((qx, qi) =>
        appState.quizAnswers[`${chIdx}-${qi}`] === qx.correct
      ).length;
      const prev = appState.quizBestScores[chIdx];
      if (!prev) {
        appState.quizBestScores[chIdx] = { correct: correctCount, total: chaptersData[chIdx].quiz.length, pts: correctCount * 10 };
      } else if (correctCount > prev.correct) {
        const diff = (correctCount - prev.correct) * 10;
        appState.totalScore += diff;
        appState.quizBestScores[chIdx] = { correct: correctCount, total: chaptersData[chIdx].quiz.length, pts: prev.pts + diff };
      }
    }

    persistData();
    updateProgressDisplay();
  }

  // ── UI: reveal answer on the buttons ───────────────────────────
  q.options.forEach((_, oi) => {
    const btn = document.getElementById(`q-btn-${chIdx}-${qIdx}-${oi}`);
    if (btn) {
      btn.disabled = true;
      if (oi === q.correct) btn.classList.add('correct');
      else if (oi === optIdx) btn.classList.add('wrong');
    }
  });

  const fb = document.getElementById(`q-fb-${chIdx}-${qIdx}`);
  if (fb) {
    fb.className = `p-3 rounded-lg text-xs mt-3 ${isCorrect
      ? 'bg-success/10 text-success border border-success/30'
      : 'bg-error/10 text-error border border-error/30'}`;
    fb.innerHTML = (isCorrect? ' Sahi Jawab! ': ' Galat! ') + q.exp;
    fb.classList.remove('hidden');
  }
}

function completeChapterAction(idx) {
  appState.completedChapters.add(idx);
  persistData();
  renderCourseSidebar();
  playAudioEffect('fanfare');

  if (window.confetti) {
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.8 } });
  }

  if (idx < chaptersData.length - 1) {
    loadChapter(idx + 1);
    showToast(` Chapter ${idx + 1} Mukammal! Agla chapter ready hai.`, 'success');
  } else {
    showCertificateModal();
  }
}

// ==================== CERTIFICATE ELIGIBILITY GATE ====================

function isEligibleForCertificate() {
  const total = chaptersData.length; // 48

  // Rule 1: All chapters completed
  if (appState.completedChapters.size < total) return false;

  // Rule 2: Every chapter has a recorded quiz score in quizBestScores
  for (let i = 0; i < total; i++) {
    if (!appState.quizBestScores[i]) return false;
  }

  // Rule 3: totalScore must be >= sum of all recorded quizBestScores.pts
  //         (prevents tampered/inflated points mismatch)
  const legitimatePts = Object.values(appState.quizBestScores)
    .reduce((sum, r) => sum + (r.pts || 0), 0);
  if (appState.totalScore < legitimatePts) return false;

  return true;
}

// Returns a plain object with counts useful for the lock UI
function getCertEligibilityStatus() {
  const total      = chaptersData.length;
  const completed  = appState.completedChapters.size;
  const quizDone   = Object.keys(appState.quizBestScores).length;
  const remaining  = total - completed;
  const quizLeft   = total - quizDone;
  const eligible   = isEligibleForCertificate();
  return { total, completed, quizDone, remaining, quizLeft, eligible };
}

function updateCertificateName(newName) {
  const clean = (newName || '').trim();
  appState.studentName = clean || "Abraz's Python Student";
  const nameEl = document.getElementById('cert-student-name');
  if (nameEl) nameEl.textContent = appState.studentName;
  persistData();
}

function updateCertRelation() {
  const rel    = (document.getElementById('cert-relation-select')?.value || '').trim();
  const father = (document.getElementById('cert-father-input')?.value   || '').trim();
  const lineEl = document.getElementById('cert-relation-line');
  if (!lineEl) return;
  if (rel && father) {
    lineEl.innerHTML = `<span style="font-family:'Dancing Script',cursive;font-size:1.1em;color:#1D4ED8;">${rel} ${father}</span>`;
  } else {
    lineEl.innerHTML = '';
  }
}

function showCertificateModal() {
  const nameEl  = document.getElementById('cert-student-name');
  const nameInp = document.getElementById('cert-name-input');
  const scoreEl = document.getElementById('cert-final-score');
  const dateEl  = document.getElementById('cert-issue-date');
  const serial  = document.getElementById('cert-serial');

  const studentName = appState.studentName || "Abraz's Python Student";
  if (nameEl)  nameEl.textContent  = studentName;
  if (nameInp) nameInp.value       = studentName;
  if (scoreEl) scoreEl.textContent = `${appState.totalScore} Pts`;
  if (dateEl)  dateEl.textContent  = new Date().toLocaleDateString('en-PK', { year:'numeric', month:'long', day:'numeric' });

  // Generate a stable serial number from totalScore + completed count
  if (serial) {
    const num = String((appState.completedChapters.size * 1000 + appState.totalScore) % 99999 + 10000);
    serial.textContent = num;
  }

  updateCertRelation();
  updateCertLockUI();   // ← apply eligibility gate
  document.getElementById('certificate-modal').classList.add('open');
  if (window.confetti && isEligibleForCertificate()) {
    confetti({ particleCount: 150, spread: 90 });
  }
}

function updateCertLockUI() {
  const st  = getCertEligibilityStatus();
  const btn = document.getElementById('cert-download-btn');
  const wm  = document.getElementById('cert-lock-watermark');
  const pg  = document.getElementById('cert-progress-gate');

  if (st.eligible) {
    // ── UNLOCKED ───────────────────────────────────────────────
    if (btn) {
      btn.disabled  = false;
      btn.innerHTML = ' Download PDF';
      btn.className = 'btn btn-sm btn-primary font-bold gap-1';
      btn.style.opacity = '1';
      btn.style.cursor  = 'pointer';
    }
    if (wm) wm.style.display = 'none';
    if (pg) pg.style.display = 'none';
  } else {
    // ── LOCKED ────────────────────────────────────────────────
    const chLeft  = st.remaining;
    const qLeft   = st.quizLeft;
    const chPct   = Math.round((st.completed  / st.total) * 100);
    const qPct    = Math.round((st.quizDone   / st.total) * 100);

    if (btn) {
      btn.disabled  = true;
      btn.innerHTML = ` Locked (${st.completed}/${st.total} Chapters)`;
      btn.className = 'btn btn-sm btn-disabled font-bold gap-1';
      btn.style.opacity = '0.55';
      btn.style.cursor  = 'not-allowed';
    }

    // Watermark overlay on the card
    if (wm) {
      wm.style.display = 'flex';
    }

    // Progress gate bar above inputs
    if (pg) {
      pg.style.display = 'block';
      pg.innerHTML = `
        <div style="font-size:0.72rem;font-weight:700;color:#DC2626;margin-bottom:6px;display:flex;align-items:center;gap:6px;">
           Certificate Locked
          <span style="font-weight:400;opacity:.7;">— Complete all 48 chapters & quizzes to unlock</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:5px;">
          <!-- Chapters bar -->
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.65rem;margin-bottom:2px;">
              <span> Chapters Completed</span>
              <span style="font-weight:700;">${st.completed} / ${st.total}${chLeft > 0? ` &nbsp;(${chLeft} remaining)`: ' '}</span>
            </div>
            <div style="height:6px;border-radius:9999px;background:#E2E8F0;overflow:hidden;">
              <div style="height:100%;border-radius:9999px;width:${chPct}%;background:${chPct === 100 ? '#16A34A' : '#1D4ED8'};transition:width .4s;"></div>
            </div>
          </div>
          <!-- Quizzes bar -->
          <div>
            <div style="display:flex;justify-content:space-between;font-size:0.65rem;margin-bottom:2px;">
              <span> Quizzes Recorded</span>
              <span style="font-weight:700;">${st.quizDone} / ${st.total}${qLeft > 0? ` &nbsp;(${qLeft} remaining)`: ' '}</span>
            </div>
            <div style="height:6px;border-radius:9999px;background:#E2E8F0;overflow:hidden;">
              <div style="height:100%;border-radius:9999px;width:${qPct}%;background:${qPct === 100 ? '#16A34A' : '#7C3AED'};transition:width .4s;"></div>
            </div>
          </div>
        </div>`;
    }
  }
}

async function downloadCertificatePDF() {
  // ── HARD ELIGIBILITY GUARD (anti-bypass) ──────────────────────────
  if (!isEligibleForCertificate()) {
    showToast(' Access Denied: Pehle tamam 48 chapters aur quizzes mukammal karein!', 'error');
    return;
  }

  // ── Require student name + father's name ─────────────────────────
  const studentName  = (document.getElementById('cert-name-input')?.value  || '').trim();
  const fatherName   = (document.getElementById('cert-father-input')?.value || '').trim();
  if (!studentName) {
    showToast(' Student Name khali hai — pehle apna naam darj karein.', 'error');
    document.getElementById('cert-name-input')?.focus();
    return;
  }
  if (!fatherName) {
    showToast(' Father\'s Name khali hai — walid ka naam bhi darj karein.', 'error');
    document.getElementById('cert-father-input')?.focus();
    return;
  }
  const btn = document.getElementById('cert-download-btn');
  const card = document.getElementById('certificate-inner-wrap');
  if (!card) return;

  if (typeof html2pdf === 'undefined') {
    showToast(' html2pdf library load nahi hui. Internet connection check karein.', 'error');
    return;
  }

  const origText = btn.innerHTML;
  btn.innerHTML  = '⏳ Generating PDF...';
  btn.disabled   = true;

  const safeStudentName = studentName.replace(/[^a-zA-Z0-9_\- ]/g, '').trim().replace(/\s+/g, '_') || 'Student';
  const filename    = `Python_Seekho_Certificate_${safeStudentName}.pdf`;

  // Temporarily remove box-shadow (html2pdf renders it oddly)
  const origShadow = card.style.boxShadow;
  card.style.boxShadow = 'none';

  try {
    await html2pdf()
      .set({
        margin:       0,
        filename:     filename,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff' },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'landscape' }
      })
      .from(card)
      .save();
    showToast(' Certificate PDF download ho gaya!', 'success');
  } catch (err) {
    showToast(' PDF generate karne mein error: ' + err.message, 'error');
  } finally {
    card.style.boxShadow = origShadow;
    btn.innerHTML = origText;
    btn.disabled  = false;
  }
}

// ==================== 8. UTILITIES & HELPERS ====================
function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

function copySnippet(btn) {
  const pre = btn.closest('.code-block').querySelector('pre');
  if (!pre) return;
  const text = pre.innerText;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      btn.textContent = ' Copied!';
      setTimeout(() => btn.textContent = ' Copy', 2000);
    }).catch(() => fallbackCopy(text, btn));
  } else {
    fallbackCopy(text, btn);
  }
}

function fallbackCopy(text, btn) {
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    btn.textContent = ' Copied!';
    setTimeout(() => btn.textContent = ' Copy', 2000);
  } catch(e) {}
  document.body.removeChild(ta);
}

const THEMES = [
  "dark", "light", "cupcake", "bumblebee", "emerald", "corporate",
  "synthwave", "retro", "cyberpunk", "valentine", "halloween", "garden",
  "forest", "aqua", "lofi", "pastel", "fantasy", "wireframe", "black",
  "luxury", "dracula", "cmyk", "autumn", "business", "acid", "lemonade",
  "night", "coffee", "winter", "dim", "nord", "sunset"
];

// Curated mood themes shown prominently in the dropdown
const MOOD_THEMES = [
  { name: "dark",      label: "Default Dark",       icon: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg>", desc: "Dark slate & neon green"       },
  { name: "night",     label: "Midnight Coder",      icon: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z\"/></svg>", desc: "Deep obsidian & electric blue" },
  { name: "light",     label: "Light Paper",         icon: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-2px\"><circle cx=\"12\" cy=\"12\" r=\"4\"/><path d=\"M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4\"/></svg>", desc: "Clean warm white for daytime"  },
  { name: "cyberpunk", label: "Cyberpunk / Synth",   icon: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z\"/></svg>", desc: "Dark purple & vibrant cyan"    },
  { name: "forest",    label: "Forest Focus",        icon: "<svg viewBox=\"0 0 24 24\" width=\"16\" height=\"16\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"display:inline-block;vertical-align:-2px\"><path d=\"M12 2l10 5-10 5L2 7z\"/><path d=\"M2 12l10 5 10-5M2 17l10 5 10-5\"/></svg>", desc: "Deep emerald & soft mint"      },
];

function applyTheme(name) {
  document.documentElement.setAttribute('data-theme', name);
  appState.theme = name;
  try { localStorage.setItem('py_seekho_theme', name); } catch(e) {}
  const mood = MOOD_THEMES.find(m => m.name === name);
  const el = document.getElementById('current-theme-icon');
  if (el) el.innerHTML = mood? mood.icon: (name === 'dark' || name === 'night' || name === 'dracula'? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>': '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>');
}

function buildThemeMenu() {
  const list = document.getElementById('theme-menu-list');
  if (!list) return;
  list.innerHTML = '';

  // Section title
  const title = document.createElement('div');
  title.style.cssText = 'padding:8px 12px 4px;font-size:0.68rem;font-weight:800;letter-spacing:1px;text-transform:uppercase;opacity:0.5;';
  title.textContent = ' Theme / Mood';
  list.appendChild(title);

  // Mood themes
  MOOD_THEMES.forEach(m => {
    const btn = document.createElement('button');
    const isActive = m.name === appState.theme;
    btn.style.cssText = `display:flex;align-items:center;gap:10px;width:100%;padding:9px 12px;border-radius:10px;border:none;cursor:pointer;text-align:left;transition:background 0.15s;background:${isActive ? 'oklch(var(--p)/0.18)' : 'transparent'};outline:${isActive ? '1.5px solid oklch(var(--p)/0.5)' : 'none'};`;
    btn.innerHTML = `
      <span style="font-size:1.1rem;width:22px;text-align:center;">${m.icon}</span>
      <span style="flex:1;">
        <span style="display:block;font-weight:700;font-size:0.82rem;">${m.label}</span>
        <span style="display:block;font-size:0.7rem;opacity:0.55;">${m.desc}</span>
      </span>
      ${isActive? '<span style="color:oklch(var(--p));font-size:0.75rem;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M20 6L9 17l-5-5"/></svg></span>': ''}
    `;
    btn.onmouseover = () => { if (m.name !== appState.theme) btn.style.background = 'oklch(var(--b3))'; };
    btn.onmouseout  = () => { if (m.name !== appState.theme) btn.style.background = 'transparent'; };
    btn.onclick = () => { applyTheme(m.name); buildThemeMenu(); };
    list.appendChild(btn);
  });

  // Divider
  const div = document.createElement('div');
  div.style.cssText = 'margin:6px 12px;border-top:1px solid oklch(var(--b3));';
  list.appendChild(div);

  // "More themes" title
  const more = document.createElement('div');
  more.style.cssText = 'padding:4px 12px 4px;font-size:0.65rem;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;opacity:0.4;';
  more.textContent = 'More themes';
  list.appendChild(more);

  // All remaining DaisyUI themes (not in MOOD_THEMES)
  const moodNames = MOOD_THEMES.map(m => m.name);
  const otherThemes = THEMES.filter(t => !moodNames.includes(t));
  const grid = document.createElement('div');
  grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;padding:4px 8px 8px;';
  otherThemes.forEach(t => {
    const chip = document.createElement('button');
    const isActive = t === appState.theme;
    chip.style.cssText = `font-size:0.72rem;padding:3px 9px;border-radius:20px;border:1px solid oklch(var(--b3));cursor:pointer;transition:all 0.15s;background:${isActive ? 'oklch(var(--p))' : 'oklch(var(--b3))'};color:${isActive ? 'oklch(var(--pc))' : 'inherit'};font-weight:${isActive ? '700' : '500'};`;
    chip.textContent = t;
    chip.onmouseover = () => { if (t !== appState.theme) chip.style.background = 'oklch(var(--b3)/0.7)'; };
    chip.onmouseout  = () => { if (t !== appState.theme) chip.style.background = 'oklch(var(--b3))'; };
    chip.onclick = () => { applyTheme(t); buildThemeMenu(); };
    grid.appendChild(chip);
  });
  list.appendChild(grid);
}

function populateLessonMenu() {
  const menu = document.getElementById('nb-load-lesson-menu');
  if (!menu) return;
  menu.innerHTML = '<li class="menu-title text-[10px]">Chapters Template</li>';
  chaptersData.forEach((ch, idx) => {
    const li = document.createElement('li');
    li.innerHTML = `<a>Ch ${idx + 1}: ${ch.title}</a>`;
    li.onclick = () => loadChapterToNotebook(idx);
    menu.appendChild(li);
  });
}

function switchAppMode(mode) {
  appState.currentMode = mode;
  document.querySelectorAll('.mode-tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.view-panel').forEach(p => p.classList.remove('active'));

  const kernelPill = document.getElementById('kernel-status-pill');

  const fabEl = document.getElementById('ai-fab');
  if (mode === 'course') {
    document.getElementById('tab-mode-course').classList.add('active');
    document.getElementById('course-content-panel').classList.add('active');
    document.getElementById('course-sidebar').style.display = 'flex';
    if (kernelPill) kernelPill.classList.add('hidden');
    if (fabEl) fabEl.classList.remove('hidden');
  } else if (mode === 'notebook') {
    document.getElementById('tab-mode-notebook').classList.add('active');
    document.getElementById('notebook-panel').classList.add('active');
    document.getElementById('course-sidebar').style.display = 'none';
    if (kernelPill) kernelPill.classList.remove('hidden');
    if (fabEl) fabEl.classList.remove('hidden');
    renderNotebook();
  } else if (mode === 'ai') {
    document.getElementById('tab-mode-ai').classList.add('active');
    document.getElementById('ai-lab-panel').classList.add('active');
    document.getElementById('course-sidebar').style.display = 'none';
    if (kernelPill) kernelPill.classList.add('hidden');
    if (fabEl) fabEl.classList.add('hidden');
    closeGeminiDrawer();
  }
}

// ==================== 9. INITIALIZATION & EVENT LISTENERS ====================
document.addEventListener('DOMContentLoaded', () => {
  loadPersistedData();
  applyTheme(appState.theme);
  setAiResponseMode(appState.aiResponseMode || 'instant');

  // Segmented AI Response Mode Toggle Listeners (Instant vs Thinking)
  document.querySelectorAll('.ai-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetMode = btn.getAttribute('data-set-mode');
      setAiResponseMode(targetMode);
      showToast(targetMode === 'thinking'? ' Thinking Mode enabled (Deep Reasoning)': ' Instant Mode enabled (Fast Responses)', 'info');
    });
  });
  buildThemeMenu();
  populateLessonMenu();
  renderCourseSidebar();
  renderNotebook();
  // Warm up RAG index in background (non-blocking)
  setTimeout(initRagIndex, 400);

  // Mode Switchers
  document.getElementById('tab-mode-course').onclick = () => switchAppMode('course');
  document.getElementById('tab-mode-notebook').onclick = () => switchAppMode('notebook');
  document.getElementById('tab-mode-ai').onclick = () => switchAppMode('ai');
  document.getElementById('brand-home-btn').onclick = () => {
    switchAppMode('course');
    document.getElementById('course-welcome-screen').classList.remove('hidden');
    document.getElementById('chapter-main-container').classList.add('hidden');
  };

  document.getElementById('start-course-btn').onclick = () => loadChapter(0);
  document.getElementById('jump-to-notebook-btn').onclick = () => switchAppMode('notebook');

  // Sidebar search
  const searchInput = document.getElementById('chapter-search-input');
  const clearSearchBtn = document.getElementById('clear-search-btn');
  searchInput.oninput = (e) => {
    const val = e.target.value.trim();
    clearSearchBtn.classList.toggle('hidden', !val);
    renderCourseSidebar(val);
  };
  clearSearchBtn.onclick = () => {
    searchInput.value = '';
    clearSearchBtn.classList.add('hidden');
    renderCourseSidebar();
  };

  // Universal Sidebar Toggle (Mobile Drawer + Desktop Collapsible)
  const sidebarEl = document.getElementById('course-sidebar');
  const backdropEl = document.getElementById('mobile-sidebar-backdrop');
  function toggleMobileSidebar(forceOpen) {
    if (appState.currentMode !== 'course') {
      switchAppMode('course');
    }
    if (window.innerWidth <= 768) {
      const isOpen = forceOpen !== undefined ? forceOpen : !sidebarEl.classList.contains('open');
      sidebarEl.classList.toggle('open', isOpen);
      if (backdropEl) backdropEl.classList.toggle('hidden', !isOpen);
    } else {
      const isCollapsed = forceOpen !== undefined ? !forceOpen : !sidebarEl.classList.contains('desktop-collapsed');
      sidebarEl.classList.toggle('desktop-collapsed', isCollapsed);
    }
  }
  document.getElementById('mobile-sidebar-toggle').onclick = () => toggleMobileSidebar();
  const closeMobBtn = document.getElementById('close-mobile-sidebar-btn');
  if (closeMobBtn) closeMobBtn.onclick = () => toggleMobileSidebar(false);
  if (backdropEl) backdropEl.onclick = () => toggleMobileSidebar(false);

  // Chapter Tabs
  document.querySelectorAll('.ch-tab-btn').forEach(btn => {
    btn.onclick = () => switchChapterTab(btn.dataset.tab);
  });

  // Chapter Action Buttons (removed from UI; kept as callable functions only)
  // ch-open-notebook-btn and ch-ask-gemini-btn no longer rendered

  // Notebook Toolbar Actions (Authentic JupyterLab 7 Controls)
  document.getElementById('nb-run-selected-btn').onclick = () => {
    if (notebookState.focusedCellId) executeCellAndAdvance(notebookState.focusedCellId);
    else if (notebookState.cells.length) executeCellAndAdvance(notebookState.cells[0].id);
  };
  document.getElementById('nb-run-all-btn').onclick = () => {
    restartNotebookKernel();
    executeAllNotebookCells();
  };
  document.getElementById('nb-add-code-btn').onclick = () => addNotebookCell('code');
  document.getElementById('nb-add-md-btn').onclick = () => addNotebookCell('markdown');
  document.getElementById('nb-restart-kernel-btn').onclick = restartNotebookKernel;
  document.getElementById('nb-clear-outputs-btn').onclick = clearAllNotebookOutputs;
  document.getElementById('nb-export-btn').onclick = exportNotebookFile;

  const cutBtn = document.getElementById('jp-cut-cell-btn');
  if (cutBtn) cutBtn.onclick = cutFocusedCell;
  const copyBtn = document.getElementById('jp-copy-cell-btn');
  if (copyBtn) copyBtn.onclick = copyFocusedCell;
  const pasteBtn = document.getElementById('jp-paste-cell-btn');
  if (pasteBtn) pasteBtn.onclick = pasteCellBelow;
  const cellTypeSelect = document.getElementById('jp-cell-type-select');
  if (cellTypeSelect) {
    cellTypeSelect.onchange = (e) => changeFocusedCellType(e.target.value);
  }
  const newTabBtn = document.getElementById('jp-new-notebook-tab-btn');
  if (newTabBtn) {
    newTabBtn.onclick = () => {
      notebookState.title = 'Untitled.ipynb';
      notebookState.executionCounter = 1;
      notebookState.cells = [
        { id: 'nb_' + Date.now() + '_1', type: 'code', content: '', output: '', status: 'idle', execCount: null },
        { id: 'nb_' + Date.now() + '_2', type: 'code', content: '', output: '', status: 'idle', execCount: null }
      ];
      notebookState.focusedCellId = notebookState.cells[1].id;
      const titleInp = document.getElementById('notebook-title-input');
      if (titleInp) titleInp.value = 'Untitled.ipynb';
      renderNotebook();
      showToast(' Opened fresh Untitled.ipynb notebook', 'info');
    };
  }

  // Gemini AI Drawer & FAB
  // ai-fab click is handled inside setupFabEyes (drag vs tap logic)
  document.getElementById('close-gemini-drawer').onclick = closeGeminiDrawer;
  document.getElementById('drawer-settings-btn').onclick = () => document.getElementById('settings-modal').classList.add('open');

  // AI Drawer Form Submit
  document.getElementById('drawer-chat-form').onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('drawer-chat-input');
    handleAiSubmit(input, 'drawer-chat-messages');
  };

  // AI Lab Form Submit
  document.getElementById('ai-lab-input-form').onsubmit = (e) => {
    e.preventDefault();
    const input = document.getElementById('ai-lab-user-input');
    handleAiSubmit(input, 'ai-lab-messages-container');
  };

  // Quick Prompt Chips
  document.querySelectorAll('.prompt-chip-btn').forEach(btn => {
    btn.onclick = () => {
      const prompt = btn.dataset.prompt;
      if (appState.currentMode === 'ai') {
        const inp = document.getElementById('ai-lab-user-input');
        inp.value = prompt;
        document.getElementById('ai-lab-input-form').dispatchEvent(new Event('submit'));
      } else {
        openGeminiDrawer();
        const inp = document.getElementById('drawer-chat-input');
        inp.value = prompt;
        document.getElementById('drawer-chat-form').dispatchEvent(new Event('submit'));
      }
    };
  });

  // Settings Modal Controls
  const settingsModal = document.getElementById('settings-modal');
  const statusBox = document.getElementById('api-connection-status');
  const keySavedBadge = document.getElementById('key-saved-indicator');

  function updateKeyBadge() {
    if (!keySavedBadge) return;
    if (appState.geminiApiKey && appState.geminiApiKey.length > 10) {
      const provider = detectProvider(appState.geminiApiKey);
      keySavedBadge.textContent = provider? ` ${provider.name}`: ' Key Saved';
      keySavedBadge.className = 'badge badge-xs badge-success font-mono';
    } else {
      keySavedBadge.textContent = 'Not Set';
      keySavedBadge.className = 'badge badge-xs badge-ghost font-mono';
    }
  }

  // Live provider detection on key input
  const keyInput = document.getElementById('gemini-api-key-input');
  const providerBadge = document.getElementById('provider-detect-badge');
  if (keyInput && providerBadge) {
    keyInput.addEventListener('input', () => {
      const val = keyInput.value.replace(/['"\s]/g, '');
      const p = detectProvider(val);
      if (p && val.length > 8) {
        const mode = validateAiResponseMode(appState.aiResponseMode);
        const autoModel = getProviderModel(p, mode);
        providerBadge.innerHTML = `${p.icon} Detected: <strong>${p.name}</strong> &nbsp;•&nbsp; Auto-model: <code>${autoModel}</code>`;
        providerBadge.classList.remove('hidden');
        // Update the model select to reflect auto-selected model
        const sel = document.getElementById('gemini-model-select');
        if (sel) {
          if (![...sel.options].some(o => o.value === autoModel)) {
            const opt = document.createElement('option');
            opt.value = autoModel; opt.textContent = `${autoModel} (${p.name} auto)`;
            sel.appendChild(opt);
          }
          sel.value = autoModel;
        }
      } else {
        providerBadge.classList.add('hidden');
      }
    });
  }

  function showApiStatusBox(type, htmlMsg) {
    if (!statusBox) return;
    statusBox.classList.remove('hidden', 'bg-success/10', 'border-success/30', 'text-success', 'bg-error/10', 'border-error/30', 'text-error', 'bg-info/10', 'border-info/30', 'text-info', 'bg-warning/10', 'border-warning/30', 'text-warning');
    if (type === 'success') {
      statusBox.classList.add('bg-success/10', 'border-success/30', 'text-success');
    } else if (type === 'error') {
      statusBox.classList.add('bg-error/10', 'border-error/30', 'text-error');
    } else if (type === 'warning') {
      statusBox.classList.add('bg-warning/10', 'border-warning/30', 'text-warning');
    } else {
      statusBox.classList.add('bg-info/10', 'border-info/30', 'text-info');
    }
    statusBox.innerHTML = htmlMsg;
  }

  function openSettingsModal() {
    document.getElementById('gemini-api-key-input').value = appState.geminiApiKey || '';
    document.getElementById('gemini-model-select').value = appState.geminiModel || 'gemini-2.5-flash';
    document.getElementById('sound-toggle-input').checked = appState.soundEnabled;
    if (statusBox) statusBox.classList.add('hidden');
    // Show detection badge if key already set
    if (providerBadge) {
      const existing = appState.geminiApiKey && appState.geminiApiKey.length > 8;
      if (existing) {
        const p = detectProvider(appState.geminiApiKey);
        if (p) {
          const autoModel = getProviderModel(p, validateAiResponseMode(appState.aiResponseMode));
          providerBadge.innerHTML = `${p.icon} Detected: <strong>${p.name}</strong> &nbsp;•&nbsp; Auto-model: <code>${autoModel}</code>`;
          providerBadge.classList.remove('hidden');
        } else { providerBadge.classList.add('hidden'); }
      } else { providerBadge.classList.add('hidden'); }
    }
    updateKeyBadge();
    settingsModal.classList.add('open');
  }

  document.getElementById('open-settings-btn')?.addEventListener('click', openSettingsModal);
  document.getElementById('ai-lab-settings-trigger').onclick = openSettingsModal;
  document.getElementById('drawer-settings-btn').onclick = openSettingsModal;
  document.getElementById('close-settings-btn').onclick = () => settingsModal.classList.remove('open');

  // Show/Hide API Key button
  const toggleVisBtn = document.getElementById('toggle-key-visibility-btn');
  if (toggleVisBtn) {
    toggleVisBtn.onclick = () => {
      const inp = document.getElementById('gemini-api-key-input');
      if (inp.type === 'password') {
        inp.type = 'text';
        toggleVisBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
      } else {
        inp.type = 'password';
        toggleVisBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/></svg>';
      }
    };
  }
  
  document.getElementById('save-settings-btn').onclick = () => {
    const cleanKey = document.getElementById('gemini-api-key-input').value.replace(/['"\s]/g, '');
    const provider = detectProvider(cleanKey);
    const mode = validateAiResponseMode(appState.aiResponseMode);
    const pickedModel = document.getElementById('gemini-model-select').value;
    // If user hasn't manually changed the model from the auto-detected one, keep auto
    const autoModel = provider ? getProviderModel(provider, mode) : pickedModel;
    appState.geminiApiKey = cleanKey;
    appState.geminiModel = pickedModel || autoModel;
    appState._userPickedModel = pickedModel !== autoModel;
    appState.soundEnabled = document.getElementById('sound-toggle-input').checked;
    persistData();
    updateKeyBadge();
    settingsModal.classList.remove('open');
    const provName = provider ? provider.name : '';
    showToast(` Settings saved!${provName? ' (' + provName + ')': ''}`, 'success');
  };

  document.getElementById('test-gemini-key-btn').onclick = async () => {
    const rawKey = document.getElementById('gemini-api-key-input').value;
    const cleanKey = rawKey.replace(/['"\s]/g, '');
    const selectedModel = document.getElementById('gemini-model-select').value || 'gemini-2.5-flash';
    document.getElementById('gemini-api-key-input').value = cleanKey;

    if (!cleanKey) {
      showApiStatusBox('error', ' Pehle apni Google Gemini API Key enter karein (starts with <code>AIza...</code>).');
      showToast('Pehle API Key enter karein!', 'error');
      return;
    }

    const testBtn = document.getElementById('test-gemini-key-btn');
    testBtn.disabled = true;
    testBtn.textContent = '⏳ Testing...';

    const provider = detectProvider(cleanKey);
    const providerName = provider ? provider.name : 'AI Provider';
    showApiStatusBox('info', `⏳ ${providerName} API se connect ho raha hai...`);

    appState.geminiApiKey = cleanKey;
    appState.geminiModel = selectedModel || (provider ? getProviderModel(provider, appState.aiResponseMode) : 'gemini-2.5-flash');

    const res = await callProviderApi('Hi', '', true, appState.aiResponseMode);
    testBtn.disabled = false;
    testBtn.textContent = ' Test Connection';

    if (res && !res.includes('Error:')) {
      persistData();
      updateKeyBadge();
      const provider = detectProvider(cleanKey);
      const provName = provider ? provider.name : 'AI Provider';
      showApiStatusBox('success', ` <strong>Connected Successfully!</strong><br>Provider: <strong>${provName}</strong> &nbsp;•&nbsp; Active Model: <code>${appState.geminiModel}</code><br>Aapki API key bilkul theek kaam kar rahi hai aur auto-save ho gayi hai!`);
      showToast(` Connected! (${provName} • ${appState.geminiModel})`, 'success');
    } else {
      // Extract specific error reason
      const match = res ? res.match(/\*Live Gemini API Error: (.+?)\*/) : null;
      const errDetail = match ? match[1] : 'Unknown error';
      if (errDetail.toLowerCase().includes('quota') || errDetail.includes('429')) {
        persistData();
        updateKeyBadge();
        showApiStatusBox('warning', ` <strong>Key Valid Hai (Quota Busy):</strong> Aapki API key sahi hai aur save kar li gayi hai, lekin free tier rate limit abhi busy hai (${escapeHtml(errDetail)}). Thori der baad message bhejein.`);
        showToast(' Key valid & saved (Rate limit busy)', 'info');
      } else if (errDetail.toLowerCase().includes('failed to fetch') || errDetail.toLowerCase().includes('network')) {
        persistData();
        updateKeyBadge();
        showApiStatusBox('warning', ` <strong>Preview Sandbox Network Restriction:</strong> Aapki key save ho gayi hai! Agar preview iframe external network call block kare, to file download karke browser mein kholein ya built-in Ask Abraz AI use karein.`);
        showToast(' Key saved!', 'info');
      } else {
        showApiStatusBox('error', ` <strong>Connection Failed:</strong> ${escapeHtml(errDetail)}<br><span class="text-[11px] opacity-80">Check karein ke key <code>AIza...</code> se shuru hoti hai aur Google AI Studio mein active hai.</span>`);
        showToast(' Key check failed: ' + errDetail.slice(0, 40), 'error');
      }
    }
  };

  // Safe In-Page Reset Confirmation (No window.confirm!)
  let resetPending = false;
  const resetBtn = document.getElementById('reset-all-progress-btn');
  resetBtn.onclick = () => {
    if (!resetPending) {
      resetPending = true;
      resetBtn.textContent = ' Confirm Reset? (Click again)';
      resetBtn.classList.add('btn-active');
      setTimeout(() => {
        resetPending = false;
        resetBtn.textContent = ' Reset Course';
        resetBtn.classList.remove('btn-active');
      }, 4000);
    } else {
      resetPending = false;
      resetBtn.textContent = ' Reset Course';
      resetBtn.classList.remove('btn-active');
      appState.completedChapters = new Set();
      appState.quizAnswers = {};
      appState.totalScore = 0;
      appState.currentChapterIdx = 0;
      persistData();
      renderCourseSidebar();
      settingsModal.classList.remove('open');
      showToast(' Course reset complete.', 'info');
    }
  };

  document.getElementById('close-cert-btn').onclick = () => {
    document.getElementById('certificate-modal').classList.remove('open');
  };

  // Start Pyodide in background
  initPyodideKernel();

  // ── Floating FAB: Draggable circle + mouse-tracking eyes ──────────
  (function setupFabEyes() {
    const fab    = document.getElementById('ai-fab');
    const pupils = [
      document.getElementById('fab-pupil-left'),
      document.getElementById('fab-pupil-right'),
    ];
    const eyes = [
      document.getElementById('fab-eye-left'),
      document.getElementById('fab-eye-right'),
    ];
    if (!fab) return;

    const MAX_SHIFT  = 4;   // max px pupil travels from centre
    const DRAG_THRESHOLD = 6; // px moved before it counts as a drag

    // ── Eye tracking ─────────────────────────────────────────────
    function trackEyes(mx, my) {
      eyes.forEach((eye, i) => {
        if (!eye || !pupils[i]) return;
        const r  = eye.getBoundingClientRect();
        const cx = r.left + r.width  / 2;
        const cy = r.top  + r.height / 2;
        const angle = Math.atan2(my - cy, mx - cx);
        const dist  = Math.min(MAX_SHIFT, Math.hypot(mx - cx, my - cy) / 8);
        pupils[i].style.transform =
          `translate(${(Math.cos(angle) * dist).toFixed(2)}px,${(Math.sin(angle) * dist).toFixed(2)}px)`;
      });
    }
    document.addEventListener('mousemove', e => trackEyes(e.clientX, e.clientY), { passive: true });

    // ── Drag logic (pointer events — works for both mouse & touch) ──
    let dragging   = false;
    let didDrag    = false;   // true once DRAG_THRESHOLD exceeded
    let startX     = 0, startY     = 0;
    let startRight = 0, startBottom = 0;

    function getPos() {
      // read current right/bottom from inline style (set during drag) or CSS default
      const style = fab.style;
      const right  = style.right  ? parseFloat(style.right)  : 24;
      const bottom = style.bottom ? parseFloat(style.bottom) : 24;
      return { right, bottom };
    }

    fab.addEventListener('pointerdown', e => {
      // only main button / first touch
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      fab.setPointerCapture(e.pointerId);
      dragging = true;
      didDrag  = false;
      startX = e.clientX;
      startY = e.clientY;
      const pos = getPos();
      startRight  = pos.right;
      startBottom = pos.bottom;
    });

    fab.addEventListener('pointermove', e => {
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!didDrag && Math.hypot(dx, dy) > DRAG_THRESHOLD) {
        didDrag = true;
        fab.classList.add('is-dragging');
      }
      if (!didDrag) return;

      // Convert delta (screen px) → right/bottom offsets
      let newRight  = startRight  - dx;
      let newBottom = startBottom + dy;

      // Clamp inside viewport
      const W = window.innerWidth, H = window.innerHeight;
      const S = fab.offsetWidth || 60;
      newRight  = Math.max(8, Math.min(W - S - 8, newRight));
      newBottom = Math.max(8, Math.min(H - S - 8, newBottom));

      fab.style.right  = newRight  + 'px';
      fab.style.bottom = newBottom + 'px';
      fab.style.left   = 'auto';
      fab.style.top    = 'auto';

      // Eyes track pointer while dragging
      trackEyes(e.clientX, e.clientY);
    });

    fab.addEventListener('pointerup', e => {
      if (!dragging) return;
      dragging = false;
      fab.classList.remove('is-dragging');

      if (!didDrag) {
        // Clean tap — open the drawer
        toggleGeminiDrawer();
      }
      didDrag = false;
    });

    fab.addEventListener('pointercancel', () => {
      dragging = false;
      didDrag  = false;
      fab.classList.remove('is-dragging');
    });

    // Prevent the old onclick from double-firing (we handle it above)
    fab.onclick = null;
  })();
});
