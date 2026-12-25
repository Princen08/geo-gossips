"""Writes src/videos/supercontinent.ts: puts the lines of script.txt where the scenes say @n (counted from 0, headings and blanks left out)."""
import re, sys
root = __file__.rsplit('/drafts/', 1)[0]
lines = [l.strip() for l in open(root + '/drafts/supercontinent/script.txt', encoding='utf8') if l.strip() and not l.startswith('#')]
used = []
def say(m):
    n = [int(x) for x in m.group(1).split('+')]; used.extend(n)
    return "say: '" + ' '.join(lines[i] for i in n) + "'"
src = re.sub(r'say: @([\d+]+)', say, open(root + '/drafts/supercontinent/scenes.ts.txt', encoding='utf8').read())
if sorted(used) != list(range(len(lines))): sys.exit(f'lines missing or doubled: {set(range(len(lines))) ^ set(used)}')
open(root + '/src/videos/supercontinent.ts', 'w', encoding='utf8').write(src); print(len(lines), 'lines,', src.count("say: '"), 'scenes')
