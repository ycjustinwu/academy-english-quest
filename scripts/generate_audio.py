#!/usr/bin/env python3
"""Batch-generate pre-baked en-GB MP3 audio clips for one or more question packs using edge-tts."""
import asyncio
import json
import os
import sys

import edge_tts

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE_VOCAB = "en-GB-RyanNeural"
VOICE_GRAMMAR = "en-GB-SoniaNeural"


async def synth_one(sem, rel_audio, text, voice, rate):
    out_path = os.path.join(ROOT, rel_audio)
    if os.path.exists(out_path) and os.path.getsize(out_path) >= 2048:
        return (rel_audio, "skip", os.path.getsize(out_path))
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    async with sem:
        last_err = ""
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate)
                await comm.save(out_path)
                sz = os.path.getsize(out_path)
                if sz >= 1024:
                    return (rel_audio, "ok", sz)
                last_err = f"tiny file {sz}B"
            except Exception as e:
                last_err = str(e)
            await asyncio.sleep(1.5 * (attempt + 1))
    return (rel_audio, f"fail:{last_err[:120]}", 0)


async def main():
    pack_paths = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not pack_paths:
        pack_paths = [
            os.path.join(ROOT, "packs", "v1-diagnostic.json"),
            os.path.join(ROOT, "packs", "v1-track-a.json"),
            os.path.join(ROOT, "packs", "v1-track-b.json"),
        ]

    jobs = []
    for p in pack_paths:
        pack = json.load(open(p, "r", encoding="utf-8"))
        for q in pack["questions"]:
            rel = q.get("audio_en_gb")
            if not rel:
                continue
            if q["domain"] == "vocab" and q.get("target_word"):
                jobs.append((rel, q["target_word"], VOICE_VOCAB, "-8%"))
            else:
                jobs.append((rel, q["answer"], VOICE_GRAMMAR, "-5%"))

    print(f"Total audio targets: {len(jobs)}", flush=True)
    sem = asyncio.Semaphore(6)
    tasks = [synth_one(sem, rel, txt, voice, rate) for rel, txt, voice, rate in jobs]

    ok = skip = fail = total_bytes = 0
    for idx, coro in enumerate(asyncio.as_completed(tasks), 1):
        rel, status, sz = await coro
        total_bytes += sz
        if status == "ok":
            ok += 1
        elif status == "skip":
            skip += 1
        else:
            fail += 1
            print(f"FAIL {rel}: {status}", flush=True)
        if idx % 40 == 0 or idx == len(jobs):
            print(f"Progress {idx}/{len(jobs)} (ok={ok}, skip={skip}, fail={fail}, {total_bytes/1e6:.2f} MB)", flush=True)

    print(f"DONE: ok={ok}, skip={skip}, fail={fail}, total={total_bytes/1e6:.2f} MB", flush=True)
    sys.exit(0 if fail == 0 else 1)


if __name__ == "__main__":
    asyncio.run(main())
