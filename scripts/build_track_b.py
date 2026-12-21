#!/usr/bin/env python3
"""Build packs/v1-track-b.json — 120-question Advanced General English Pack (B1-C1, Tiers 1-10)."""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:24]


# 48 MCQ Audio Context (vocab) — 16 B1, 22 B2, 10 C1
# (word, cefr, tier, prompt, [4 choices], [2 hint_elim], explanation, boss)
MCQ_VOCAB = [
    # Tier 1-3 (B1)
    ("accurate", "B1", 1, "Listen and complete: An ___ measurement is vital when aligning the telescope.", ["accurate", "adequate", "delicate", "moderate"], ["delicate", "moderate"], "'Accurate' means exact and free from mistakes.", False),
    ("ambition", "B1", 1, "Listen and complete: His greatest ___ is to chart the outer sky realms.", ["ambition", "caution", "fiction", "mission"], ["fiction", "caution"], "'Ambition' is a strong determination to achieve something challenging.", False),
    ("approach", "B1", 1, "Listen and complete: Stay alert as we ___ the crumbling obsidian gate.", ["approach", "reproach", "dispatch", "outreach"], ["reproach", "outreach"], "'Approach' means to move nearer to someone or something.", False),
    ("collapse", "B1", 1, "Listen and complete: The ancient archway began to ___ during the tremor.", ["collapse", "conclude", "continue", "convince"], ["conclude", "convince"], "'Collapse' means to fall down or give way suddenly.", False),
    ("convince", "B1", 1, "Listen and complete: She managed to ___ the council to unlock the archive.", ["convince", "conceive", "conserve", "confront"], ["conceive", "conserve"], "'Convince' means to persuade someone to believe or do something.", False),
    ("delicate", "B1", 2, "Listen and complete: Handle the ___ crystal lens with padded gloves.", ["delicate", "dominant", "dramatic", "domestic"], ["dominant", "domestic"], "'Delicate' means easily broken or requiring careful handling.", False),
    ("distinct", "B1", 2, "Listen and complete: Each academy house carries a ___ emblem and motto.", ["distinct", "abstract", "extinct", "instinct"], ["abstract", "extinct"], "'Distinct' means clearly different and easy to tell apart.", False),
    ("enormous", "B1", 2, "Listen and complete: An ___ shadow stretched across the sunlit courtyard.", ["enormous", "humorous", "generous", "numerous"], ["humorous", "generous"], "'Enormous' means extremely large in size or scale.", False),
    ("evidence", "B1", 2, "Listen and complete: Fresh scorch marks were clear ___ of a passing wyvern.", ["evidence", "audience", "patience", "distance"], ["audience", "distance"], "'Evidence' is information or signs that prove something is true.", False),
    ("flexible", "B1", 2, "Listen and complete: A ___ strategy lets a team adapt when a boss changes phase.", ["flexible", "horrible", "terrible", "sensible"], ["horrible", "terrible"], "'Flexible' means able to bend or change easily to suit new conditions.", False),
    ("generate", "B1", 3, "Listen and complete: The spinning turbines ___ clean energy for the citadel.", ["generate", "decorate", "hesitate", "tolerate"], ["decorate", "tolerate"], "'Generate' means to produce or create power, heat, or ideas.", False),
    ("identify", "B1", 3, "Listen and complete: Can you ___ the constellation gleaming above the spire?", ["identify", "simplify", "terrify", "justify"], ["simplify", "terrify"], "'Identify' means to recognise and name someone or something accurately.", False),
    ("maintain", "B1", 3, "Listen and complete: Blacksmiths regularly ___ the bronze hinges on the drawbridge.", ["maintain", "complain", "entertain", "restrain"], ["complain", "entertain"], "'Maintain' means to keep something in good working condition.", False),
    ("opponent", "B1", 3, "Listen and complete: Study your ___ carefully before spending your last mana.", ["opponent", "resident", "merchant", "sergeant"], ["resident", "merchant"], "An 'opponent' is the person or creature you compete or fight against.", False),
    ("preserve", "B1", 3, "Listen and complete: Cool stone vaults ___ rare manuscripts for centuries.", ["preserve", "deserve", "observe", "reverse"], ["deserve", "reverse"], "'Preserve' means to protect something so it stays intact over time.", False),
    ("strategy", "B1", 3, "Listen and complete: Winning on Heroic Mode demands patience and clever ___.", ["strategy", "sympathy", "scenery", "summary"], ["sympathy", "scenery"], "A 'strategy' is a careful plan designed to achieve a major goal.", False),

    # Tier 4-7 (B2)
    ("abundant", "B2", 4, "Listen and complete: Star-iron is ___ in the volcanic cliffs of Act IV.", ["abundant", "arrogant", "ignorant", "reluctant"], ["arrogant", "ignorant"], "'Abundant' means existing in large, plentiful quantities.", False),
    ("advocate", "B2", 4, "Listen and complete: Commander Aldric will ___ for stronger defences around the gate.", ["advocate", "allocate", "aggravate", "abdicate"], ["allocate", "abdicate"], "To 'advocate' means to publicly support or recommend a course of action.", False),
    ("ambiguous", "B2", 4, "Listen and complete: The riddle's wording was ___, so two meanings seemed possible.", ["ambiguous", "ambitious", "anonymous", "unanimous"], ["anonymous", "unanimous"], "'Ambiguous' means unclear or open to more than one interpretation.", False),
    ("authentic", "B2", 4, "Listen and complete: Only an ___ seal fragment resonates with the Great Lexicon.", ["authentic", "automatic", "athletic", "magnetic"], ["athletic", "magnetic"], "'Authentic' means real, original, and not copied or fake.", False),
    ("coherent", "B2", 4, "Listen and complete: She presented a clear, ___ argument to the head archivist.", ["coherent", "obedient", "lenient", "eminent"], ["obedient", "lenient"], "'Coherent' means logical, clear, and well-connected.", False),
    ("compelling", "B2", 5, "Listen and complete: The chronicle offered ___ proof that the tower once floated.", ["compelling", "appealing", "appalling", "unwilling"], ["appalling", "unwilling"], "'Compelling' means so strong and convincing that it holds your attention.", False),
    ("crucial", "B2", 5, "Listen and complete: Blocking the boss's heavy charge is ___ to surviving.", ["crucial", "trivial", "partial", "initial"], ["trivial", "partial"], "'Crucial' means extremely important and decisive.", False),
    ("diligent", "B2", 5, "Listen and complete: Her ___ study of grammar turned weakness turns into critical hits.", ["diligent", "negligent", "arrogant", "indignant"], ["arrogant", "indignant"], "'Diligent' means showing careful, steady hard work.", False),
    ("eloquent", "B2", 5, "Listen and complete: Archivist Lyra gave an ___ speech before the trials began.", ["eloquent", "frequent", "adjacent", "apparent"], ["adjacent", "apparent"], "'Eloquent' means fluent, persuasive, and expressive in speech or writing.", False),
    ("fluctuate", "B2", 5, "Listen and complete: Wind speeds ___ wildly around the upper observatory.", ["fluctuate", "cultivate", "calculate", "circulate"], ["cultivate", "calculate"], "'Fluctuate' means to rise and fall irregularly over time.", False),
    ("formidable", "B2", 6, "Listen and complete: The Chronos Titan proved to be a ___ final adversary.", ["formidable", "predictable", "disposable", "affordable"], ["disposable", "affordable"], "'Formidable' means inspiring fear or respect through impressive power.", True),
    ("imminent", "B2", 6, "Listen and complete: Dark crimson sparks warned that a lightning strike was ___.", ["imminent", "eminent", "permanent", "prominent"], ["permanent", "prominent"], "'Imminent' means about to happen very soon.", True),
    ("intricate", "B2", 6, "Listen and complete: Every clockwork wing held an ___ network of brass gears.", ["intricate", "obsolete", "adequate", "moderate"], ["obsolete", "moderate"], "'Intricate' means very detailed and complex.", False),
    ("lucrative", "B2", 6, "Listen and complete: Heroic contracts are tough, yet far more ___ in Star Shards.", ["lucrative", "tentative", "narrative", "primitive"], ["narrative", "primitive"], "'Lucrative' means producing a large profit or generous reward.", False),
    ("mitigate", "B2", 6, "Listen and complete: Equipping an Aether Shield helps ___ the risk of heavy hits.", ["mitigate", "instigate", "navigate", "litigate"], ["instigate", "litigate"], "'Mitigate' means to make something harmful less severe or painful.", True),
    ("plausible", "B2", 7, "Listen and complete: His theory about the missing fifth seal sounded completely ___.", ["plausible", "audible", "edible", "tangible"], ["audible", "edible"], "'Plausible' means seeming reasonable or likely to be true.", False),
    ("pragmatic", "B2", 7, "Listen and complete: Master Torin took a ___ view and reinforced the iron gates first.", ["pragmatic", "dramatic", "dogmatic", "erratic"], ["dramatic", "erratic"], "'Pragmatic' means dealing with problems practically and realistically.", True),
    ("profound", "B2", 7, "Listen and complete: Discovering the hidden mural had a ___ impact on the academy.", ["profound", "compound", "renowned", "unbound"], ["compound", "unbound"], "'Profound' means very deep, intense, or far-reaching.", False),
    ("scrutinise", "B2", 7, "Listen and complete: Detectives always ___ every word of a contract for traps.", ["scrutinise", "subsidise", "improvise", "memorise"], ["subsidise", "improvise"], "'Scrutinise' (British spelling '-ise') means to examine something closely and critically.", True),
    ("subtle", "B2", 7, "Listen and complete: A ___ blue shimmer revealed the concealed trapdoor.", ["subtle", "brittle", "hostile", "fertile"], ["brittle", "fertile"], "'Subtle' (silent 'b') means delicate, understated, and not immediately obvious.", True),
    ("tenacious", "B2", 7, "Listen and complete: Even after two defeats, the ___ cadet returned and won.", ["tenacious", "malicious", "delicious", "suspicious"], ["delicious", "suspicious"], "'Tenacious' means determined and refusing to give up easily.", True),
    ("vulnerable", "B2", 7, "Listen and complete: Once its ward shatters, the gargoyle becomes ___ to crits.", ["vulnerable", "venerable", "comparable", "favourable"], ["venerable", "favourable"], "'Vulnerable' means exposed to the possibility of attack or harm.", True),

    # Tier 8-10 (C1)
    ("alleviate", "C1", 8, "Listen and complete: A swift potion helped ___ the burn from the drake's breath.", ["alleviate", "abbreviate", "alienate", "aggravate"], ["abbreviate", "alienate"], "'Alleviate' means to make pain, suffering, or a problem less severe.", True),
    ("catalyst", "C1", 8, "Listen and complete: The shattered seal became the ___ for an academy-wide quest.", ["catalyst", "analyst", "labyrinth", "monolith"], ["analyst", "monolith"], "A 'catalyst' is an event or substance that triggers rapid change.", True),
    ("corroborate", "C1", 8, "Listen and complete: Two separate star maps ___ the oracle's ancient prophecy.", ["corroborate", "collaborate", "commemorate", "deteriorate"], ["commemorate", "deteriorate"], "'Corroborate' means to confirm or give support to a claim or finding.", True),
    ("ephemeral", "C1", 8, "Listen and complete: The rainbow mist over the canyon was ___, fading within minutes.", ["ephemeral", "perpetual", "essential", "celestial"], ["essential", "celestial"], "'Ephemeral' means lasting for only a very short time.", True),
    ("exacerbate", "C1", 9, "Listen and complete: Panicking during a boss turn will only ___ a small mistake.", ["exacerbate", "exaggerate", "excavate", "evaporate"], ["excavate", "evaporate"], "'Exacerbate' means to make an existing problem or bad situation worse.", True),
    ("fastidious", "C1", 9, "Listen and complete: The ___ librarian noticed a single missing comma in the scroll.", ["fastidious", "oblivious", "hilarious", "precarious"], ["hilarious", "precarious"], "'Fastidious' means very attentive to accuracy and fine detail.", True),
    ("indispensable", "C1", 9, "Listen and complete: Clear British pronunciation is ___ for every lexicon warden.", ["indispensable", "incomprehensible", "irreversible", "indistinguishable"], ["irreversible", "indistinguishable"], "'Indispensable' means absolutely necessary; impossible to do without.", True),
    ("magnanimous", "C1", 9, "Listen and complete: In a ___ gesture, the champion shared his spare elixir with his rival.", ["magnanimous", "unanimous", "anonymous", "monotonous"], ["anonymous", "monotonous"], "'Magnanimous' means generous and noble, especially towards a rival.", True),
    ("ubiquitous", "C1", 10, "Listen and complete: Glowing rune lanterns are ___ across every floating bridge.", ["ubiquitous", "ambiguous", "superfluous", "conspicuous"], ["ambiguous", "superfluous"], "'Ubiquitous' means present or found everywhere at once.", True),
    ("vindicate", "C1", 10, "Listen and complete: Finding the lost vault will ___ the explorer's bold claim.", ["vindicate", "abdicate", "eradicate", "syndicate"], ["abdicate", "syndicate"], "'Vindicate' means to prove that someone or their claim was right all along.", True),
]

