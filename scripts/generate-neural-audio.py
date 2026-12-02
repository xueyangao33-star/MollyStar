"""Generate bundled MP3s with the en-US-JennyNeural voice.
Requires edge-tts. Only textbook words are sent to the synthesis service.
"""
import asyncio
import json
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parents[1]
VOICE = 'en-US-JennyNeural'
RATE = '-10%'

async def main():
    words = json.loads((ROOT / 'words.js').read_text().split('=', 1)[1].strip().rstrip(';'))
    texts = sorted({word['en'] for word in words})
    folder = ROOT / 'audio-natural'
    folder.mkdir(exist_ok=True)
    semaphore = asyncio.Semaphore(3)
    async def generate(text):
        dest = folder / (text.replace(' ', '-') + '.mp3')
        if dest.exists() and dest.stat().st_size > 1500:
            return
        async with semaphore:
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(dest))
                    if dest.stat().st_size < 1500:
                        raise ValueError('Audio too short: ' + text)
                    print(text, flush=True)
                    return
                except Exception:
                    if attempt == 2:
                        raise
                    await asyncio.sleep(2 + attempt * 3)
    await asyncio.gather(*(generate(text) for text in texts))
    print(f'Complete: {len(texts)} natural-voice audio clips.', flush=True)

if __name__ == '__main__':
    asyncio.run(main())
