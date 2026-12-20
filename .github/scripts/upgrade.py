import re, json, sys, pathlib

p = pathlib.Path('index.html')
s = p.read_text(encoding='utf-8')

EMOJI = re.compile("[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]")

def clean(t):
    t = EMOJI.sub('', t)
    t = re.sub(r'[ \t]+([,.;:!?])', r'\1', t)
    return t

def svg(path, size=16):
    return f'<svg viewBox="0 0 24 24" width="{size}" height="{size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px">{path}</svg>'

ICON = {
 'book': svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
 'notebook': svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 3v18M12 8h5M12 12h5"/>'),
 'bot': svg('<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 4v4M8 14h.01M16 14h.01M9 18h6"/>'),
 'star': svg('<path d="M12 2l3 6.5 7 .9-5 4.8 1.2 7-6.2-3.4L5.8 21 7 14.2 2 9.4l7-.9z"/>'),
 'medal': svg('<circle cx="12" cy="15" r="5"/><path d="M8 3l2 5M16 3l-2 5"/>'),
 'moon': svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>'),
 'sun': svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
 'x': svg('<path d="M18 6L6 18M6 6l12 12"/>'),
 'search': svg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>'),
 'send': svg('<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>'),
 'settings': svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
 'cap': svg('<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/>'),
 'check': svg('<path d="M20 6L9 17l-5-5"/>'),
 'bulb': svg('<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>'),
 'flask': svg('<path d="M9 3h6M10 3v6L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3"/>'),
 'trophy': svg('<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a2 2 0 0 0 2 4M17 6h3a2 2 0 0 1-2 4"/>'),
 'sparkle': svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/>'),
 'zap': svg('<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>'),
 'brain': svg('<path d="M9.5 2A2.5 2.5 0 0 0 7 4.5v.5A2.5 2.5 0 0 0 4.5 7.5 2.5 2.5 0 0 0 3 10a2.5 2.5 0 0 0 1.5 2.3A2.5 2.5 0 0 0 6 17a2.5 2.5 0 0 0 3.5 2.3V2zM14.5 2A2.5 2.5 0 0 1 17 4.5v.5a2.5 2.5 0 0 1 2.5 2.5A2.5 2.5 0 0 1 21 10a2.5 2.5 0 0 1-1.5 2.3A2.5 2.5 0 0 1 18 17a2.5 2.5 0 0 1-3.5 2.3V2z"/>'),
 'question': svg('<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/>'),
 'globe': svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>'),
 'layers': svg('<path d="M12 2l10 5-10 5L2 7z"/><path d="M2 12l10 5 10-5M2 17l10 5 10-5"/>'),
 'note': svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>'),
 'python': svg('<path d="M12 2c-3 0-5 1-5 3v3h5v1H5c-2 0-3 2-3 5s1 5 3 5h2v-3c0-2 1-3 3-3h5c2 0 3-1 3-3V5c0-2-2-3-6-3z"/><path d="M9 5h.01M15 19h.01"/>'),
 'eye': svg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
 'eyeoff': svg('<path d="M17.9 17.9A10.1 10.1 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9.1 9.1 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M1 1l22 22"/>'),
 'menu': svg('<path d="M3 6h18M3 12h18M3 18h18"/>'),
}
ICON_S = {k: v.replace("'", "\\'") for k, v in ICON.items()}
ICON_D = {k: v.replace('"', '\\"') for k, v in ICON.items()}

# 1) chaptersData: strip emojis, replace point icons with SVG
m = re.search(r'let chaptersData = (\[.*?\]);\n', s, re.S)
if m:
    data = json.loads(m.group(1))
    def walk(o):
        if isinstance(o, str): return clean(o)
        if isinstance(o, list): return [walk(x) for x in o]
        if isinstance(o, dict): return {k: walk(v) for k, v in o.items()}
        return o
    data = walk(data)
    for c in data:
        for pt in c.get('learn', {}).get('points', []):
            pt['icon'] = ICON['check']
    s = s[:m.start(1)] + json.dumps(data, ensure_ascii=False) + s[m.end(1):]

# 2) strip emojis from the rest of the file
m2 = re.search(r'let chaptersData = (\[.*?\]);\n', s, re.S)
head, mid, tail = s[:m2.start(1)], s[m2.start(1):m2.end(1)], s[m2.end(1):]
head = '\n'.join(clean(l) if EMOJI.search(l) else l for l in head.split('\n'))
tail = '\n'.join(clean(l) if EMOJI.search(l) else l for l in tail.split('\n'))
s = head + mid + tail

