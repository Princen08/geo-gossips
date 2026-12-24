"""Times every word of a voice made by record.py + join.py, for: npm run transcribe -- <id> <voice> --heard words.json
The text is known, so the speech model only lines it up with the sound: a few seconds per piece, no misheard words.
  python words.py <voice> <folder> <language>       needs: pip install faster-whisper
"""
import json, os, subprocess, sys, time
import numpy as np
from faster_whisper import WhisperModel
from faster_whisper.audio import pad_or_trim
from faster_whisper.tokenizer import Tokenizer
voice, folder, lang = sys.argv[1:4]
spans, pieces, out, start = json.load(open(f'{folder}/spans.json')), json.load(open(f'{folder}/groups.json')), [], time.time()
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
pcm = np.frombuffer(raw, np.float32)
model = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=os.cpu_count() or 4)
tok = Tokenizer(model.hf_tokenizer, True, 'transcribe', lang)
for (a, b), p in zip(spans, pieces):
    features = model.feature_extractor(pcm[int(a * 16000):int((b + 0.1) * 16000)])
    frames = features.shape[-1]
    tokens = tok.encode(' ' + p['text'])
    got = model.find_alignment(tok, [tokens], model.encode(pad_or_trim(features, model.feature_extractor.nb_max_frames)), min(frames, 3000))[0]
    # tokens come back in words; join them again at the spaces of the script
    words, buf = [], None
    for w in got:
        if buf is None or w['word'].startswith(' '): buf = {'text': '', 'startMs': (a + w['start']) * 1000}; words.append(buf)
        buf['text'] += w['word'].strip(); buf['endMs'] = (a + w['end']) * 1000
    if [w['text'] for w in words] != p['text'].split(): print('words differ:', [w['text'] for w in words], p['text'], flush=True)
    out += [{**w, 'startMs': round(w['startMs']), 'endMs': round(w['endMs'])} for w in words]
json.dump(out, open(f'{folder}/words.json', 'w'), ensure_ascii=False); print(len(out), 'words', round(time.time() - start), 's')
