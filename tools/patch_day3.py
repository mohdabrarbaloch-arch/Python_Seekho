import re, io, sys

p = 'js/app.js'
s = open(p, encoding='utf-8').read()
orig = s

# ---------- 1. persist retakeMode ----------
s = s.replace(
"""      if (parsed.quizBestScores) appState.quizBestScores = parsed.quizBestScores;""",
"""      if (parsed.quizBestScores) appState.quizBestScores = parsed.quizBestScores;
      if (parsed.retakeMode) appState.retakeMode = parsed.retakeMode;""", 1)

s = s.replace(
"""      quizBestScores: appState.quizBestScores,
      totalScore: appState.totalScore,""",
"""      quizBestScores: appState.quizBestScores,
      retakeMode: appState.retakeMode,
      totalScore: appState.totalScore,""", 1)

# ---------- 2. quiz retry UI ----------
old_banner = """          <button onclick="startRetakeMode(${idx})"
            class="ml-auto btn btn-xs btn-outline gap-1 font-bold"
            style="border-color:oklch(var(--p)/0.5);color:oklch(var(--p));">
             Retake Quiz (Practice)
          </button>"""
new_banner = """          <button onclick="startRetakeMode(${idx})"
            class="ml-auto btn btn-xs btn-primary gap-1 font-bold">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
            Retry Quiz
          </button>"""
assert old_banner in s
s = s.replace(old_banner, new_banner, 1)

# practice banner: add retry button
old_prac = """           <span>Practice Mode</span>
          <span class="ml-auto opacity-60 font-normal">Progress &amp; Points Saved \u2014 Retake freely</span>"""
new_prac = """           <span>Practice Mode</span>
          <span class="opacity-60 font-normal">Progress &amp; Points Saved \u2014 Retake freely</span>
          <button onclick="startRetakeMode(${idx})"
            class="ml-auto btn btn-xs btn-primary gap-1 font-bold">
            <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>
            Retry Again
          </button>"""
assert old_prac in s
s = s.replace(old_prac, new_prac, 1)

# startRetakeMode: persist + reset
old_start = """  appState.retakeMode[idx] = { order: qOrder, optOrder, answers: {} };
  renderChapterQuiz(ch, idx);
  showToast(' Practice Mode \u2014 Questions shuffled! Progress safe hai.', 'info');"""
new_start = """  appState.retakeMode[idx] = { order: qOrder, optOrder, answers: {} };
  persistData();
  renderChapterQuiz(ch, idx);
  showToast('Retry started \u2014 questions shuffled. Best score safe hai.', 'info');"""
assert old_start in s
s = s.replace(old_start, new_start, 1)

old_exit = """function exitRetakeMode(idx) {
  delete appState.retakeMode[idx];
  renderChapterQuiz(chaptersData[idx], idx);
}"""
new_exit = """function exitRetakeMode(idx) {
  delete appState.retakeMode[idx];
  persistData();
  renderChapterQuiz(chaptersData[idx], idx);
}"""
assert old_exit in s
s = s.replace(old_exit, new_exit, 1)

# practice completion: also update best score when equal/higher, and persist
old_prac_done = """      const best = appState.quizBestScores[chIdx];
      if (best && correctCount > best.correct) {
        const diff = (correctCount - best.correct) * 10;
        appState.totalScore += diff;
        appState.quizBestScores[chIdx] = { correct: correctCount, total: chaptersData[chIdx].quiz.length, pts: best.pts + diff };
        persistData();
        updateProgressDisplay();
        showToast(` New Best Score! ${correctCount}/${chaptersData[chIdx].quiz.length} \u2014 +${diff} bonus pts!`, 'success');
        if (window.confetti) confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      }"""
new_prac_done = """      const best = appState.quizBestScores[chIdx];
      if (best && correctCount > best.correct) {
        const diff = (correctCount - best.correct) * 10;
        appState.totalScore += diff;
        appState.quizBestScores[chIdx] = { correct: correctCount, total: chaptersData[chIdx].quiz.length, pts: best.pts + diff };
        persistData();
        updateProgressDisplay();
        showToast(`New Best Score! ${correctCount}/${chaptersData[chIdx].quiz.length} \u2014 +${diff} bonus pts!`, 'success');
        if (window.confetti) confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
      } else if (best) {
        persistData();
        updateProgressDisplay();
        showToast(`Retry complete: ${correctCount}/${chaptersData[chIdx].quiz.length}. Best score ${best.correct}/${best.total} safe hai.`, 'info');
      }"""
assert old_prac_done in s
s = s.replace(old_prac_done, new_prac_done, 1)

