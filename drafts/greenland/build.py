"""Writes src/videos/greenland.ts: puts the lines of script.txt where the scenes below say @n (lines counted from 0, headings and blanks left out)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/greenland/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
EMPH = ['सत्तावन हज़ार', 'गुप्त शहर', 'चौदह गुना', 'दो तिहाई', 'कोई सड़क', 'एरिक द रेड', 'ग़ायब', 'इनुइट', 'न्यूयॉर्क', 'तीन किलोमीटर', 'बुर्ज ख़लीफ़ा', 'विशाल घाटी', 'सात मीटर', 'दस करोड़ डॉलर', 'चार दिन', 'कैंप सेंचुरी', 'परमाणु रिएक्टर', 'छह सौ परमाणु मिसाइलें', 'ग्लोब', 'सबसे छोटा रास्ता', 'दरवाज़ा', 'रेयर अर्थ', 'आठवें', 'टैरिफ़', 'समझौते', 'बिका नहीं', 'पचासी प्रतिशत', 'छप्पन प्रतिशत', 'पैसा', 'नब्बे प्रतिशत', 'कलालित नुनात']
def say(m):
    out = []
    for n in m.group(1).split('+'):
        used.append(int(n)); t = lines[int(n)]
        for e in EMPH:
            i = t.find(e)
            if i >= 0 and '**' not in t:
                j = i + len(e)
                while j < len(t) and t[j] in '.,?।': j += 1
                t = t[:i] + '**' + t[i:j] + '**' + t[j:]
        out.append(t)
    return "say: '" + ' '.join(out) + "'"
src = open(root + '/drafts/greenland/scenes.ts.txt', encoding='utf8').read()
# '@7a' and '@7b': one line in two scenes, cut after the given text
def part(m):
    n, side, cut = int(m.group(1)), m.group(2), m.group(3); a, b = lines[n].split(cut); used.append(n if side == 'a' else n + 0.5)
    return "say: '" + (a + cut if side == 'a' else b).strip() + "'"
src = re.sub(r"say: @(\d+)([ab])\|([^|]+)\|", part, src)
src = re.sub(r'say: @([\d+]+)', say, src)
want = list(range(len(lines))); have = sorted(u for u in used if u == int(u))
if have != want: sys.exit(f'lines missing or doubled: {sorted(set(want) ^ set(have))} {[x for x in have if have.count(x) > 1]}')
open(root + '/src/videos/greenland.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
