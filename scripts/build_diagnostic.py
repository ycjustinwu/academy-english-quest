#!/usr/bin/env python3
"""Build packs/v1-diagnostic.json — 20-question CEFR A1-B2 routing diagnostic."""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:24]


# Format per item:
# (id, leitner_key, domain, cefr, tier, mechanic, target_word, prompt, choices_or_tiles, answer, hint_elim, explanation, boss)
ITEMS = [
    # --- A1 (Q1-Q5) ---
    ("DG-V-001", "vocab:brave", "vocab", "A1", 1, "mcq_audio_context", "brave",
     "Listen and choose the best word: The ___ puppy barked to warn the villagers.",
     ["brave", "sleepy", "empty", "noisy"], "brave", ["empty", "noisy"],
     "'Brave' means showing courage and not being afraid of danger.", False),
    ("DG-V-002", "vocab:lantern", "vocab", "A1", 1, "tile_cloze_spell", "lantern",
     "Tap tiles to spell the missing word (a light you can carry): Hold up your ___ on the dark stairs.",
     ["lan", "tern", "len", "tarn"], "lantern", None,
     "'Lantern' (lan-tern) is a lamp with a handle that you can carry.", False),
    ("DG-G-003", "grammar:be_verb_plural", "grammar", "A1", 1, "grammar_fix_order", None,
     "Fix the verb and build the sentence about two people:",
     ["Tom and Maya", "are", "ready", "for the", "morning", "quest.", "is"],
     "Tom and Maya are ready for the morning quest.", None,
     "Use 'are' (not 'is') when the subject has two or more people.", False),
    ("DG-V-004", "vocab:ancient", "vocab", "A1", 2, "mcq_audio_context", "ancient",
     "Listen and choose the word meaning 'very old': We found an ___ stone key beneath the floor.",
     ["ancient", "narrow", "polite", "sudden"], "ancient", ["polite", "sudden"],
     "'Ancient' means belonging to a very distant past.", False),
    ("DG-G-005", "grammar:past_simple_irregular", "grammar", "A1", 2, "grammar_fix_order", None,
     "Build the past-tense sentence (leave out the wrong verb):",
     ["Yesterday", "we", "caught", "a glowing", "firefly.", "catched"],
     "Yesterday we caught a glowing firefly.", None,
     "The irregular past simple of 'catch' is 'caught', never 'catched'.", False),

    # --- A2 (Q6-Q10) ---
    ("DG-V-006", "vocab:curious", "vocab", "A2", 3, "mcq_audio_context", "curious",
     "Listen and complete: The ___ owl tilted its head at the ticking compass.",
     ["curious", "crowded", "shallow", "frozen"], "curious", ["crowded", "frozen"],
     "'Curious' means eager to know or learn something.", False),
    ("DG-V-007", "vocab:rescue", "vocab", "A2", 3, "tile_cloze_spell", "rescue",
     "Tap tiles to spell the missing word (save from danger): The scouts raced down the cliff to ___ the hiker.",
     ["res", "cue", "rez", "kew"], "rescue", None,
     "'Rescue' (res-cue) means to save someone from a dangerous situation.", False),
    ("DG-G-008", "grammar:comparative_more", "grammar", "A2", 4, "grammar_fix_order", None,
     "Build the correct comparison sentence:",
     ["This", "mountain", "trail is", "more", "dangerous", "than", "the forest path.", "dangerouser"],
     "This mountain trail is more dangerous than the forest path.", None,
     "Long adjectives like 'dangerous' use 'more + adjective + than'.", False),
    ("DG-V-009", "vocab:whisper", "vocab", "A2", 4, "tile_cloze_spell", "whisper",
     "Tap tiles to spell the missing word (speak very softly): She spoke in a quiet ___ inside the library.",
     ["whis", "per", "wis", "par"], "whisper", None,
     "'Whisper' starts with 'wh-' and means to speak very softly.", False),
    ("DG-V-010", "vocab:eager", "vocab", "A2", 5, "mcq_audio_context", "eager",
     "Listen and choose the best fit: Every cadet was ___ to open the sealed map.",
     ["eager", "clumsy", "bitter", "hollow"], "eager", ["bitter", "hollow"],
     "'Eager' means very excited and keen to do something.", True),

    # --- B1 (Q11-Q15) ---
    ("DG-V-011", "vocab:hesitate", "vocab", "B1", 5, "mcq_audio_context", "hesitate",
     "Listen and complete: Do not ___ to ask your mentor if a clue seems unclear.",
     ["hesitate", "celebrate", "decorate", "estimate"], "hesitate", ["decorate", "estimate"],
     "'Hesitate' means to pause uncertainly before acting or speaking.", False),
    ("DG-V-012", "vocab:obstacle", "vocab", "B1", 6, "tile_cloze_spell", "obstacle",
     "Tap tiles to spell the missing word (something blocking the way): A fallen oak tree was the last ___ on the road.",
     ["ob", "sta", "cle", "ste", "kel"], "obstacle", None,
     "'Obstacle' (ob-sta-cle) is something that blocks progress or movement.", False),
    ("DG-G-013", "grammar:passive_past_simple", "grammar", "B1", 6, "grammar_fix_order", None,
     "Build the passive sentence (focus on the bridge, not who built it):",
     ["The", "marble", "bridge", "was", "built", "two centuries", "ago.", "builded"],
     "The marble bridge was built two centuries ago.", None,
     "Past simple passive uses 'was/were + past participle' ('built').", False),
    ("DG-V-014", "vocab:genuine", "vocab", "B1", 7, "mcq_audio_context", "genuine",
     "Listen and choose the word meaning 'real, not fake': Only a ___ emerald glows under starlight.",
     ["genuine", "ordinary", "frequent", "distant"], "genuine", ["frequent", "distant"],
     "'Genuine' means truly what it is said to be; authentic.", True),
    ("DG-G-015", "grammar:second_conditional", "grammar", "B1", 7, "grammar_fix_order", None,
     "Build the imaginary conditional sentence (leave out the wrong verb):",
     ["If I", "had", "wings,", "I would", "fly", "above", "the clouds.", "have"],
     "If I had wings, I would fly above the clouds.", None,
     "Second conditional uses 'If + past simple' with 'would + base verb'.", True),

    # --- B2 (Q16-Q20) ---
    ("DG-V-016", "vocab:meticulous", "vocab", "B2", 8, "mcq_audio_context", "meticulous",
     "Listen and complete: Her ___ notes recorded every single symbol on the gate.",
     ["meticulous", "reckless", "spontaneous", "ambiguous"], "meticulous", ["spontaneous", "ambiguous"],
     "'Meticulous' means showing extreme care and precision about details.", True),
    ("DG-V-017", "vocab:consequence", "vocab", "B2", 8, "tile_cloze_spell", "consequence",
     "Tap tiles to spell the missing word (result of an action): Breaking the seal had an unexpected ___.",
     ["con", "se", "quence", "quance", "si"], "consequence", None,
     "'Consequence' (con-se-quence) means a result or effect of an action.", True),
    ("DG-G-018", "grammar:relative_whose", "grammar", "B2", 9, "grammar_fix_order", None,
     "Build the relative clause showing possession:",
     ["We met", "the", "architect", "whose", "tower", "survived", "the storm.", "who's"],
     "We met the architect whose tower survived the storm.", None,
     "Use 'whose' (not 'who's' = who is) to show possession in a relative clause.", True),
    ("DG-V-019", "vocab:resilient", "vocab", "B2", 9, "mcq_audio_context", "resilient",
     "Listen and choose the word meaning 'recovering quickly from setbacks': A ___ team learns from every defeat.",
     ["resilient", "indifferent", "redundant", "superficial"], "resilient", ["redundant", "superficial"],
     "'Resilient' means able to bounce back quickly after difficulties.", True),
    ("DG-V-020", "vocab:phenomenon", "vocab", "B2", 10, "tile_cloze_spell", "phenomenon",
     "Tap tiles to spell the missing word (a remarkable natural event): The glowing aurora is a rare sky ___.",
     ["phe", "no", "me", "non", "fe", "num"], "phenomenon", None,
     "'Phenomenon' (phe-no-me-non) is a remarkable fact or event observed in nature.", True),
]


