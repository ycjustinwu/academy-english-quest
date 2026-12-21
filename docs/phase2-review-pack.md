# Phase 2 內容審批清單 — Wordlist Scan + 20% Sample Review

- **生成時間：** 2026-12-21 01:05 HKT (UTC+8)
- **題包狀態：** `draft`（等你掃描完字表＋抽查 20% 樣本後，講聲 `approve` 即鎖定為 `approved` 並同步至 Google Drive `02_packs/`）
- **自動化 QA 狀態：** 260 題全數通過 JSON Schema Draft 2020-12 驗證、0 跨包重複 `leitner_key`、0 美式拼字漏網、0 題幹洩漏答案、全部 260 個 `en-GB` MP3 已生成驗證。

## 總覽統計

| 題包 | 總題數 | CEFR 分佈 | 詞彙 / 文法 | 題型分佈（MCQ / 拼字 / 文法重組） | 20% 抽樣數 |
|------|--------|-----------|-------------|------------------------------------|------------|
| `v1-diagnostic.json` | **20** | A1:5, A2:5, B1:5, B2:5 | 14 / 6 | 8 / 6 / 6 | **4 題** |
| `v1-track-a.json` | **120** | A1:36, A2:60, B1:24 | 80 / 40 | 48 / 32 / 40 | **24 題** |
| `v1-track-b.json` | **120** | B1:40, B2:56, C1:24 | 80 / 40 | 48 / 32 / 40 | **24 題** |

---

## Part 1 — 完整字表與文法點快速掃描（Wordlist Scan）

### `v1-diagnostic.json` — Academy Sorting Gate — CEFR Diagnostic (20 Questions)

**詞彙表（Vocab）：**
- **A1 (3):** ancient, brave, lantern
- **A2 (4):** curious, eager, rescue, whisper
- **B1 (3):** genuine, hesitate, obstacle
- **B2 (4):** consequence, meticulous, phenomenon, resilient

**文法點（Grammar Rules）：**
- **A1 (2):** be_verb_plural, past_simple_irregular
- **A2 (1):** comparative_more
- **B1 (2):** passive_past_simple, second_conditional
- **B2 (1):** relative_whose

### `v1-track-a.json` — Academy Core — Track A Foundational (120 Questions)

**詞彙表（Vocab）：**
- **A1 (26):** bridge, bright, castle, clever, danger, forest, friend, garden, gentle, hidden, island, journey, listen, mirror, moment, narrow, planet, pocket, secret, shadow, shield, silver, summer, travel, window, wonder
- **A2 (38):** arrive, autumn, borrow, choose, colour, compass, courage, create, crystal, damage, decide, defend, escape, explore, famous, feather, fierce, gather, glacier, harbour, holiday, honest, invent, library, message, mystery, notice, patient, promise, protect, quarter, repair, search, shelter, smooth, sudden, treasure, weather
- **B1 (16):** achieve, attempt, balance, benefit, caption, confirm, discover, encourage, exhausted, familiar, favourite, journeyed, knowledge, ordinary, reliable, strength

**文法點（Grammar Rules）：**
- **A1 (10):** a_vs_an_vowel, present_simple_3rd, do_does_negative, plural_irregular_child, preposition_on_day, preposition_at_time, there_are_plural, can_base_verb, possessive_its, present_continuous_now
- **A2 (22):** past_simple_go, past_negative_didnt, past_question_did, past_continuous_when, much_vs_many_count, much_vs_many_uncount, superlative_est, superlative_good, going_to_plan, adverb_manner_ly, have_to_obligation, mustnt_prohibition, should_advice, present_perfect_ever, present_perfect_for, too_vs_enough, conjunction_because, first_conditional, gerund_enjoy, infinitive_want, pronoun_myself, preposition_good_at
- **B1 (8):** used_to_past, past_perfect_before, reported_speech_said, relative_which_thing, passive_present, despite_noun_phrase, neither_nor_verb, modal_must_deduction

### `v1-track-b.json` — Academy Vanguard — Track B Advanced (120 Questions)