# 32 Tile Cloze Spell (vocab) — 10 B1, 16 B2, 6 C1
TILE_VOCAB = [
    # B1 (10)
    ("analyse", "B1", 1, "Tap tiles to spell the missing word (British spelling — examine closely): Scouts ___ enemy patterns before attacking.", ["a", "na", "lyse", "lize", "ne"], "British English spells 'analyse' with '-yse' (a-na-lyse).", False),
    ("caution", "B1", 1, "Tap tiles to spell the missing word (care to avoid danger): Proceed with ___ across the icy ridge.", ["cau", "tion", "co", "shun"], "'Caution' (cau-tion) means careful thought to avoid danger.", False),
    ("century", "B1", 1, "Tap tiles to spell the missing word (100 years): The marble arch has stood for more than a ___.", ["cen", "tu", "ry", "sen", "ri"], "'Century' (cen-tu-ry) is a period of one hundred years.", False),
    ("venture", "B1", 2, "Tap tiles to spell the missing word (daring journey or risk): Only brave cadets ___ into the fog canyon.", ["ven", "ture", "van", "cher"], "'Venture' (ven-ture) means a daring journey or undertaking.", False),
    ("defence", "B1", 2, "Tap tiles to spell the missing word (British spelling — protection): Strong walls formed the academy's outer ___.", ["de", "fence", "fense", "di"], "British English spells 'defence' with a 'c' (de-fence).", False),
    ("triumph", "B1", 2, "Tap tiles to spell the missing word (a great victory): Lifting the restored seal felt like a true ___.", ["tri", "umph", "try", "umf"], "'Triumph' ends in '-ph' making an 'f' sound (tri-umph).", False),
    ("horizon", "B1", 2, "Tap tiles to spell the missing word (line where sky meets land): Airships appeared on the sunlit ___.", ["ho", "ri", "zon", "ry", "son"], "'Horizon' (ho-ri-zon) is the distant line where earth and sky seem to meet.", False),
    ("journal", "B1", 3, "Tap tiles to spell the missing word (daily record or diary): Commander Aldric wrote every battle log in his ___.", ["jour", "nal", "jer", "nel"], "'Journal' starts with 'jour-' (jour-nal).", False),
    ("leisure", "B1", 3, "Tap tiles to spell the missing word (free time for rest): Even heroes need quiet ___ between quests.", ["lei", "sure", "lie", "zure"], "'Leisure' is an exception to 'i before e' (l-e-i-s-u-r-e).", False),
    ("purpose", "B1", 3, "Tap tiles to spell the missing word (reason or aim): Every seal fragment serves a vital ___.", ["pur", "pose", "per", "poze"], "'Purpose' (pur-pose) means the reason for which something exists.", False),

    # B2 (16)
    ("acquire", "B2", 4, "Tap tiles to spell the missing word (gain or obtain): Cadets ___ new magic skills by earning XP.", ["ac", "quire", "ak", "kwire"], "'Acquire' has 'cq' in the middle (ac-quire).", False),
    ("amateur", "B2", 4, "Tap tiles to spell the missing word (non-professional beginner): Though an ___ archer, he hit the target twice.", ["a", "ma", "teur", "tur", "me"], "'Amateur' ends in French-derived '-teur' (a-ma-teur).", False),
    ("bizarre", "B2", 4, "Tap tiles to spell the missing word (very strange or unusual): Floating upside-down stairs looked truly ___.", ["bi", "zarre", "za", "zare"], "'Bizarre' has one 'z' and double 'r' (bi-zarre).", False),
    ("colleague", "B2", 4, "Tap tiles to spell the missing word (fellow worker): Torin thanked his ___ for testing the new shield.", ["col", "league", "leeg", "kal"], "'Colleague' has double 'l' and ends in '-league'.", False),
    ("committee", "B2", 5, "Tap tiles to spell the missing word (official decision group): The academy ___ approved the expedition.", ["com", "mit", "tee", "mi", "te"], "'Committee' has double 'm', double 't', and double 'e'!", True),
    ("conscious", "B2", 5, "Tap tiles to spell the missing word (awake and aware): Stay ___ of the boss's heavy charge icon.", ["con", "scious", "shus", "scous"], "'Conscious' uses '-scious' (con-scious).", False),
    ("definite", "B2", 5, "Tap tiles to spell the missing word (clear and certain): We need a ___ answer before opening the vault.", ["de", "fi", "nite", "nate", "fe"], "'Definite' has 'i' not 'a' in the last syllable (de-fi-nite).", False),
    ("dilemma", "B2", 5, "Tap tiles to spell the missing word (difficult choice between two options): Heal now or attack — what a tough ___!", ["di", "lem", "ma", "la", "na"], "'Dilemma' has double 'm' (di-lem-ma).", False),
    ("discipline", "B2", 6, "Tap tiles to spell the missing word (self-control and training): Daily practice builds quiet ___.", ["dis", "ci", "pline", "si", "plin"], "'Discipline' has 'sc' after 'di-' (dis-ci-pline).", False),
    ("embarrass", "B2", 6, "Tap tiles to spell the missing word (make someone feel awkward): Do not let a missed word ___ you — learn it!", ["em", "bar", "rass", "ras", "ber"], "'Embarrass' has double 'r' and double 's' (em-bar-rass).", False),
    ("exaggerate", "B2", 6, "Tap tiles to spell the missing word (make something sound bigger than it is): Scouts must never ___ enemy numbers.", ["ex", "ag", "ge", "rate", "a", "je"], "'Exaggerate' has double 'g' (ex-ag-ge-rate).", True),
    ("guarantee", "B2", 6, "Tap tiles to spell the missing word (firm promise of success): Preparation is the best ___ of victory.", ["gua", "ran", "tee", "ga", "ren"], "'Guarantee' starts with 'gua-' (gua-ran-tee).", False),
    ("hierarchy", "B2", 7, "Tap tiles to spell the missing word (ranked order of levels): The academy has a clear ___ from Bronze to Mythic.", ["hi", "er", "ar", "chy", "ar", "ky"], "'Hierarchy' is spelled h-i-e-r-a-r-c-h-y.", True),
    ("manoeuvre", "B2", 7, "Tap tiles to spell the missing word (British spelling — skilful tactical move): Her clever ___ dodged the lightning blast.", ["ma", "noeu", "vre", "nu", "ver"], "British English spells 'manoeuvre' with '-oeu-vre'.", True),
    ("privilege", "B2", 7, "Tap tiles to spell the missing word (special honour or right): Guarding the Great Lexicon is a rare ___.", ["pri", "vi", "lege", "ve", "ledge"], "'Privilege' has no 'd' at the end (pri-vi-lege).", False),
    ("rhythm", "B2", 7, "Tap tiles to spell the missing word (steady repeated beat): Listen to the natural ___ of British English.", ["rhy", "thm", "ri", "thum"], "'Rhythm' has no standard vowels—just 'y' (r-h-y-t-h-m).", True),

    # C1 (6)
    ("bureaucracy", "C1", 8, "Tap tiles to spell the missing word (complex official paperwork): Endless ___ delayed the expedition permits.", ["bu", "reau", "cra", "cy", "ro", "sy"], "'Bureaucracy' keeps the French 'eau' (bu-reau-cra-cy).", True),
    ("conscientious", "C1", 8, "Tap tiles to spell the missing word (thorough and careful): A ___ student checks every spelling twice.", ["con", "sci", "en", "tious", "shus", "si"], "'Conscientious' combines 'con-sci-en-tious'.", True),
    ("equilibrium", "C1", 9, "Tap tiles to spell the missing word (state of balanced forces): Reforging the seals restored ___ to the sky.", ["e", "qui", "lib", "ri", "um", "kwi", "lab"], "'Equilibrium' (e-qui-lib-ri-um) means stable balance.", True),
    ("idiosyncrasy", "C1", 9, "Tap tiles to spell the missing word (quirky personal habit): English spelling has many a charming ___.", ["i", "di", "o", "syn", "cra", "sy", "sin", "cy"], "'Idiosyncrasy' ends in '-sy' (not '-cy').", True),
    ("perseverance", "C1", 10, "Tap tiles to spell the missing word (steady effort despite hardship): Mastering C1 English rewards calm ___.", ["per", "se", "ve", "rance", "rence", "sa"], "'Perseverance' ends in '-ance' (per-se-ve-rance).", True),
    ("surveillance", "C1", 10, "Tap tiles to spell the missing word (close continuous watch): Clockwork kestrels kept ___ over the valley.", ["sur", "veil", "lance", "viel", "lence"], "'Surveillance' has 'ei' and double 'l' (sur-veil-lance).", True),
]