def main():
    questions = []
    for idx, row in enumerate(ITEMS, 1):
        qid, lkey, dom, cefr, tier, mech, tw, prompt, cot, ans, helim, expl, boss = row
        audio = f"assets/audio/diag/d-{idx:03d}-{slug(tw or lkey.split(':')[-1])}.mp3"
        q = {
            "id": qid,
            "leitner_key": lkey,
            "domain": dom,
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": mech,
            "audio_en_gb": audio,
            "prompt": prompt,
            "answer": ans,
            "explanation_brief": expl,
            "boss_eligible": boss,
        }
        if tw:
            q["target_word"] = tw
        if mech == "mcq_audio_context":
            q["choices"] = cot
            if helim:
                q["hint_eliminates"] = helim
        else:
            q["tiles"] = cot
        questions.append(q)

    pack = {
        "pack_id": "v1-diagnostic",
        "pack_version": "1.0.0",
        "track": "diagnostic",
        "title": "Academy Sorting Gate — CEFR Diagnostic (20 Questions)",
        "cefr_range": ["A1", "A2", "B1", "B2"],
        "accent": "en-GB",
        "approval": {
            "status": "draft",
            "approved_by": "Pending Justin 20% Sample Review",
            "approved_at": "2026-12-21T01:00:00+08:00",
            "review_method": "wordlist_scan_plus_20pct_sample",
        },
        "questions": questions,
    }
    out = os.path.join(ROOT, "packs", "v1-diagnostic.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pack, f, indent=2, ensure_ascii=False)
    print(f"Wrote {out} ({len(questions)} questions)")


if __name__ == "__main__":
    main()
