import pathlib, re

p = pathlib.Path('index.html')
s = p.read_text(encoding='utf-8')

# 1) Remove eager Pyodide script tag from head
s = s.replace('<script src="https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js"></script>\n', '')

# 2) Lazy-load Pyodide inside initPyodideKernel
old = """  try {
    if (typeof loadPyodide === 'function') {"""
new = """  try {
    if (typeof loadPyodide !== 'function') {
      await new Promise((resolve, reject) => {
        const sc = document.createElement('script');
        sc.src = 'https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js';
        sc.onload = resolve;
        sc.onerror = () => reject(new Error('Pyodide script failed to load'));
        document.head.appendChild(sc);
      });
    }
    if (typeof loadPyodide === 'function') {"""
if old in s:
    s = s.replace(old, new, 1)

# 3) Defer non-critical CDN scripts
for src in [
    'https://cdn.jsdelivr.net/npm/marked@12.0.2/marked.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js',
    'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js',
]:
    s = s.replace(f'<script src="{src}"></script>', f'<script src="{src}" defer></script>')

p.write_text(s, encoding='utf-8')
print('perf patch done, bytes:', len(s))