# 40 Grammar Fix / Order (grammar) — 14 B1, 18 B2, 8 C1
GRAMMAR_ITEMS = [
    # B1 (14)
    ("present_perfect_continuous", "B1", 1, "Build the sentence for an action started in the past and still continuing:", ["Joshua", "has been", "practising", "archery", "all morning.", "practised"], "Joshua has been practising archery all morning.", "Use 'has/have been + verb-ing' for ongoing actions with duration ('all morning').", False),
    ("gerund_avoid", "B1", 1, "Pick the right verb form after 'avoid':", ["Smart", "scouts", "avoid", "rushing", "into traps.", "to rush"], "Smart scouts avoid rushing into traps.", "Always use a gerund ('-ing') after 'avoid'.", False),
    ("infinitive_manage", "B1", 1, "Pick the right verb form after 'manage':", ["We", "managed", "to unlock", "the bronze", "gate.", "unlocking"], "We managed to unlock the bronze gate.", "Use 'to + base verb' after 'manage'.", False),
    ("modal_might_possibility", "B1", 1, "Express future possibility cleanly:", ["A rare", "wyvern", "might", "appear", "tonight.", "might to"], "A rare wyvern might appear tonight.", "Modal 'might' is followed directly by the base verb without 'to'.", False),
    ("passive_future_will", "B1", 2, "Build the future passive sentence:", ["The", "shattered", "seal", "will be", "restored", "soon.", "will restored"], "The shattered seal will be restored soon.", "Future passive uses 'will be + past participle' ('will be restored').", False),
    ("reported_question_order", "B1", 2, "Fix the word order in this indirect question:", ["She asked", "where", "the vault", "was", "hidden.", "was the vault"], "She asked where the vault was hidden.", "Indirect questions use statement word order ('where the vault was'), not question order.", False),
    ("so_such_distinction", "B1", 2, "Choose 'such' before a noun phrase and build the sentence:", ["It was", "such", "a steep", "climb", "to the peak.", "so"], "It was such a steep climb to the peak.", "Use 'such + a/an + adjective + noun'; use 'so + adjective' alone.", False),
    ("unless_positive_verb", "B1", 2, "Build the sentence using 'unless' (= if not):", ["You will", "miss the", "ferry", "unless", "you hurry.", "unless you don't"], "You will miss the ferry unless you hurry.", "'Unless' already means 'if not', so follow it with a positive verb ('you hurry').", False),
    ("make_vs_let_bare", "B1", 3, "Use bare infinitive (no 'to') after 'let':", ["The mentor", "let", "us", "inspect", "the map.", "to inspect"], "The mentor let us inspect the map.", "Use 'let + object + base verb' without 'to'.", False),
    ("prefer_to_gerund", "B1", 3, "Build the preference sentence using 'prefer ... to ...':", ["I prefer", "reading", "chronicles", "to", "watching storms.", "than"], "I prefer reading chronicles to watching storms.", "Say 'prefer A to B' (never 'prefer A than B').", False),
    ("look_forward_to_ing", "B1", 3, "Choose the gerund after 'look forward to':", ["We look", "forward", "to", "exploring", "Act Four.", "explore"], "We look forward to exploring Act Four.", "In 'look forward to', 'to' is a preposition, so follow it with '-ing' ('exploring').", False),
    ("relative_nondefining_which", "B1", 3, "Use 'which' (never 'that') after a comma in a non-defining clause:", ["The tower,", "which", "glows blue,", "stands tall.", "that"], "The tower, which glows blue, stands tall.", "Non-defining relative clauses (between commas) must use 'which' or 'who', never 'that'.", False),
    ("be_used_to_ing", "B1", 3, "Express being accustomed to something ('be used to + -ing'):", ["Rangers", "are used", "to", "climbing", "steep cliffs.", "climb"], "Rangers are used to climbing steep cliffs.", "'Be used to' (= accustomed to) takes a noun or '-ing' verb ('climbing').", False),
    ("had_better_advice", "B1", 3, "Give strong urgent advice using 'had better':", ["You", "had better", "raise", "your shield", "now.", "to raise"], "You had better raise your shield now.", "Follow 'had better' directly with the base verb without 'to'.", False),

    # B2 (18)
    ("wish_past_regret", "B2", 4, "Express a regret about the past using 'wish + past perfect':", ["I wish", "I", "had packed", "a spare", "elixir.", "packed"], "I wish I had packed a spare elixir.", "Use 'wish + had + past participle' to express regret about a past mistake.", False),
    ("mixed_conditional", "B2", 4, "Connect an unreal past action to a present result (Mixed Conditional):", ["If we", "had trained", "harder,", "we would", "be ready", "now.", "would have been"], "If we had trained harder, we would be ready now.", "Mixed conditionals pair past perfect ('had trained') with present 'would + base verb' ('now').", True),
    ("should_have_past", "B2", 4, "Express past criticism/advice using 'should have':", ["They", "should have", "checked", "the bridge", "first.", "should check"], "They should have checked the bridge first.", "Use 'should have + past participle' for something wise that was not done in the past.", False),
    ("cant_have_deduction", "B2", 4, "Express past impossibility using 'can't have':", ["He", "can't have", "forged", "that sword", "alone.", "mustn't have"], "He can't have forged that sword alone.", "Use 'can't have + past participle' (not 'mustn't have') to say something was impossible.", True),
    ("passive_present_perfect", "B2", 5, "Build the present perfect passive sentence:", ["Three", "seals", "have been", "recovered", "already.", "have recovered"], "Three seals have been recovered already.", "Present perfect passive uses 'has/have been + past participle'.", False),
    ("causative_have_done", "B2", 5, "Use the causative structure ('have something done'):", ["She", "had", "her blade", "sharpened", "by Torin.", "sharpen"], "She had her blade sharpened by Torin.", "Use 'have + object + past participle' when someone else performs a service for you.", True),
    ("participle_clause_active", "B2", 5, "Start with a present participle clause (same subject):", ["Hearing", "the roar,", "the cadets", "drew their", "weapons.", "Heard"], "Hearing the roar, the cadets drew their weapons.", "Use an active '-ing' participle ('Hearing') when the main subject performs that action.", False),
    ("participle_clause_passive", "B2", 5, "Start with a past participle clause (passive meaning):", ["Built", "of starstone,", "the vault", "resists", "every quake.", "Building"], "Built of starstone, the vault resists every quake.", "Use a past participle ('Built') when the subject receives the action.", True),
    ("it_is_time_past", "B2", 6, "Use the unreal past after 'It is high time':", ["It is", "high time", "we", "crossed", "the canyon.", "cross"], "It is high time we crossed the canyon.", "After 'It is (high) time + subject', use the past simple verb ('crossed').", True),
    ("would_rather_subject", "B2", 6, "Use past simple after 'would rather + different subject':", ["I would", "rather", "you", "kept", "the map safe.", "keep"], "I would rather you kept the map safe.", "When 'would rather' is followed by another person, use past simple ('kept').", True),
    ("provided_that_condition", "B2", 6, "Build a conditional sentence with 'provided that':", ["We will", "win,", "provided that", "we stay", "focused.", "will stay"], "We will win, provided that we stay focused.", "Like 'if', 'provided that' takes present simple ('stay') for future conditions.", False),
    ("in_case_precaution", "B2", 6, "Express a precaution using 'in case':", ["Carry", "a lantern", "in case", "the mist", "thickens.", "will thicken"], "Carry a lantern in case the mist thickens.", "Use 'in case + present simple' to explain a precaution taken beforehand.", False),
    ("subject_verb_as_well_as", "B2", 6, "Match the verb to the first subject before 'as well as':", ["The captain,", "as well as", "two scouts,", "is", "on watch.", "are"], "The captain, as well as two scouts, is on watch.", "With 'A, as well as B', the verb agrees with A ('The captain ... is').", True),
    ("few_vs_a_few", "B2", 7, "Use 'a few' (positive meaning = some) and build the sentence:", ["Luckily,", "we still", "have", "a few", "elixirs left.", "few"], "Luckily, we still have a few elixirs left.", "'A few' is positive (enough/some), whereas bare 'few' implies almost none.", False),
    ("fewer_vs_less", "B2", 7, "Use 'fewer' with countable plural nouns:", ["There were", "fewer", "mistakes", "in your", "second run.", "less"], "There were fewer mistakes in your second run.", "Use 'fewer' with countable plural nouns ('mistakes') and 'less' with uncountable nouns.", False),
    ("whom_after_preposition", "B2", 7, "Use 'whom' formally right after a preposition:", ["The mentor", "to", "whom", "we spoke", "smiled warmly.", "who"], "The mentor to whom we spoke smiled warmly.", "Directly after a preposition ('to', 'with', 'for'), formal English uses 'whom'.", True),
    ("reported_insist_on", "B2", 7, "Build the reporting verb pattern 'insist on + -ing':", ["She", "insisted", "on", "checking", "every lock.", "to check"], "She insisted on checking every lock.", "'Insist on' is followed by a gerund ('checking'), never 'to + verb'.", False),
    ("gerund_regret_past", "B2", 7, "Use 'regret + -ing' for a past mistake:", ["He", "regretted", "ignoring", "the warning", "bell.", "to ignore"], "He regretted ignoring the warning bell.", "Use 'regret + -ing' for something you did in the past and now feel sorry about.", False),

    # C1 (8)
    ("inversion_never_have", "C1", 8, "Use negative inversion after 'Never' at the start of a sentence:", ["Never", "have I", "seen", "such bright", "starlight.", "I have"], "Never have I seen such bright starlight.", "Starting with a negative adverb ('Never') triggers auxiliary-subject inversion ('have I').", True),
    ("inversion_not_only", "C1", 8, "Use inversion after 'Not only' at the start:", ["Not only", "did she", "decode it,", "but she", "saved us.", "she did"], "Not only did she decode it, but she saved us.", "Place auxiliary 'did' before the subject after sentence-initial 'Not only'.", True),
    ("inversion_no_sooner", "C1", 8, "Pair 'No sooner' with 'than' and inverted past perfect:", ["No sooner", "had we", "landed", "than", "the gate opened.", "when"], "No sooner had we landed than the gate opened.", "Always pair 'No sooner + had + subject' with 'than' (not 'when').", True),
    ("inversion_hardly_when", "C1", 9, "Pair 'Hardly' with 'when' and inverted past perfect:", ["Hardly", "had the", "bell rung", "when", "the dragon rose.", "than"], "Hardly had the bell rung when the dragon rose.", "Pair sentence-initial 'Hardly + had + subject' with 'when' (not 'than').", True),
    ("inversion_had_i_known", "C1", 9, "Omit 'if' in a formal inverted Third Conditional:", ["Had I", "known", "the trap,", "I would", "have waited.", "If had I"], "Had I known the trap, I would have waited.", "Formal Third Conditional can drop 'if' and invert to 'Had + subject + past participle'.", True),
    ("subjunctive_recommend", "C1", 9, "Use the formal subjunctive (base verb) after 'recommend that':", ["Aldric", "recommended", "that he", "study", "the archive.", "studies"], "Aldric recommended that he study the archive.", "Formal subjunctive uses the bare base verb ('that he study') after verbs like 'recommend'.", True),
    ("cleft_what_matters", "C1", 10, "Build a What-cleft sentence for strong emphasis:", ["What", "matters", "most", "is", "steady practice.", "are"], "What matters most is steady practice.", "A 'What...' cleft clause acts as a singular subject and takes 'is'.", True),
    ("little_did_they_know", "C1", 10, "Use literary inversion with 'Little' at the start:", ["Little", "did they", "realise", "how close", "victory was.", "they did"], "Little did they realise how close victory was.", "Sentence-initial 'Little' (= not at all) requires inversion: 'Little did they realise'.", True),
]


