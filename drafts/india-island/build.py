"""Writes src/videos/india-island.ts: puts the lines of script.txt where scenes.ts.txt says @n (lines counted from 0, headings and blanks left out; @3+4 joins two)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]; here = root + '/drafts/india-island/'
lines = [l.strip() for l in open(here + 'script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
def say(m):
    n = [int(x) for x in m.group(1).split('+')]; used.extend(n)
    return "say: '" + ' '.join(lines[i] for i in n) + "'"
src = re.sub(r'say: @([\d+]+)', say, open(here + 'scenes.ts.txt', encoding='utf8').read())
if used != list(range(len(lines))): sys.exit(f'lines missing, doubled or out of order: {used}')
open(root + '/src/videos/india-island.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
