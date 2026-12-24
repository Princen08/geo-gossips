"""Writes src/videos/nepal.ts: puts the lines of script.txt where the scenes below say @n (lines counted from 0, headings and blanks left out)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/nepal/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
EMPH = ['ग़ुलाम नहीं', 'ओडिशा', 'तीन तरफ़', 'आधा सच', 'आज़ाद', 'गोरखा', 'ढाई हज़ार', 'सिंधुली', 'दो पत्थरों', 'मच्छर', 'तराई', 'मलेरिया', 'जाल', 'दीवार', 'तिब्बत', 'सतलुज', 'सिक्किम', 'ईस्ट इंडिया कंपनी', 'नालापानी', 'छह सौ', 'गिलेस्पी', 'सत्तर', 'बहादुर विरोधी', 'पचास किलोमीटर', 'एक तिहाई', 'रेज़िडेंट', 'पैसा', 'व्यापार', 'चीन', 'भर्ती', 'जंग बहादुर राणा', 'लंदन', 'लखनऊ', 'कड़वा सच', 'लौटा दिया', 'एक लाख', 'काग़ज़', 'चौबीस साल', 'एक सौ चार साल', 'उन्नीस सौ इक्यावन', 'पंद्रह अगस्त', 'देश नहीं']
def say(m):
    out = []
    for n in m.group(1).split('+'):
        used.append(int(n)); t = lines[int(n)]
        for e in EMPH:
            m2 = re.search(r'(?<!\S)' + re.escape(e) + r'(?=[.,?।\s]|$)', t); i = m2.start() if m2 else -1  # whole words only
            if i >= 0 and '**' not in t:
                j = i + len(e)
                while j < len(t) and t[j] in '.,?।': j += 1
                t = t[:i] + '**' + t[i:j] + '**' + t[j:]
        out.append(t)
    return "say: '" + ' '.join(out) + "'"
src = open(root + '/drafts/nepal/scenes.ts.txt', encoding='utf8').read()
# '@7a' and '@7b': one line in two scenes, cut after the given text
def part(m):
    n, side, cut = int(m.group(1)), m.group(2), m.group(3); a, b = lines[n].split(cut); used.append(n if side == 'a' else n + 0.5)
    return "say: '" + (a + cut if side == 'a' else b).strip() + "'"
src = re.sub(r"say: @(\d+)([ab])\|([^|]+)\|", part, src)
src = re.sub(r'say: @([\d+]+)', say, src)
want = list(range(len(lines))); have = sorted(u for u in used if u == int(u))
if have != want: sys.exit(f'lines missing or doubled: {sorted(set(want) ^ set(have))} {[x for x in have if have.count(x) > 1]}')
open(root + '/src/videos/nepal.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