# normal mode: update best if higher
old_norm = """    if (allAnswered && !appState.quizBestScores[chIdx]) {
      const correctCount = chaptersData[chIdx].quiz.filter((qx, qi) =>
        appState.quizAnswers[`${chIdx}-${qi}`] === qx.correct
      ).length;
      const ptsEarned = correctCount * 10;
      appState.quizBestScores[chIdx] = { correct: correctCount, total: chaptersData[chIdx].quiz.length, pts: ptsEarned };
    }"""
new_norm = """    if (allAnswered) {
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
    }"""
assert old_norm in s
s = s.replace(old_norm, new_norm, 1)

# ---------- 3. AI mentor improvements ----------
# richer RAG context with chapter index + link
old_ctx = """  return `Matlab wale chapters:\\n${ctxParts.join('\\n\\n')}${editorCode}`;"""
new_ctx = """  const chapterList = chaptersData.map(c => `Ch ${c.id}: ${c.title}`).join(' | ');
  return `Course: Python Seekho (52 chapters, Roman Urdu). Chapter index: ${chapterList}\\n\\nMatlab wale chapters:\\n${ctxParts.join('\\n\\n')}${editorCode}`;"""
assert old_ctx in s
s = s.replace(old_ctx, new_ctx, 1)

# system prompt (gemini)
old_sys = """  const fullSystemPrompt = `You are Ask Abraz, an expert and deeply caring AI Python programming mentor created for Pakistani students by Abraz Baloch (AI Developer & SMIT Mentee).
You teach and explain concepts in natural, friendly Roman Urdu and clear English.
${modeDirective}
Always format code in standard Markdown code blocks.`;"""
new_sys = """  const fullSystemPrompt = `You are Ask Abraz, an expert and deeply caring AI Python programming mentor created for Pakistani students by Abraz Baloch (AI Developer & SMIT Mentee).
You teach and explain concepts in natural, friendly Roman Urdu and clear English.
${modeDirective}
Rules:
- Answer the student's exact question directly first, then explain in detail with a short example.
- Match the student's language: if they write Roman Urdu/Hinglish, reply in Roman Urdu; if English, reply in English.
- For any code question, give a complete, runnable Python example and explain each important line.
- Use the course context below; when relevant, cite the chapter like "Ch 12: Functions" and tell them to open it in the sidebar.
- Remember the earlier turns of this conversation and use them for follow-ups.
- Never give vague or generic answers; if something is unclear, ask one short clarifying question.
- Always format code in standard Markdown code blocks.`;"""
assert old_sys in s
s = s.replace(old_sys, new_sys, 1)

# history window 6 -> 12 for gemini
s = s.replace("const historyContents = isTestPing ? [] : aiChatHistory.slice(-6).map(msg => ({",
              "const historyContents = isTestPing ? [] : aiChatHistory.slice(-12).map(msg => ({", 1)
s = s.replace("...aiChatHistory.slice(-6).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),",
              "...aiChatHistory.slice(-12).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text })),")

# OpenAI-compatible system prompt
old_oai = """  const systemMsg = `Aap Ask Abraz hain \u2014 ek expert aur meh\u0631\u0628aan AI Python mentor jo Pakistani students ko Roman Urdu aur clear English mein padhate hain. Abraz Baloch ne banaya (AI Developer & SMIT Mentee).
${modeDirective}
Hamesha code Markdown code blocks mein likhein.
${context ? `\\nContext:\\n${context}` : ''}`;"""
new_oai = """  const systemMsg = `Aap Ask Abraz hain \u2014 ek expert aur meharbaan AI Python mentor jo Pakistani students ko Roman Urdu aur clear English mein padhate hain. Abraz Baloch ne banaya (AI Developer & SMIT Mentee).
${modeDirective}
Rules: sawal ka seedha jawab pehle dein, phir tafseel; student ki zubaan (Roman Urdu/Hinglish ya English) match karein; code sawal par mukammal chalne wala Python example aur line-by-line wazahat dein; course context se relevant chapter cite karein (jaise "Ch 12: Functions"); pichli baaton ka context yaad rakhein; adhure ya generic jawab na dein.
Hamesha code Markdown code blocks mein likhein.
${context ? `\\nContext:\\n${context}` : ''}`;"""
assert old_oai in s
s = s.replace(old_oai, new_oai, 1)

# Anthropic system prompt
old_ant = """  const systemContent = `Aap Ask Abraz hain \u2014 ek expert AI Python mentor (Roman Urdu + English). Abraz Baloch ne banaya.
${mode === 'thinking' ? 'Gehri soch ke sath comprehensive jawab dein.' : 'Fast aur direct jawab dein.'}
Hamesha code Markdown blocks mein likhein.${context ? `\\n\\nContext:\\n${context}` : ''}`;"""
new_ant = """  const systemContent = `Aap Ask Abraz hain \u2014 ek expert AI Python mentor (Roman Urdu + English). Abraz Baloch ne banaya.
${mode === 'thinking' ? 'Gehri soch ke sath comprehensive jawab dein.' : 'Fast aur direct jawab dein.'}
Rules: seedha jawab pehle, phir tafseel; student ki zubaan match karein; code par mukammal runnable Python example; relevant chapter cite karein; pichli baaton ka context yaad rakhein.
Hamesha code Markdown blocks mein likhein.${context ? `\\n\\nContext:\\n${context}` : ''}`;"""
assert old_ant in s
s = s.replace(old_ant, new_ant, 1)

