import re, json, pathlib, shutil

root = pathlib.Path('.')
s = (root / 'index.html').read_text(encoding='utf-8')
m = re.search(r'let chaptersData = (\[.*?\]);\n', s, re.S)
data = json.loads(m.group(1))

# assets/
assets = root / 'assets'
assets.mkdir(exist_ok=True)
if (root / 'New_logo.png').exists():
    shutil.copyfile(root / 'New_logo.png', assets / 'logo.png')

# lessons/
lessons = root / 'lessons'
lessons.mkdir(exist_ok=True)

def strip_html(t):
    t = re.sub(r'<[^>]+>', '', t or '')
    return t.replace('&amp;', '&').replace('&lt;', '<').replace('&gt;', '>').strip()

def slugify(t):
    t = re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')
    return t or 'lesson'

index = []
for c in data:
    n = c.get('id', 0)
    title = c.get('title', '')
    slug = f"{n:02d}-{slugify(title)}"
    learn = c.get('learn', {}) or {}
    lines = [f"# {n}. {title}", "", f"*{c.get('subtitle','')}*", "", f"**Tier:** {c.get('tier','')}", ""]
    if learn.get('intro'):
        lines += [strip_html(learn['intro']), ""]
    for pt in learn.get('points', []) or []:
        lines += [f"## {pt.get('heading','')}", "", strip_html(pt.get('text','')), ""]
        if pt.get('highlight'):
            lines += [f"> {strip_html(pt['highlight'])}", ""]
    for ex in learn.get('examples', []) or []:
        lines += [f"### Example: {ex.get('title','')}", "", "```python", ex.get('code',''), "```", ""]
    if learn.get('output'):
        lines += ["**Output:**", "", "```", strip_html(learn['output']), "```", ""]
    practice = c.get('practice') or []
    if practice:
        lines += ["## Practice", ""]
        for i, p in enumerate(practice, 1):
            q = p.get('question') or p.get('q') or ''
            lines += [f"{i}. {strip_html(q)}"]
        lines += [""]
    quiz = c.get('quiz') or []
    if quiz:
        lines += ["## Quiz", ""]
        for i, q in enumerate(quiz, 1):
            lines += [f"**Q{i}. {strip_html(q.get('question',''))}**", ""]
            for opt in q.get('options', []) or []:
                lines += [f"- {strip_html(opt)}"]
            lines += [""]
    (lessons / f"{slug}.md").write_text('\n'.join(lines).strip() + '\n', encoding='utf-8')
    index.append({"id": n, "title": title, "tier": c.get('tier',''), "file": f"lessons/{slug}.md"})

(lessons / 'index.json').write_text(json.dumps(index, ensure_ascii=False, indent=2), encoding='utf-8')
print('lessons written:', len(index))
