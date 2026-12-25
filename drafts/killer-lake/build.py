"""Writes src/videos/killer-lake.ts: puts the lines of script.txt where the scenes below say @n (lines counted from 0, headings and blanks left out)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/killer-lake/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
EMPH = ['सत्रह सौ', 'किसने मारा', 'दो सौ आठ मीटर', 'सफ़ेद बादल', 'दस किलोमीटर', 'ज्वालामुखी', 'भूकंप', 'तीन सुराग़', 'तेल बाक़ी', 'कार्बन डाइऑक्साइड', 'बुर्ज ख़लीफ़ा', 'पंद्रह लीटर', 'पच्चीस मीटर', 'पंचानवे किलोमीटर', 'सैंतीस लोग', 'चालीस मीटर', 'दो हज़ार गुना', 'बीस लाख', 'पाँचवाँ हिस्सा', 'साँस छोड़']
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
src = open(root + '/drafts/killer-lake/scenes.ts.txt', encoding='utf8').read()
# '@7a' and '@7b': one line in two scenes, cut after the given text
def part(m):
    n, side, cut = int(m.group(1)), m.group(2), m.group(3); a, b = lines[n].split(cut); used.append(n if side == 'a' else n + 0.5)
    return "say: '" + (a + cut if side == 'a' else b).strip() + "'"
src = re.sub(r"say: @(\d+)([ab])\|([^|]+)\|", part, src)
src = re.sub(r'say: @([\d+]+)', say, src)
want = list(range(len(lines))); have = sorted(u for u in used if u == int(u))
if have != want: sys.exit(f'lines missing or doubled: {sorted(set(want) ^ set(have))} {[x for x in have if have.count(x) > 1]}')
open(root + '/src/videos/killer-lake.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