# error handling: rate limit / invalid key clear messages (gemini)
old_err = """  console.warn("Gemini API error after fallbacks:", lastErrorMsg);
  return ` **Live Gemini API Error:** ${lastErrorMsg}\\n\\nBaraye meharbani **Settings ()** khol kar apni Google AI Studio API key check karein.`;"""
new_err = """  console.warn("Gemini API error after fallbacks:", lastErrorMsg);
  const low = (lastErrorMsg || '').toLowerCase();
  if (lastStatus === 429 || low.includes('quota') || low.includes('rate limit') || low.includes('resource_exhausted')) {
    return `**Rate limit / quota khatam:** ${lastErrorMsg}\\n\\nThodi der baad dobara koshish karein, ya Settings mein doosra provider/model select karein.`;
  }
  if (lastStatus === 400 || lastStatus === 401 || lastStatus === 403 || low.includes('api key') || low.includes('key not valid')) {
    return `**API key ka masla:** ${lastErrorMsg}\\n\\nSettings khol kar apni API key dobara check/paste karein (Google AI Studio se free key milti hai).`;
  }
  return `**Live AI Error:** ${lastErrorMsg}\\n\\nSettings khol kar apni API key aur model check karein, ya thodi der baad dobara try karein.`;"""
assert old_err in s
s = s.replace(old_err, new_err, 1)

# OpenAI-compatible error handling
old_oai_err = """    const errMsg = data.error?.message || `HTTP ${res.status}`;
    return ` **${provider.name} Error:** ${errMsg}`;
  } catch (e) {
    return ` **Network Error (${provider.name}):** ${e.message}`;
  }"""
new_oai_err = """    const errMsg = data.error?.message || `HTTP ${res.status}`;
    if (res.status === 429) return `**Rate limit / quota khatam (${provider.name}):** ${errMsg}\\n\\nThodi der baad try karein ya Settings mein doosra provider chunein.`;
    if (res.status === 401 || res.status === 403) return `**API key ka masla (${provider.name}):** ${errMsg}\\n\\nSettings khol kar key dobara check karein.`;
    return `**${provider.name} Error:** ${errMsg}`;
  } catch (e) {
    return `**Network Error (${provider.name}):** ${e.message}`;
  }"""
assert old_oai_err in s
s = s.replace(old_oai_err, new_oai_err, 1)

# Anthropic error handling
old_ant_err = """    return ` **Anthropic Claude Error:** ${data.error?.message || `HTTP ${res.status}`}`;
  } catch (e) {
    return ` **Network Error (Anthropic):** ${e.message}`;
  }"""
new_ant_err = """    if (res.status === 429) return `**Rate limit / quota khatam (Anthropic):** ${data.error?.message || 'HTTP 429'}\\n\\nThodi der baad try karein.`;
    if (res.status === 401 || res.status === 403) return `**API key ka masla (Anthropic):** ${data.error?.message || 'HTTP ' + res.status}\\n\\nSettings khol kar key dobara check karein.`;
    return `**Anthropic Claude Error:** ${data.error?.message || `HTTP ${res.status}`}`;
  } catch (e) {
    return `**Network Error (Anthropic):** ${e.message}`;
  }"""
assert old_ant_err in s
s = s.replace(old_ant_err, new_ant_err, 1)

# offline response: add chapter reference line
old_off = """    var matchedNames = topMatches.slice(0, 2).map(function(c){ return 'Ch ' + c.id + ': ' + c.title; }).join(', ');"""
new_off = """    var matchedNames = topMatches.slice(0, 2).map(function(c){ return 'Ch ' + c.id + ': ' + c.title; }).join(', ');
    var refLine = '\\n\\n**Related chapter:** ' + matchedNames + ' \\u2014 sidebar mein is chapter ko khol kar practice aur quiz bhi kar sakte hain.';"""
assert old_off in s
s = s.replace(old_off, new_off, 1)
s = s.replace("    return parts.join('\\n\\n---\\n\\n') + banner;",
              "    return parts.join('\\n\\n---\\n\\n') + refLine + banner;", 1)

open(p, 'w', encoding='utf-8').write(s)
print('app.js patched, delta bytes:', len(s) - len(orig))
