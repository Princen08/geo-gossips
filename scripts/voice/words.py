"""Times every word of a voice made by record.py + join.py, piece by piece, for: npm run transcribe -- <id> <voice> --heard words.json
  python words.py <voice> <folder> <language>       needs: pip install faster-whisper
"""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from faster_whisper import WhisperModel
voice, folder, lang = sys.argv[1:4]
spans = json.load(open(f'{folder}/spans.json'))
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', voice, '-f', 'f32le', '-ac', '1', '-ar', '16000', '-'], capture_output=True, check=True).stdout
pcm = np.frombuffer(raw, np.float32)
model = WhisperModel('large-v3-turbo', device='cpu', compute_type='int8', cpu_threads=max(1, (os.cpu_count() or 4) // 2), num_workers=2)
tok = model.hf_tokenizer
digits = [i for i in tok.get_vocab().values() if any(c.isdigit() for c in tok.decode([i]))]  # numbers written out, as in the script
def words(span):
    a, b = span
    got = model.transcribe(pcm[int(a * 16000):int((b + 0.1) * 16000)], language=lang, beam_size=2, word_timestamps=True, condition_on_previous_text=False, suppress_tokens=[-1] + digits)[0]
    return [{'text': w.word.strip(), 'startMs': round((a + w.start) * 1000), 'endMs': round((a + w.end) * 1000)} for s in got for w in s.words if any(c.isalnum() for c in w.word)]
with ThreadPoolExecutor(2) as pool: out = [w for piece in pool.map(words, spans) for w in piece]
json.dump(out, open(f'{folder}/words.json', 'w'), ensure_ascii=False); print(len(out), 'words')
