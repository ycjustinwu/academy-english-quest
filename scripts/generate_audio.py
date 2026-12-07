#!/usr/bin/env python3
"""Generate pre-baked en-GB MP3 audio clips for a question pack using edge-tts."""
import asyncio
import json
import os
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_VOCAB = "en-GB-RyanNeural"
VOICE_GRAMMAR = "en-GB-SoniaNeural"


async def synth_one(text, voice, out_path, rate="-5%"):
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await comm.save(out_path)


async def main():
    pack_path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "packs", "v1-sample-10.json")
    with open(pack_path, "r", encoding="utf-8") as f:
        pack = json.load(f)

    generated = 0
    for q in pack["questions"]:
        rel_audio = q.get("audio_en_gb")
        if not rel_audio:
            continue
        out_path = os.path.join(ROOT, rel_audio)
        if q["domain"] == "vocab" and q.get("target_word"):
            text = q["target_word"]
            voice = VOICE_VOCAB
            rate = "-8%"
        else:
            text = q["answer"]
            voice = VOICE_GRAMMAR
            rate = "-5%"
        await synth_one(text, voice, out_path, rate=rate)
        size = os.path.getsize(out_path)
        print(f"OK {rel_audio} ({size} bytes) <- [{voice}] {text!r}", flush=True)
        generated += 1

    print(f"Generated {generated} en-GB MP3 files.")


if __name__ == "__main__":
    asyncio.run(main())
