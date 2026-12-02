"""Generate English PCM WAV clips using the macOS Samantha voice."""
import concurrent.futures, json, subprocess, tempfile, wave
from pathlib import Path
root = Path(__file__).resolve().parents[1]
words = json.loads((root / 'words.js').read_text().split('=', 1)[1].strip().rstrip(';'))
texts = {w['en'] for w in words}
def generate(text):
    dest = root / 'audio' / (text.replace(' ', '-') + '.wav')
    with tempfile.TemporaryDirectory(prefix='molly-audio-') as temp:
        source = Path(temp) / 'speech.aiff'
        subprocess.run(['say', '-v', 'Samantha', '-r', '135', '-o', str(source), text], check=True)
        subprocess.run(['afconvert', '-f', 'WAVE', '-d', 'LEI16', str(source), str(dest)], check=True)
    with wave.open(str(dest)) as wav:
        if wav.getnframes() < 2000: raise RuntimeError('Empty/short audio: ' + text)
    return text
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    completed = list(pool.map(generate, sorted(texts)))
print(f'Generated and validated {len(completed)} English audio files.')