# 3) icon replacements (idempotent: only replace empty placeholders)
reps = [
 ('<span></span><span class="nav-label">Course</span>', f'<span>{ICON["book"]}</span><span class="nav-label">Course</span>'),
 ('<span></span><span class="nav-label">Jupyter Notebook</span>', f'<span>{ICON["notebook"]}</span><span class="nav-label">Jupyter Notebook</span>'),
 ('<span></span><span class="nav-label">Ask Abraz</span>', f'<span>{ICON["bot"]}</span><span class="nav-label">Ask Abraz</span>'),
 ('<span style="color:oklch(var(--wa));"></span>', f'<span style="color:oklch(var(--wa));">{ICON["star"]}</span>'),
 ('> 0 pts</span>', f'>{ICON["star"]} 0 pts</span>'),
 ('<span id="pop-rank-icon" style="font-size:1.3rem;"></span>', f'<span id="pop-rank-icon" style="font-size:1.3rem;">{ICON["medal"]}</span>'),
 ('<span id="current-theme-icon"></span>', f'<span id="current-theme-icon">{ICON["moon"]}</span>'),
 ('id="close-mobile-sidebar-btn" class="btn btn-xs btn-ghost btn-circle md:hidden" title="Band Karein"></button>', f'id="close-mobile-sidebar-btn" class="btn btn-xs btn-ghost btn-circle md:hidden" title="Band Karein">{ICON["x"]}</button>'),
 ('id="drawer-settings-btn" title="API Key Settings"></button>', f'id="drawer-settings-btn" title="API Key Settings">{ICON["settings"]}</button>'),
 ('id="close-gemini-drawer" title="Close Drawer"></button>', f'id="close-gemini-drawer" title="Close Drawer">{ICON["x"]}</button>'),
 ('id="close-settings-btn"></button>', f'id="close-settings-btn">{ICON["x"]}</button>'),
 ('<div class="text-2xl mb-1"></div>\n          <div class="font-bold text-sm">48 Lessons', f'<div class="text-2xl mb-1">{ICON["book"]}</div>\n          <div class="font-bold text-sm">48 Lessons'),
 ('<div class="text-2xl mb-1"></div>\n          <div class="font-bold text-sm">Jupyter Editor', f'<div class="text-2xl mb-1">{ICON["notebook"]}</div>\n          <div class="font-bold text-sm">Jupyter Editor'),
 ('<div class="text-2xl mb-1"></div>\n          <div class="font-bold text-sm">Ask Abraz AI', f'<div class="text-2xl mb-1">{ICON["bot"]}</div>\n          <div class="font-bold text-sm">Ask Abraz AI'),
 ('<div class="text-2xl mb-1"></div>\n          <div class="font-bold text-sm">Certification', f'<div class="text-2xl mb-1">{ICON["cap"]}</div>\n          <div class="font-bold text-sm">Certification'),
 ('<span class="text-xl"></span>\n        <div>\n          <div class="font-bold text-sm leading-tight">Ask Abraz', f'<span class="text-xl">{ICON["bot"]}</span>\n        <div>\n          <div class="font-bold text-sm leading-tight">Ask Abraz'),
 ('<span></span> Python Seekho & Gemini Settings', f'<span>{ICON["settings"]}</span> Python Seekho & Gemini Settings'),
 ('<button type="submit" class="btn btn-sm btn-primary btn-square rounded-lg text-xs"></button>', f'<button type="submit" class="btn btn-sm btn-primary btn-square rounded-lg text-xs">{ICON["send"]}</button>'),
 ('<div style="font-size:1.6em;line-height:1;"></div>', f'<div style="font-size:1.6em;line-height:1;">{ICON["python"]}</div>'),
 ('<span> 48 Chapters</span>', f'<span>{ICON["book"]} 48 Chapters</span>'),
 ('placeholder=" Chapter dhoondein (e.g. lists, oop)..."', 'placeholder="Chapter dhoondein (e.g. lists, oop)..."'),
 ("const icon = type === 'success'? '': type === 'error'? '': '';", "const icon = type === 'success'? '"+ICON_S['check']+"': type === 'error'? '"+ICON_S['x']+"': '"+ICON_S['bulb']+"';"),
 ("name: 'Google Gemini',\n    icon: '',", "name: 'Google Gemini',\n    icon: '"+ICON_S['sparkle']+"',"),
 ("name: 'OpenAI',\n    icon: '',", "name: 'OpenAI',\n    icon: '"+ICON_S['zap']+"',"),
 ("name: 'Groq',\n    icon: '',", "name: 'Groq',\n    icon: '"+ICON_S['zap']+"',"),
 ("name: 'Anthropic Claude',\n    icon: '',", "name: 'Anthropic Claude',\n    icon: '"+ICON_S['brain']+"',"),
 ("name: 'OpenRouter',\n    icon: '',", "name: 'OpenRouter',\n    icon: '"+ICON_S['globe']+"',"),
 ("{ min:0,   icon:'', label:'Pehla Qadam'    }", "{ min:0,   icon:'"+ICON_S['medal']+"', label:'Pehla Qadam'    }"),
 ("{ min:50,  icon:'', label:'Python Seedha'  }", "{ min:50,  icon:'"+ICON_S['medal']+"', label:'Python Seedha'  }"),
 ("{ min:150, icon:'', label:'Python Explorer'}", "{ min:150, icon:'"+ICON_S['medal']+"', label:'Python Explorer'}"),
 ("{ min:300, icon:'', label:'Code Ninja'     }", "{ min:300, icon:'"+ICON_S['medal']+"', label:'Code Ninja'     }"),
 ("{ min:500, icon:'', label:'Script Master'  }", "{ min:500, icon:'"+ICON_S['medal']+"', label:'Script Master'  }"),
 ("{ min:800, icon:'', label:'Python Champion'}", "{ min:800, icon:'"+ICON_S['trophy']+"', label:'Python Champion'}"),
 ('icon: "", desc: "Dark slate & neon green"', 'icon: "'+ICON_D['moon']+'", desc: "Dark slate & neon green"'),
 ('icon: "", desc: "Deep obsidian & electric blue"', 'icon: "'+ICON_D['moon']+'", desc: "Deep obsidian & electric blue"'),
 ('icon: "", desc: "Clean warm white for daytime"', 'icon: "'+ICON_D['sun']+'", desc: "Clean warm white for daytime"'),
 ('icon: "", desc: "Dark purple & vibrant cyan"', 'icon: "'+ICON_D['sparkle']+'", desc: "Dark purple & vibrant cyan"'),
 ('icon: "", desc: "Deep emerald & soft mint"', 'icon: "'+ICON_D['layers']+'", desc: "Deep emerald & soft mint"'),
 ("if (el) el.textContent = mood? mood.icon: (name === 'dark' || name === 'night' || name === 'dracula'? '': '');", "if (el) el.innerHTML = mood? mood.icon: (name === 'dark' || name === 'night' || name === 'dracula'? '"+ICON_S['moon']+"': '"+ICON_S['sun']+"');"),
 ('<h3 class="text-warning"><span></span> ${p.title}</h3>', f'<h3 class="text-warning"><span>{ICON["flask"]}</span> ${{p.title}}</h3>'),
 ('data-prompt="Current lesson asan Roman Urdu mein samjhao."> Lesson</button>', f'data-prompt="Current lesson asan Roman Urdu mein samjhao.">{ICON["note"]} Lesson</button>'),
 ('data-prompt="Mera code analyze karo aur improvements batao."> Code Review</button>', f'data-prompt="Mera code analyze karo aur improvements batao.">{ICON["search"]} Code Review</button>'),
 ('data-prompt="Is topic par ek chota quiz sawal poocho."> Quick Quiz</button>', f'data-prompt="Is topic par ek chota quiz sawal poocho.">{ICON["question"]} Quick Quiz</button>'),
 ("toggleVisBtn.textContent = '';", "toggleVisBtn.innerHTML = '"+ICON_S['eyeoff']+"';"),
]
for a, b in reps:
    s = s.replace(a, b)

