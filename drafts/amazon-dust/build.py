"""Writes src/videos/amazon-dust.ts: puts the lines of script.txt where the scenes below say @n (lines counted from 0, headings and blanks left out)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/amazon-dust/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
EMPH = ['एक रेगिस्तान', 'करोड़ों टन', 'मरी हुई झील', 'कहानी पलट', 'धोखा', 'फ़ॉस्फ़ोरस', 'साठ प्रतिशत', 'अठारह करोड़', 'दो करोड़ अस्सी लाख', 'बाईस हज़ार', 'बोडेले', 'राजस्थान', 'चालीस प्रतिशत', 'सात लाख', 'ट्विस्ट', 'फ़िंगरप्रिंट', 'एक हज़ार साल', 'ना के बराबर', 'ग़लत', 'धुआँ', 'आधा हिस्सा', 'तेईस ग्राम', 'छियासी प्रतिशत', 'हवा नक़्शा']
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
src = open(root + '/drafts/amazon-dust/scenes.ts.txt', encoding='utf8').read()
# '@7a' and '@7b': one line in two scenes, cut after the given text
def part(m):
    n, side, cut = int(m.group(1)), m.group(2), m.group(3); a, b = lines[n].split(cut); used.append(n if side == 'a' else n + 0.5)
    return "say: '" + (a + cut if side == 'a' else b).strip() + "'"
src = re.sub(r"say: @(\d+)([ab])\|([^|]+)\|", part, src)
src = re.sub(r'say: @([\d+]+)', say, src)
want = list(range(len(lines))); have = sorted(u for u in used if u == int(u))
if have != want: sys.exit(f'lines missing or doubled: {sorted(set(want) ^ set(have))} {[x for x in have if have.count(x) > 1]}')
open(root + '/src/videos/amazon-dust.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
