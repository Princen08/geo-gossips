"""Writes src/videos/antarctica.ts: puts the lines of script.txt where the scenes say @n (lines counted from 0, headings and blanks left out). Same marks as drafts/greenland/build.py."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/antarctica/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
def say(m):
    used.extend(int(n) for n in m.group(1).split('+'))
    return "say: '" + ' '.join(lines[int(n)] for n in m.group(1).split('+')) + "'"
def part(m):
    n, side, cut = int(m.group(1)), m.group(2), m.group(3); a, b = lines[n].split(cut); used.append(n if side == 'a' else n + 0.5)
    return "say: '" + (a + cut if side == 'a' else b).strip() + "'"
src = open(root + '/drafts/antarctica/scenes.ts.txt', encoding='utf8').read()
src = re.sub(r"say: @(\d+)([ab])\|([^|]+)\|", part, src)
src = re.sub(r'say: @([\d+]+)', say, src)
want = list(range(len(lines))); have = sorted(u for u in used if u == int(u))
if have != want: sys.exit(f'lines missing or doubled: {sorted(set(want) ^ set(have))} {[x for x in have if have.count(x) > 1]}')
open(root + '/src/videos/antarctica.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