# 4) meta tags + favicon
if 'og:title' not in s:
    old = '<title>Python Seekho — Learn Python in Roman Urdu | 48 Chapters, Jupyter & AI Tutor</title>'
    if old not in s:
        old = re.search(r'<title>.*?</title>', s).group(0)
    new = '''<title>Python Seekho — Learn Python in Roman Urdu | 48 Chapters, Jupyter & AI Tutor</title>
<meta name="description" content="Python Seekho — a complete beginner-to-advanced Python course in Roman Urdu. 48 chapters, 144 quizzes, in-browser Jupyter notebook and an AI tutor. Free, no setup.">
<meta name="theme-color" content="#0f172a">
<meta property="og:type" content="website">
<meta property="og:title" content="Python Seekho — Learn Python in Roman Urdu">
<meta property="og:description" content="48 chapters, 144 quizzes, in-browser Jupyter notebook and an AI tutor. Free, no setup.">
<meta property="og:url" content="https://python-seekho.vercel.app">
<meta property="og:image" content="https://python-seekho.vercel.app/New_logo.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Python Seekho — Learn Python in Roman Urdu">
<meta name="twitter:description" content="48 chapters, 144 quizzes, in-browser Jupyter notebook and an AI tutor.">
<meta name="twitter:image" content="https://python-seekho.vercel.app/New_logo.png">
<link rel="icon" type="image/png" href="New_logo.png">
<link rel="apple-touch-icon" href="New_logo.png">'''
    s = s.replace(old, new, 1)

old = '''${isActive? '<span style="color:oklch(var(--p));font-size:0.75rem;"></span>': ''}'''
new = '''${isActive? '<span style="color:oklch(var(--p));font-size:0.75rem;"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px"><path d="M20 6L9 17l-5-5"/></svg></span>': ''}'''
s = s.replace(old, new)
p.write_text(s, encoding='utf-8')
print('upgrade done, bytes:', len(s))
