#!/usr/bin/env python3
"""Start a Geo Shorts project: python3 start.py <new-folder>. Never overwrites anything."""
import pathlib
import shutil
import sys

skill = pathlib.Path(__file__).resolve().parent.parent
engine = skill / 'assets' / 'engine'
if len(sys.argv) != 2:
    sys.exit(__doc__)
target = pathlib.Path(sys.argv[1]).resolve()
if not engine.is_dir():
    sys.exit('This copy of the skill lives inside a project that already has the engine. Work there: npm run new -- <video-id>')
if target.exists() and any(target.iterdir()):
    sys.exit(f'{target} is not empty')
shutil.copytree(engine, target, dirs_exist_ok=True)
(target / 'gitignore').rename(target / '.gitignore')
# The project carries the skill, so later sessions in that folder know how to work.
home = target / '.claude' / 'skills'
shutil.copytree(skill, home / 'geo-shorts', ignore=shutil.ignore_patterns('assets', 'cinematic-film', '__pycache__'))
shutil.copytree(skill / 'cinematic-film', home / 'cinematic-film')
(home / 'cinematic-film' / 'GUIDE.md').rename(home / 'cinematic-film' / 'SKILL.md')
print(f'Created {target}\nNext:\n  cd {target}\n  npm install\n  npm run setup\n  npm run new -- my-first-video')