**詞彙表（Vocab）：**
- **B1 (26):** accurate, ambition, analyse, approach, caution, century, collapse, convince, defence, delicate, distinct, enormous, evidence, flexible, generate, horizon, identify, journal, leisure, maintain, opponent, preserve, purpose, strategy, triumph, venture
- **B2 (38):** abundant, acquire, advocate, amateur, ambiguous, authentic, bizarre, coherent, colleague, committee, compelling, conscious, crucial, definite, dilemma, diligent, discipline, eloquent, embarrass, exaggerate, fluctuate, formidable, guarantee, hierarchy, imminent, intricate, lucrative, manoeuvre, mitigate, plausible, pragmatic, privilege, profound, rhythm, scrutinise, subtle, tenacious, vulnerable
- **C1 (16):** alleviate, bureaucracy, catalyst, conscientious, corroborate, ephemeral, equilibrium, exacerbate, fastidious, idiosyncrasy, indispensable, magnanimous, perseverance, surveillance, ubiquitous, vindicate

**文法點（Grammar Rules）：**
- **B1 (14):** present_perfect_continuous, gerund_avoid, infinitive_manage, modal_might_possibility, passive_future_will, reported_question_order, so_such_distinction, unless_positive_verb, make_vs_let_bare, prefer_to_gerund, look_forward_to_ing, relative_nondefining_which, be_used_to_ing, had_better_advice
- **B2 (18):** wish_past_regret, mixed_conditional, should_have_past, cant_have_deduction, passive_present_perfect, causative_have_done, participle_clause_active, participle_clause_passive, it_is_time_past, would_rather_subject, provided_that_condition, in_case_precaution, subject_verb_as_well_as, few_vs_a_few, fewer_vs_less, whom_after_preposition, reported_insist_on, gerund_regret_past
- **C1 (8):** inversion_never_have, inversion_not_only, inversion_no_sooner, inversion_hardly_when, inversion_had_i_known, subjunctive_recommend, cleft_what_matters, little_did_they_know

---

## Part 2 — 20% 分層抽樣審批題（共 52 題：每 5 題抽 1 題，涵蓋所有等級與 3 種題型）

### `v1-diagnostic.json` 20% 抽樣（4 / 20 題）

| ID | CEFR | 題型 | 題幹 Prompt | 正解 Answer | 選項/詞塊 | 簡短解釋 |
|----|------|------|-------------|-------------|-----------|----------|
| `DG-V-001` | A1 | `mcq_audio_context` | Listen and choose the best word: The ___ puppy barked to warn the villagers. | **brave** | brave, sleepy, empty, noisy | 'Brave' means showing courage and not being afraid of danger. |
| `DG-V-006` | A2 | `mcq_audio_context` | Listen and complete: The ___ owl tilted its head at the ticking compass. | **curious** | curious, crowded, shallow, frozen | 'Curious' means eager to know or learn something. |
| `DG-V-011` | B1 | `mcq_audio_context` | Listen and complete: Do not ___ to ask your mentor if a clue seems unclear. | **hesitate** | hesitate, celebrate, decorate, estimate | 'Hesitate' means to pause uncertainly before acting or speaking. |
| `DG-V-016` | B2 | `mcq_audio_context` | Listen and complete: Her ___ notes recorded every single symbol on the gate. | **meticulous** | meticulous, reckless, spontaneous, ambiguous | 'Meticulous' means showing extreme care and precision about details. |

### `v1-track-a.json` 20% 抽樣（24 / 120 題）