def main():
    assert len(MCQ_VOCAB) == 48, len(MCQ_VOCAB)
    assert len(TILE_VOCAB) == 32, len(TILE_VOCAB)
    assert len(GRAMMAR_ITEMS) == 40, len(GRAMMAR_ITEMS)

    questions = []
    idx = 0

    for w, cefr, tier, prompt, choices, helim, expl, boss in MCQ_VOCAB:
        idx += 1
        questions.append({
            "id": f"TB-V-{idx:03d}",
            "leitner_key": f"vocab:{w}",
            "domain": "vocab",
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": "mcq_audio_context",
            "target_word": w,
            "audio_en_gb": f"assets/audio/track-b/tb-{idx:03d}-{slug(w)}.mp3",
            "prompt": prompt,
            "choices": choices,
            "answer": w,
            "hint_eliminates": helim,
            "explanation_brief": expl,
            "boss_eligible": boss,
        })

    for w, cefr, tier, prompt, tiles, expl, boss in TILE_VOCAB:
        idx += 1
        questions.append({
            "id": f"TB-V-{idx:03d}",
            "leitner_key": f"vocab:{w}",
            "domain": "vocab",
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": "tile_cloze_spell",
            "target_word": w,
            "audio_en_gb": f"assets/audio/track-b/tb-{idx:03d}-{slug(w)}.mp3",
            "prompt": prompt,
            "tiles": tiles,
            "answer": w,
            "explanation_brief": expl,
            "boss_eligible": boss,
        })

    for rule, cefr, tier, prompt, tiles, ans, expl, boss in GRAMMAR_ITEMS:
        idx += 1
        questions.append({
            "id": f"TB-G-{idx:03d}",
            "leitner_key": f"grammar:{rule}",
            "domain": "grammar",
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": "grammar_fix_order",
            "audio_en_gb": f"assets/audio/track-b/tb-{idx:03d}-{slug(rule)}.mp3",
            "prompt": prompt,
            "tiles": tiles,
            "answer": ans,
            "explanation_brief": expl,
            "boss_eligible": boss,
        })

    questions.sort(key=lambda q: (q["level_tier"], q["id"]))

    pack = {
        "pack_id": "v1-track-b",
        "pack_version": "1.0.0",
        "track": "track_b",
        "title": "Academy Vanguard — Track B Advanced (120 Questions)",
        "cefr_range": ["B1", "B2", "C1"],
        "accent": "en-GB",
        "approval": {
            "status": "draft",
            "approved_by": "Pending Justin 20% Sample Review",
            "approved_at": "2026-12-21T01:00:00+08:00",
            "review_method": "wordlist_scan_plus_20pct_sample",
        },
        "questions": questions,
    }
    out = os.path.join(ROOT, "packs", "v1-track-b.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pack, f, indent=2, ensure_ascii=False)
    print(f"Wrote {out} ({len(questions)} questions)")


if __name__ == "__main__":
    main()
