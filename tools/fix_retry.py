p = 'js/app.js'
s = open(p, encoding='utf-8').read()
s = s.replace("  if (isCompleted && best) {", "  if (best) {", 1)
old = """        <button class="btn btn-primary btn-wide font-bold" onclick="completeChapterAction(${idx})">
          ${idx < chaptersData.length - 1? ' Agla Chapter Shuru Karo \u2192': ' Certificate Hasil Karo! '}
        </button>
      </div>`;"""
new = """        <button class="btn btn-primary btn-wide font-bold" onclick="completeChapterAction(${idx})">
          ${idx < chaptersData.length - 1? ' Agla Chapter Shuru Karo \u2192': ' Certificate Hasil Karo! '}
        </button>
        ${best ? `<button class="btn btn-outline btn-sm mt-3 gap-1 font-bold" onclick="startRetakeMode(${idx})">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
          Retry Quiz
        </button>` : ''}
      </div>`;"""
assert old in s, 'finish box not found'
s = s.replace(old, new, 1)
open(p, 'w', encoding='utf-8').write(s)
print('patched')