| ID | CEFR | 題型 | 題幹 Prompt | 正解 Answer | 選項/詞塊 | 簡短解釋 |
|----|------|------|-------------|-------------|-----------|----------|
| `TA-G-081` | A1 | `grammar_fix_order` | Fix the article and build the sentence: | **I saw an owl on the tower.** | I saw · an · owl · on the · tower. · a | Use 'an' before words starting with a vowel sound like 'owl'. |
| `TA-V-003` | A1 | `mcq_audio_context` | Listen and complete: The ___ fox found a secret tunnel under the wall. | **clever** | clever, narrow, sleepy, sticky | 'Clever' means quick to understand and good at solving problems. |
| `TA-V-051` | A1 | `tile_cloze_spell` | Tap tiles to spell the missing word (a place where flowers grow): Herbs grow in the sunlit academy ___. | **garden** | gar · den · ger · dan | 'Garden' (gar-den) is a plot of ground for plants and flowers. |
| `TA-V-006` | A1 | `mcq_audio_context` | Listen and complete: A ___ breeze moved the banners across the courtyard. | **gentle** | gentle, broken, noisy, empty | 'Gentle' means soft, mild, and calm rather than rough. |
| `TA-V-052` | A1 | `tile_cloze_spell` | Tap tiles to spell the missing word (a shiny grey-white metal): The key was made of pure ___. | **silver** | sil · ver · sel · var | 'Silver' (sil-ver) is a bright, precious metallic element. |
| `TA-G-090` | A1 | `grammar_fix_order` | Build the sentence for an action happening right now: | **Look! The crystal is glowing brightly.** | Look! · The crystal · is · glowing · brightly. · glows | Use 'is/are + verb-ing' for actions happening right now. |
| `TA-V-015` | A1 | `mcq_audio_context` | Listen and complete: The mentor shared a ___ code to unlock the archive. | **secret** | secret, wooden, casual, cloudy | 'Secret' means kept hidden from most other people. |
| `TA-V-058` | A1 | `tile_cloze_spell` | Tap tiles to spell the missing word (feeling of amazement): We stared in ___ at the floating waterfall. | **wonder** | won · der · wan · dar | 'Wonder' (won-der) means a feeling of surprise and admiration. |
| `TA-G-095` | A2 | `grammar_fix_order` | Pick 'many' or 'much' for countable nouns: | **How many shards did you collect?** | How · many · shards · did you · collect? · much | Use 'many' with countable plural nouns like 'shards'. |
| `TA-V-021` | A2 | `mcq_audio_context` | Listen and complete: The crystal changed ___ from deep blue to bright gold. | **colour** | colour, height, weight, length | 'Colour' (British spelling with 'ou') is the shade or hue of something. |
| `TA-G-096` | A2 | `grammar_fix_order` | Pick 'much' or 'many' for uncountable nouns: | **We do not have much water left.** | We do not · have · much · water · left. · many | Use 'much' with uncountable nouns like 'water' or 'time'. |
| `TA-V-022` | A2 | `mcq_audio_context` | Listen and complete: The blacksmith used star-iron to ___ a stronger blade. | **create** | create, escape, ignore, advise | 'Create' means to make or bring something new into existence. |
| `TA-V-063` | A2 | `tile_cloze_spell` | Tap tiles to spell the missing word (soft plume of a bird): The phoenix left one golden ___ on the floor. | **feather** | fea · ther · fe · thar | 'Feather' is spelled 'f-e-a-t-h-e-r'. |
| `TA-G-102` | A2 | `grammar_fix_order` | Build the strict warning sentence: | **You mustn't touch the cracked seal.** | You · mustn't · touch · the cracked · seal. · mustn't to | Modal 'mustn't' is followed directly by the base verb without 'to'. |
| `TA-V-028` | A2 | `mcq_audio_context` | Listen and complete: A ___ wind rattled the shutters of the watchtower. | **fierce** | fierce, polite, smooth, steady | 'Fierce' means strong, violent, or intense. |
| `TA-V-068` | A2 | `tile_cloze_spell` | Tap tiles to spell the missing word (piece of written or spoken news): The falcon carried an urgent ___. | **message** | mes · sage · mis · saje | 'Message' has double 's' (mes-sage). |
| `TA-G-108` | A2 | `grammar_fix_order` | Fix the verb in the 'if' clause (First Conditional): | **If it rains tonight, we will camp indoors.** | If it · rains · tonight, · we will · camp indoors. · will rain | In First Conditional, use present simple ('rains')—not 'will'—inside the 'if' clause. |
| `TA-V-032` | A2 | `mcq_audio_context` | Listen and complete: Did you ___ the hidden symbol carved on the bronze ring? | **notice** | notice, reduce, refuse, rescue | 'Notice' means to become aware of something by seeing or hearing it. |
| `TA-V-037` | A2 | `mcq_audio_context` | Listen and complete: Centuries of wind made the marble steps completely ___. | **smooth** | smooth, hollow, bitter, clumsy | 'Smooth' means having an even surface with no rough bumps. |
| `TA-V-074` | A2 | `tile_cloze_spell` | Tap tiles to spell the missing word (sun, rain, wind, or storm): Check the mountain ___ before climbing. | **weather** | wea · ther · we · thar | 'Weather' (rain/sun) is spelled with 'ea', unlike 'whether'. |
| `TA-V-039` | B1 | `mcq_audio_context` | Listen and complete: With steady practice, you can ___ every goal on the map. | **achieve** | achieve, believe, receive, relieve | 'Achieve' means to succeed in reaching a desired result through effort. |
| `TA-V-076` | B1 | `tile_cloze_spell` | Tap tiles to spell the missing word (short title under a picture): Read the ___ beneath the star chart. | **caption** | cap · tion · kep · shun | 'Caption' uses '-tion' (cap-tion). |
| `TA-V-043` | B1 | `mcq_audio_context` | Listen and complete: Explorers hope to ___ a passage through the northern glacier. | **discover** | discover, deliver, develop, deserve | 'Discover' means to find something for the first time. |
| `TA-V-079` | B1 | `tile_cloze_spell` | Tap tiles to spell the missing word (what you know and understand): True power comes from ___ and practice. | **knowledge** | know · ledge · no · lej | 'Knowledge' starts with silent 'k' and ends in '-ledge'. |

