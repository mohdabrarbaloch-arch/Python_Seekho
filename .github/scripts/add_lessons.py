import re, json, pathlib

p = pathlib.Path('index.html')
s = p.read_text(encoding='utf-8')
m = re.search(r'let chaptersData = (\[.*?\]);\n', s, re.S)
data = json.loads(m.group(1))

if any(c.get('id') == 49 for c in data):
    print('lessons already added')
    raise SystemExit(0)

extra = json.loads(pathlib.Path('.github/scripts/extra_lessons.json').read_text(encoding='utf-8'))
data.extend(extra)
s = s[:m.start(1)] + json.dumps(data, ensure_ascii=False) + s[m.end(1):]

for a, b in [('48 Chapters', '52 Chapters'), ('48 chapters', '52 chapters'),
             ('0 / 48', '0 / 52'), ('max="48"', 'max="52"'),
             ('48 Lessons', '52 Lessons'), ('Complete all 48 Chapters', 'Complete all 52 Chapters'),
             ('(48 Chapters)', '(52 Chapters)'), ('all 48 chapters', 'all 52 chapters'),
             ('// 48', '// 52')]:
    s = s.replace(a, b)

p.write_text(s, encoding='utf-8')
print('lessons added, total:', len(data))
