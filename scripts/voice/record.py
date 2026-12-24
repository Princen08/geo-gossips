"""AI voiceover with VoxCPM2 (Apache 2.0, runs locally). Only for videos where the user asked for an AI voice.

  python record.py <script.txt> <folder> [seed piece piece ...]

script.txt: one sentence per line, "# mood" starts a chapter (tense, warm).
Writes <folder>/000.wav ... and groups.json. Finished pieces are kept, so it can be stopped and started again.
With a seed and piece numbers only those pieces are made again. About a minute per piece on 4 cores, 5-6 GB of memory:
do not draw frames at the same time. Needs: pip install voxcpm soundfile "torch==2.8.0" "torchaudio==2.8.0". Two hours for an 8 minute script.
Then join.py, clean.sh and `npm run transcribe`.
"""
import json, os, sys, time
import soundfile as sf

script, folder = sys.argv[1:3]
MOOD = {'tense': 'dramatic, tense, emotional storyteller', 'warm': 'warm, smooth, curious, emotional storyteller'}
pieces, chapter, mood, new = [], 0, 'warm', True
for line in open(script, encoding='utf8').read().split('\n'):
    if not line.strip():
        continue
    if line[0] == '#':
        chapter, new = chapter + 1, True
        mood = next((m for m in MOOD if m in line.lower()), 'warm')
        continue
    if not new and len(pieces[-1]['text']) + len(line) < 150:
        pieces[-1]['text'] += ' ' + line
    else:
        pieces.append({'ch': chapter, 'mood': mood, 'text': line})
    new = False
os.makedirs(folder, exist_ok=True)
json.dump(pieces, open(f'{folder}/groups.json', 'w'), ensure_ascii=False, indent=1)
print(len(pieces), 'pieces', flush=True)
if sys.argv[3:] == ['list']:
    sys.exit()

import torch
from voxcpm import VoxCPM
torch.set_num_threads(4)
model = VoxCPM.from_pretrained('openbmb/VoxCPM2', load_denoiser=False, optimize=False)
sr, start = model.tts_model.sample_rate, time.time()
seed = int(sys.argv[3]) if len(sys.argv) > 3 else 4
only = {int(a) for a in sys.argv[4:]}
reference = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'reference.wav')
for i, p in enumerate(pieces):
    file = f'{folder}/{i:03d}.wav'
    if (only and i not in only) or (not only and os.path.exists(file)):
        continue
    for attempt in range(3):  # far too slow or too fast means the model lost the text
        torch.manual_seed(seed + attempt)
        wave = model.generate(text=f"({MOOD[p['mood']]}){p['text']}", reference_wav_path=reference, cfg_value=2.0,
                              inference_timesteps=8, retry_badcase=False, max_len=400)
        if 9 < len(p['text']) / (len(wave) / sr) < 21:
            break
    sf.write(f'{folder}/_t.wav', wave, sr)
    os.replace(f'{folder}/_t.wav', file)
    print(i, round(len(wave) / sr, 1), 's, try', attempt + 1, '| total', round(time.time() - start), 's', flush=True)