### `v1-track-b.json` 20% 抽樣（24 / 120 題）

| ID | CEFR | 題型 | 題幹 Prompt | 正解 Answer | 選項/詞塊 | 簡短解釋 |
|----|------|------|-------------|-------------|-----------|----------|
| `TB-G-081` | B1 | `grammar_fix_order` | Build the sentence for an action started in the past and still continuing: | **Joshua has been practising archery all morning.** | Joshua · has been · practising · archery · all morning. · practised | Use 'has/have been + verb-ing' for ongoing actions with duration ('all morning'). |
| `TB-V-002` | B1 | `mcq_audio_context` | Listen and complete: His greatest ___ is to chart the outer sky realms. | **ambition** | ambition, caution, fiction, mission | 'Ambition' is a strong determination to achieve something challenging. |
| `TB-V-050` | B1 | `tile_cloze_spell` | Tap tiles to spell the missing word (care to avoid danger): Proceed with ___ across the icy ridge. | **caution** | cau · tion · co · shun | 'Caution' (cau-tion) means careful thought to avoid danger. |
| `TB-G-088` | B1 | `grammar_fix_order` | Build the sentence using 'unless' (= if not): | **You will miss the ferry unless you hurry.** | You will · miss the · ferry · unless · you hurry. · unless you don't | 'Unless' already means 'if not', so follow it with a positive verb ('you hurry'). |
| `TB-V-010` | B1 | `mcq_audio_context` | Listen and complete: A ___ strategy lets a team adapt when a boss changes phase. | **flexible** | flexible, horrible, terrible, sensible | 'Flexible' means able to bend or change easily to suit new conditions. |
| `TB-G-089` | B1 | `grammar_fix_order` | Use bare infinitive (no 'to') after 'let': | **The mentor let us inspect the map.** | The mentor · let · us · inspect · the map. · to inspect | Use 'let + object + base verb' without 'to'. |
| `TB-G-094` | B1 | `grammar_fix_order` | Give strong urgent advice using 'had better': | **You had better raise your shield now.** | You · had better · raise · your shield · now. · to raise | Follow 'had better' directly with the base verb without 'to'. |
| `TB-V-015` | B1 | `mcq_audio_context` | Listen and complete: Cool stone vaults ___ rare manuscripts for centuries. | **preserve** | preserve, deserve, observe, reverse | 'Preserve' means to protect something so it stays intact over time. |
| `TB-G-095` | B2 | `grammar_fix_order` | Express a regret about the past using 'wish + past perfect': | **I wish I had packed a spare elixir.** | I wish · I · had packed · a spare · elixir. · packed | Use 'wish + had + past participle' to express regret about a past mistake. |
| `TB-V-018` | B2 | `mcq_audio_context` | Listen and complete: Commander Aldric will ___ for stronger defences around the gate. | **advocate** | advocate, allocate, aggravate, abdicate | To 'advocate' means to publicly support or recommend a course of action. |
| `TB-V-060` | B2 | `tile_cloze_spell` | Tap tiles to spell the missing word (non-professional beginner): Though an ___ archer, he hit the target twice. | **amateur** | a · ma · teur · tur · me | 'Amateur' ends in French-derived '-teur' (a-ma-teur). |
| `TB-G-101` | B2 | `grammar_fix_order` | Start with a present participle clause (same subject): | **Hearing the roar, the cadets drew their weapons.** | Hearing · the roar, · the cadets · drew their · weapons. · Heard | Use an active '-ing' participle ('Hearing') when the main subject performs that action. |
| `TB-V-025` | B2 | `mcq_audio_context` | Listen and complete: Archivist Lyra gave an ___ speech before the trials began. | **eloquent** | eloquent, frequent, adjacent, apparent | 'Eloquent' means fluent, persuasive, and expressive in speech or writing. |
| `TB-V-066` | B2 | `tile_cloze_spell` | Tap tiles to spell the missing word (difficult choice between two options): Heal now or attack — what a tough ___! | **dilemma** | di · lem · ma · la · na | 'Dilemma' has double 'm' (di-lem-ma). |
| `TB-G-107` | B2 | `grammar_fix_order` | Match the verb to the first subject before 'as well as': | **The captain, as well as two scouts, is on watch.** | The captain, · as well as · two scouts, · is · on watch. · are | With 'A, as well as B', the verb agrees with A ('The captain ... is'). |
| `TB-V-031` | B2 | `mcq_audio_context` | Listen and complete: Equipping an Aether Shield helps ___ the risk of heavy hits. | **mitigate** | mitigate, instigate, navigate, litigate | 'Mitigate' means to make something harmful less severe or painful. |
| `TB-G-108` | B2 | `grammar_fix_order` | Use 'a few' (positive meaning = some) and build the sentence: | **Luckily, we still have a few elixirs left.** | Luckily, · we still · have · a few · elixirs left. · few | 'A few' is positive (enough/some), whereas bare 'few' implies almost none. |
| `TB-V-032` | B2 | `mcq_audio_context` | Listen and complete: His theory about the missing fifth seal sounded completely ___. | **plausible** | plausible, audible, edible, tangible | 'Plausible' means seeming reasonable or likely to be true. |
| `TB-V-037` | B2 | `mcq_audio_context` | Listen and complete: Even after two defeats, the ___ cadet returned and won. | **tenacious** | tenacious, malicious, delicious, suspicious | 'Tenacious' means determined and refusing to give up easily. |
| `TB-V-074` | B2 | `tile_cloze_spell` | Tap tiles to spell the missing word (steady repeated beat): Listen to the natural ___ of British English. | **rhythm** | rhy · thm · ri · thum | 'Rhythm' has no standard vowels—just 'y' (r-h-y-t-h-m). |
| `TB-V-040` | C1 | `mcq_audio_context` | Listen and complete: The shattered seal became the ___ for an academy-wide quest. | **catalyst** | catalyst, analyst, labyrinth, monolith | A 'catalyst' is an event or substance that triggers rapid change. |
| `TB-G-116` | C1 | `grammar_fix_order` | Pair 'Hardly' with 'when' and inverted past perfect: | **Hardly had the bell rung when the dragon rose.** | Hardly · had the · bell rung · when · the dragon rose. · than | Pair sentence-initial 'Hardly + had + subject' with 'when' (not 'than'). |
| `TB-V-045` | C1 | `mcq_audio_context` | Listen and complete: Clear British pronunciation is ___ for every lexicon warden. | **indispensable** | indispensable, incomprehensible, irreversible, indistinguishable | 'Indispensable' means absolutely necessary; impossible to do without. |
| `TB-G-120` | C1 | `grammar_fix_order` | Use literary inversion with 'Little' at the start: | **Little did they realise how close victory was.** | Little · did they · realise · how close · victory was. · they did | Sentence-initial 'Little' (= not at all) requires inversion: 'Little did they realise'. |
