"""Writes src/videos/egypt.ts: puts the lines of script.txt where scenes.ts.txt says @n (lines counted from 0, headings and blanks left out)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/egypt/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
EMPH = ['पंचानवे प्रतिशत', 'पंजाब', 'व्हेल', 'पतली सी लकीर', 'रोशनी', 'नील नदी', 'बीस किलोमीटर', 'बारिश', 'गिल्फ़ कबीर', 'तैरते', 'झीलें', 'नील के किनारे', 'संयोग नहीं', 'उत्तर की तरफ़', 'इथियोपिया', 'बाढ़', 'काली', 'पिरामिड', 'रेगिस्तान', 'वादी अल-हितान', 'पिछले पैर', 'क़त्तारा', 'परमाणु बमों', 'बंद कर दिया', 'नासिर', 'स्वेज़ नहर', 'असवान हाई डैम', 'अबू सिंबल', 'हज़ार से ज़्यादा', 'पचास हज़ार', 'नब्बे प्रतिशत', 'पचासी प्रतिशत', 'साढ़े बाईस अरब', 'चार गुना', 'दो प्रतिशत', 'गेहूँ', 'नई राजधानी', 'तीस हज़ार', 'देशरेत', 'केमेत', 'नदी']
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
src = open(root + '/drafts/egypt/scenes.ts.txt', encoding='utf8').read()
# '@7a' and '@7b': one line in two scenes, cut after the given text
def part(m):
    n, side, cut = int(m.group(1)), m.group(2), m.group(3); a, b = lines[n].split(cut); used.append(n if side == 'a' else n + 0.5)
    return "say: '" + (a + cut if side == 'a' else b).strip() + "'"
src = re.sub(r"say: @(\d+)([ab])\|([^|]+)\|", part, src)
src = re.sub(r'say: @([\d+]+)', say, src)
# Real course of the river (Natural Earth), from drafts/egypt/nile.json
import json
N = json.load(open(root + '/drafts/egypt/nile.json')); seg = lambda name, a, b: next((c if abs(c[0][1] - a) < 0.1 else c[::-1]) for n, g in N if n == name for c in ([g['coordinates']] if g['type'] == 'LineString' else g['coordinates']) if {round(c[0][1], 1), round(c[-1][1], 1)} == {a, b})
thin = lambda pts: [[round(x, 2), round(y, 2)] for i, (x, y) in enumerate(pts) if i % 2 == 0 or i == len(pts) - 1]
blue = seg('Abay', 11.6, 10.1) + seg('El Bahr el Azraq', 10.1, 11.3) + seg('El Bahr el Azraq', 11.3, 11.8) + seg('El Bahr el Azraq', 11.8, 15.6)
low = seg('Nile', 15.6, 18.5) + seg('Nile', 18.5, 21.6) + seg('Nile', 21.6, 24.0); egy = seg('Nile', 24.0, 30.1)
src = src.replace('%BLUE%', str(thin(blue))).replace('%LOW%', str(thin(low))).replace('%EGY%', str(thin(egy)))
want = list(range(len(lines))); have = sorted(u for u in used if u == int(u))
if have != want: sys.exit(f'lines missing or doubled: {sorted(set(want) ^ set(have))} {[x for x in have if have.count(x) > 1]}')
open(root + '/src/videos/egypt.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
