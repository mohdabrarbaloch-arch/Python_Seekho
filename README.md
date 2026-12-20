# Python Seekho

A complete, beginner-to-advanced Python course that runs entirely in the browser — in Roman Urdu. No installation, no setup: open the page and start learning.

**Live demo:** https://python-seekho.vercel.app
**GitHub Pages:** https://mohdabrarbaloch-arch.github.io/Python_Seekho/

---

## What's inside

- **48 chapters** across **7 tiers** — from `print()` to OOP, files, JSON, generators and decorators
- **144 quiz questions** with instant explanations
- **48 practice exercises** with starter code and hints
- **49 runnable code examples**
- **Jupyter-style notebook** powered by Pyodide (Python 3 in WebAssembly) — runs in the browser
- **Ask Abraz AI** — an AI tutor that answers questions about the current lesson (bring your own API key: Google Gemini, Groq, OpenAI, Anthropic or OpenRouter)
- **RAG-style lesson search** across all chapters
- **5 themes** — Default Dark, Midnight Coder, Light Paper, Cyberpunk, Forest Focus
- **Progress tracking** with points, ranks and a downloadable PDF certificate

## Curriculum

| Tier | Chapters | Topics |
|---|---|---|
| 1 — Bunyadi Foundations | 8 | `print()`, variables, numbers, math, naming rules, operators, f-strings |
| 2 — Logic & Control Flow | 6 | `if`/`elif`/`else`, comparisons, logical operators, nested `if`, comments |
| 3 — Sequences & Collections | 6 | Lists, slicing, `append`/`insert`/`remove`/`pop`, tuples |
| 4 — Loops & Interaction | 6 | `for`, `range()`, nested loops, `input()`, string methods, `while`, `break`/`continue` |
| 5 — Dictionaries & Data | 5 | Dict basics, add/update/delete, looping, list of dicts, nested structures |
| 6 — Functions & Modern Python | 8 | `def`, parameters, defaults, `*args`/`**kwargs`, `return`, scope, comprehensions, lambda/map/filter |
| 7 — Advanced, OOP & Files | 9 | Classes, methods, inheritance, file I/O, CSV, JSON, exceptions, generators, decorators, capstone project |

## How to use

1. Open the live link (or `index.html` locally in any modern browser).
2. Pick a chapter from the sidebar — read **Seekho (Learn)**, then **Practice (Code)**, then take the **Quiz**.
3. Open the **Jupyter Notebook** tab to run Python code in the browser (first run downloads the Pyodide runtime).
4. For live AI answers, open **Ask Abraz** → Settings and paste your own API key. The key is stored only in your browser's `localStorage` — it is never sent anywhere except the provider you choose.
5. Complete all 48 chapters and quizzes to unlock the certificate.

## Tech

- Single-page HTML + Tailwind CSS + DaisyUI
- Pyodide (Python 3.12 WASM) for in-browser execution
- marked.js for Markdown, html2pdf.js for certificates, canvas-confetti for celebrations
- No build step, no backend, no database

## Privacy

- No API keys are hardcoded in this repository.
- All user data (progress, API key, theme) stays in the browser's `localStorage`.
- No analytics, no tracking, no server-side storage.

## License

MIT — see [LICENSE](LICENSE).
