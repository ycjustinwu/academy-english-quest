#!/usr/bin/env python3
"""Build packs/v1-track-a.json — 120-question Foundational General English Pack (A1-B1, Tiers 1-10)."""
import json
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def slug(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:24]


# 48 MCQ Audio Context (vocab) — 16 A1, 22 A2, 10 B1
# (word, cefr, tier, prompt, [4 choices], [2 hint_elim], explanation, boss)
MCQ_VOCAB = [
    # Tier 1-3 (A1)
    ("bright", "A1", 1, "Listen and complete: The morning sun was ___ over the floating islands.", ["bright", "heavy", "silent", "bitter"], ["heavy", "bitter"], "'Bright' means full of strong light or shining clearly.", False),
    ("bridge", "A1", 1, "Listen and choose the right noun: We walked across the stone ___ to reach the tower.", ["bridge", "blanket", "pocket", "bucket"], ["blanket", "bucket"], "A 'bridge' is a structure built to cross over water or a valley.", False),
    ("clever", "A1", 1, "Listen and complete: The ___ fox found a secret tunnel under the wall.", ["clever", "narrow", "sleepy", "sticky"], ["narrow", "sticky"], "'Clever' means quick to understand and good at solving problems.", False),
    ("danger", "A1", 1, "Listen and choose the best word: The red flare warned the cadets of ___ ahead.", ["danger", "supper", "winter", "silver"], ["supper", "silver"], "'Danger' means the possibility of harm or injury.", False),
    ("forest", "A1", 1, "Listen and complete: Tall pine trees filled the misty ___ behind the academy.", ["forest", "harbour", "kitchen", "library"], ["kitchen", "harbour"], "A 'forest' is a large area covered closely with trees.", False),
    ("gentle", "A1", 2, "Listen and complete: A ___ breeze moved the banners across the courtyard.", ["gentle", "broken", "noisy", "empty"], ["broken", "empty"], "'Gentle' means soft, mild, and calm rather than rough.", False),
    ("hidden", "A1", 2, "Listen and complete: They discovered a ___ doorway behind the bookshelf.", ["hidden", "famous", "hungry", "polite"], ["hungry", "polite"], "'Hidden' means kept out of sight so it cannot easily be found.", False),
    ("island", "A1", 2, "Listen and choose the noun: Our ship anchored near a rocky ___ in the clouds.", ["island", "jacket", "letter", "market"], ["jacket", "letter"], "An 'island' is a piece of land completely surrounded by water or sky.", False),
    ("journey", "A1", 2, "Listen and complete: The long ___ to the northern peak took three days.", ["journey", "biscuit", "cushion", "whistle"], ["biscuit", "cushion"], "A 'journey' is an act of travelling from one place to another.", False),
    ("listen", "A1", 2, "Play the audio and complete: Always ___ carefully when the oracle reads the clue.", ["listen", "borrow", "polish", "gather"], ["borrow", "polish"], "'Listen' means to pay close attention to sound or speech.", False),
    ("mirror", "A1", 3, "Listen and choose the object: The silver ___ reflected the glowing runes on the ceiling.", ["mirror", "ladder", "pillow", "kettle"], ["pillow", "kettle"], "A 'mirror' is a smooth glass surface that shows a reflection.", False),
    ("moment", "A1", 3, "Listen and complete: Wait a ___ before you pull the bronze lever.", ["moment", "tunnel", "basket", "feather"], ["basket", "feather"], "A 'moment' is a very short period of time.", False),
    ("narrow", "A1", 3, "Listen and complete: Only one scout could walk along the ___ mountain ledge.", ["narrow", "modern", "gentle", "hungry"], ["modern", "hungry"], "'Narrow' means having only a small width from side to side.", False),
    ("planet", "A1", 3, "Listen and choose the word: Through the telescope, we saw a ringed ___ shining.", ["planet", "castle", "button", "garden"], ["button", "garden"], "A 'planet' is a large round body in space that orbits a star.", False),
    ("secret", "A1", 3, "Listen and complete: The mentor shared a ___ code to unlock the archive.", ["secret", "wooden", "casual", "cloudy"], ["wooden", "cloudy"], "'Secret' means kept hidden from most other people.", False),
    ("shield", "A1", 3, "Listen and choose the noun: The knight raised his ___ to block the icy blast.", ["shield", "carpet", "pencil", "drawer"], ["carpet", "pencil"], "A 'shield' is a broad piece of armour carried for protection.", False),

    # Tier 4-7 (A2)
    ("arrive", "A2", 4, "Listen and complete: The supply airship will ___ at the sky-dock before noon.", ["arrive", "divide", "remind", "invent"], ["divide", "invent"], "'Arrive' means to reach a place at the end of a trip.", False),
    ("autumn", "A2", 4, "Listen and choose the British English season: Golden leaves fall across the courtyard every ___.", ["autumn", "summit", "harbour", "shelter"], ["harbour", "shelter"], "'Autumn' is the British English word for the season between summer and winter.", False),
    ("borrow", "A2", 4, "Listen and complete: May I ___ your compass until we finish mapping the cave?", ["borrow", "repeat", "prefer", "belong"], ["repeat", "belong"], "'Borrow' means to take and use something that belongs to someone else temporarily.", False),
    ("choose", "A2", 4, "Listen and complete: Each hero must ___ one relic before entering the trial.", ["choose", "freeze", "bounce", "sneeze"], ["bounce", "sneeze"], "'Choose' means to pick one option from two or more possibilities.", False),
    ("colour", "A2", 4, "Listen and complete: The crystal changed ___ from deep blue to bright gold.", ["colour", "height", "weight", "length"], ["height", "weight"], "'Colour' (British spelling with 'ou') is the shade or hue of something.", False),
    ("create", "A2", 5, "Listen and complete: The blacksmith used star-iron to ___ a stronger blade.", ["create", "escape", "ignore", "advise"], ["escape", "ignore"], "'Create' means to make or bring something new into existence.", False),
    ("damage", "A2", 5, "Listen and complete: Heavy hail can ___ the glass roof of the observatory.", ["damage", "manage", "wander", "notice"], ["wander", "notice"], "'Damage' means to harm or spoil something so it works less well.", False),
    ("decide", "A2", 5, "Listen and complete: We need to ___ which bridge is safer before sunset.", ["decide", "afford", "behave", "admire"], ["afford", "admire"], "'Decide' means to make a clear choice after thinking.", False),
    ("defend", "A2", 5, "Listen and complete: Four guardians stood together to ___ the academy gate.", ["defend", "attend", "depend", "pretend"], ["attend", "pretend"], "'Defend' means to protect someone or something from attack.", False),
    ("escape", "A2", 5, "Listen and complete: The tiny dragon managed to ___ through the open window.", ["escape", "accept", "expect", "invite"], ["accept", "invite"], "'Escape' means to get free from confinement or danger.", False),
    ("famous", "A2", 6, "Listen and complete: Master Torin is ___ across the realm for forging runic shields.", ["famous", "nervous", "curious", "jealous"], ["nervous", "jealous"], "'Famous' means known about by very many people.", False),
    ("fierce", "A2", 6, "Listen and complete: A ___ wind rattled the shutters of the watchtower.", ["fierce", "polite", "smooth", "steady"], ["polite", "smooth"], "'Fierce' means strong, violent, or intense.", False),
    ("gather", "A2", 6, "Listen and complete: All cadets must ___ in the hall for the morning briefing.", ["gather", "bother", "wander", "prefer"], ["bother", "prefer"], "'Gather' means to come together in one group or place.", False),
    ("honest", "A2", 6, "Listen and complete: An ___ leader admits mistakes and fixes them quickly.", ["honest", "urgent", "modest", "silent"], ["urgent", "silent"], "'Honest' means truthful and trustworthy.", False),
    ("invent", "A2", 6, "Listen and complete: She hopes to ___ a lantern that never runs out of light.", ["invent", "prevent", "protect", "collect"], ["prevent", "collect"], "'Invent' means to design or create something that has never existed before.", False),
    ("notice", "A2", 7, "Listen and complete: Did you ___ the hidden symbol carved on the bronze ring?", ["notice", "reduce", "refuse", "rescue"], ["reduce", "refuse"], "'Notice' means to become aware of something by seeing or hearing it.", False),
    ("patient", "A2", 7, "Listen and complete: Stay ___ while waiting for the tides to uncover the path.", ["patient", "ancient", "distant", "instant"], ["distant", "instant"], "'Patient' means able to wait calmly without getting annoyed.", False),
    ("protect", "A2", 7, "Listen and complete: Thick gloves ___ the blacksmith's hands from flying sparks.", ["protect", "connect", "reflect", "suspect"], ["connect", "suspect"], "'Protect' means to keep someone or something safe from harm.", False),
    ("repair", "A2", 7, "Listen and complete: It took two hours to ___ the cracked wooden wheel.", ["repair", "appear", "remain", "retire"], ["appear", "retire"], "'Repair' means to fix something that is broken or damaged.", True),
    ("search", "A2", 7, "Listen and complete: The scouts will ___ the ruins for the missing scroll.", ["search", "switch", "sketch", "stretch"], ["switch", "sketch"], "'Search' means to look carefully for something that is lost or hidden.", False),
    ("smooth", "A2", 7, "Listen and complete: Centuries of wind made the marble steps completely ___.", ["smooth", "hollow", "bitter", "clumsy"], ["hollow", "bitter"], "'Smooth' means having an even surface with no rough bumps.", False),
    ("sudden", "A2", 7, "Listen and complete: A ___ flash of lightning lit up the dark courtyard.", ["sudden", "common", "wooden", "frozen"], ["wooden", "frozen"], "'Sudden' means happening quickly and unexpectedly.", True),

    # Tier 8-10 (B1)
    ("achieve", "B1", 8, "Listen and complete: With steady practice, you can ___ every goal on the map.", ["achieve", "believe", "receive", "relieve"], ["believe", "relieve"], "'Achieve' means to succeed in reaching a desired result through effort.", True),
    ("attempt", "B1", 8, "Listen and complete: Her second ___ to decode the cipher succeeded immediately.", ["attempt", "account", "address", "arrival"], ["account", "address"], "An 'attempt' is an effort made to do something difficult.", True),
    ("benefit", "B1", 8, "Listen and complete: Daily reading has a huge ___ for your vocabulary.", ["benefit", "penalty", "mystery", "gravity"], ["penalty", "gravity"], "A 'benefit' is a helpful or good effect gained from something.", True),
    ("confirm", "B1", 8, "Listen and complete: Please ___ the route on the map before we set off.", ["confirm", "consume", "contain", "confuse"], ["consume", "confuse"], "'Confirm' means to check and make sure something is definitely true.", True),
    ("discover", "B1", 9, "Listen and complete: Explorers hope to ___ a passage through the northern glacier.", ["discover", "deliver", "develop", "deserve"], ["deliver", "deserve"], "'Discover' means to find something for the first time.", True),
    ("encourage", "B1", 9, "Listen and complete: Good teammates always ___ each other during tough boss fights.", ["encourage", "interrupt", "introduce", "investigate"], ["interrupt", "introduce"], "'Encourage' means to give someone confidence and support.", True),
    ("exhausted", "B1", 9, "Listen and complete: After climbing five hundred stairs, the runner felt completely ___.", ["exhausted", "delighted", "convinced", "impressed"], ["delighted", "impressed"], "'Exhausted' means extremely tired with almost no energy left.", True),
    ("familiar", "B1", 9, "Listen and complete: That melody sounded ___ because we heard it at the gate.", ["familiar", "peculiar", "circular", "singular"], ["circular", "singular"], "'Familiar' means well known from previous experience.", True),
    ("ordinary", "B1", 10, "Listen and complete: What looked like an ___ pebble turned out to be a star-gem.", ["ordinary", "optional", "official", "original"], ["optional", "official"], "'Ordinary' means normal and usual, with nothing special at first sight.", True),
    ("reliable", "B1", 10, "Listen and complete: A ___ compass always points north, even in thick fog.", ["reliable", "reusable", "readable", "flexible"], ["reusable", "readable"], "'Reliable' means consistently trustworthy and dependable.", True),
]

# 32 Tile Cloze Spell (vocab) — 10 A1, 16 A2, 6 B1
# (word, cefr, tier, prompt, tiles, explanation, boss)
TILE_VOCAB = [
    # A1 (10)
    ("castle", "A1", 1, "Tap tiles to spell the missing word (a strong stone palace): The floating ___ shines above the clouds.", ["cas", "tle", "kas", "tel"], "'Castle' has a silent 't' (cas-tle).", False),
    ("friend", "A1", 1, "Tap tiles to spell the missing word (a close companion): A true ___ stands beside you in battle.", ["fri", "end", "fre", "ind"], "'Friend' is spelled 'f-r-i-e-n-d' ('i' before 'e').", False),
    ("garden", "A1", 1, "Tap tiles to spell the missing word (a place where flowers grow): Herbs grow in the sunlit academy ___.", ["gar", "den", "ger", "dan"], "'Garden' (gar-den) is a plot of ground for plants and flowers.", False),
    ("silver", "A1", 2, "Tap tiles to spell the missing word (a shiny grey-white metal): The key was made of pure ___.", ["sil", "ver", "sel", "var"], "'Silver' (sil-ver) is a bright, precious metallic element.", False),
    ("window", "A1", 2, "Tap tiles to spell the missing word (glass opening in a wall): Golden light poured through the tall ___.", ["win", "dow", "wen", "dau"], "'Window' (win-dow) lets daylight and fresh air into a room.", False),
    ("shadow", "A1", 2, "Tap tiles to spell the missing word (dark shape made by blocking light): A wolf's ___ moved across the wall.", ["sha", "dow", "she", "dau"], "'Shadow' (sha-dow) is the dark area cast when something blocks light.", False),
    ("summer", "A1", 3, "Tap tiles to spell the missing word (the warmest season): The sky-ships race every ___.", ["sum", "mer", "sam", "mar"], "'Summer' has a double 'm' (sum-mer).", False),
    ("pocket", "A1", 3, "Tap tiles to spell the missing word (small cloth bag in clothes): He kept the bronze coin in his coat ___.", ["po", "cket", "pa", "kit"], "'Pocket' uses '-cket' at the end (po-cket).", False),
    ("travel", "A1", 3, "Tap tiles to spell the missing word (go on a trip): The rangers ___ across the cloud sea by ship.", ["tra", "vel", "tre", "val"], "'Travel' (tra-vel) means to go from one place to another.", False),
    ("wonder", "A1", 3, "Tap tiles to spell the missing word (feeling of amazement): We stared in ___ at the floating waterfall.", ["won", "der", "wan", "dar"], "'Wonder' (won-der) means a feeling of surprise and admiration.", False),

    # A2 (16)
    ("compass", "A2", 4, "Tap tiles to spell the missing word (tool that points north): Check your ___ before entering the mist.", ["com", "pass", "cum", "pas"], "'Compass' ends with double 's' (com-pass).", False),
    ("courage", "A2", 4, "Tap tiles to spell the missing word (bravery in danger): Facing a giant dragon takes real ___.", ["cou", "rage", "co", "raje"], "'Courage' (cou-rage) means strength in the face of fear.", False),
    ("crystal", "A2", 4, "Tap tiles to spell the missing word (clear sparkling mineral): A glowing cyan ___ powers the spire.", ["crys", "tal", "cris", "tel"], "'Crystal' is spelled with a 'y' (crys-tal).", False),
    ("explore", "A2", 4, "Tap tiles to spell the missing word (search an unknown area): Tomorrow we will ___ the sunken ruins.", ["ex", "plore", "eks", "plor"], "'Explore' (ex-plore) means to travel through an unfamiliar place to learn about it.", False),
    ("feather", "A2", 5, "Tap tiles to spell the missing word (soft plume of a bird): The phoenix left one golden ___ on the floor.", ["fea", "ther", "fe", "thar"], "'Feather' is spelled 'f-e-a-t-h-e-r'.", False),
    ("glacier", "A2", 5, "Tap tiles to spell the missing word (huge slow-moving river of ice): Snow leopards roam across the northern ___.", ["gla", "cier", "gle", "sier"], "'Glacier' (gla-cier) is a massive body of moving ice.", False),
    ("harbour", "A2", 5, "Tap tiles to spell the missing word (British spelling for sheltered port): Three airships rested in the sky ___.", ["har", "bour", "bor", "ber"], "British English spells 'harbour' with '-our' (har-bour).", False),
    ("holiday", "A2", 5, "Tap tiles to spell the missing word (British word for vacation): The students celebrated their winter ___.", ["ho", "li", "day", "le", "dey"], "'Holiday' (ho-li-day) is the British English word for time off school or work.", False),
    ("library", "A2", 6, "Tap tiles to spell the missing word (room full of books): Quiet scrolls floated across the grand ___.", ["li", "bra", "ry", "bre", "ri"], "'Library' has two 'r's: li-bra-ry.", False),
    ("message", "A2", 6, "Tap tiles to spell the missing word (piece of written or spoken news): The falcon carried an urgent ___.", ["mes", "sage", "mis", "saje"], "'Message' has double 's' (mes-sage).", False),
    ("mystery", "A2", 6, "Tap tiles to spell the missing word (something puzzling and unexplained): Solving the locked vault was a true ___.", ["mys", "te", "ry", "mis", "ri"], "'Mystery' starts with 'mys-' (mys-te-ry).", False),
    ("promise", "A2", 6, "Tap tiles to spell the missing word (a firm pledge to do something): A guardian never breaks a ___.", ["pro", "mise", "pra", "mize"], "'Promise' ends in '-ise' (pro-mise).", False),
    ("quarter", "A2", 7, "Tap tiles to spell the missing word (one of four equal parts): Only a ___ of the map was still readable.", ["quar", "ter", "kwar", "tar"], "'Quarter' (quar-ter) means one-fourth (1/4).", False),
    ("shelter", "A2", 7, "Tap tiles to spell the missing word (safe cover from bad weather): They found dry ___ under the stone arch.", ["shel", "ter", "shal", "tar"], "'Shelter' is a place that protects you from rain, wind, or danger.", False),
    ("treasure", "A2", 7, "Tap tiles to spell the missing word (rich store of gold or gems): The chest held ancient ___ from the spire.", ["trea", "sure", "tre", "zure"], "'Treasure' is spelled 't-r-e-a-s-u-r-e'.", True),
    ("weather", "A2", 7, "Tap tiles to spell the missing word (sun, rain, wind, or storm): Check the mountain ___ before climbing.", ["wea", "ther", "we", "thar"], "'Weather' (rain/sun) is spelled with 'ea', unlike 'whether'.", False),

    # B1 (6)
    ("balance", "B1", 8, "Tap tiles to spell the missing word (steady even weight): Keep your ___ on the narrow rope bridge.", ["ba", "lance", "be", "lence"], "'Balance' ends in '-ance' (ba-lance).", True),
    ("caption", "B1", 8, "Tap tiles to spell the missing word (short title under a picture): Read the ___ beneath the star chart.", ["cap", "tion", "kep", "shun"], "'Caption' uses '-tion' (cap-tion).", False),
    ("favourite", "B1", 8, "Tap tiles to spell the missing word (British spelling for liked most): Spelling duels are his ___ quest.", ["fa", "vou", "rite", "vo", "rit"], "British English spells 'favourite' with '-our-' (fa-vou-rite).", True),
    ("journeyed", "B1", 9, "Tap tiles to spell the missing word (past tense of journey): The team ___ across three valleys.", ["jour", "ney", "ed", "ni", "id"], "Keep the 'y' before '-ed' when a vowel comes before 'y' (journey + ed).", True),
    ("knowledge", "B1", 9, "Tap tiles to spell the missing word (what you know and understand): True power comes from ___ and practice.", ["know", "ledge", "no", "lej"], "'Knowledge' starts with silent 'k' and ends in '-ledge'.", True),
    ("strength", "B1", 10, "Tap tiles to spell the missing word (physical or mental power): The team showed great ___ in the final wave.", ["stren", "gth", "stran", "ght"], "'Strength' ends with '-gth' (not '-ght').", True),
]

# 40 Grammar Fix / Order (grammar) — 10 A1, 22 A2, 8 B1
# (rule_slug, cefr, tier, prompt, tiles, answer, explanation, boss)
GRAMMAR_ITEMS = [
    # A1 (10)
    ("a_vs_an_vowel", "A1", 1, "Fix the article and build the sentence:", ["I saw", "an", "owl", "on the", "tower.", "a"], "I saw an owl on the tower.", "Use 'an' before words starting with a vowel sound like 'owl'.", False),
    ("present_simple_3rd", "A1", 1, "Fix the verb for 'she' and build the sentence:", ["She", "reads", "her", "spellbook", "every night.", "read"], "She reads her spellbook every night.", "Add '-s' to present simple verbs with 'he', 'she', or 'it'.", False),
    ("do_does_negative", "A1", 1, "Fix the negative verb and build the sentence:", ["The dragon", "doesn't", "eat", "sour", "lemons.", "don't"], "The dragon doesn't eat sour lemons.", "Use 'doesn't + base verb' with singular third-person subjects.", False),
    ("plural_irregular_child", "A1", 2, "Fix the plural noun and build the sentence:", ["Three", "children", "opened", "the wooden", "gate.", "childs"], "Three children opened the wooden gate.", "The irregular plural of 'child' is 'children', never 'childs'.", False),
    ("preposition_on_day", "A1", 2, "Choose the right time preposition and build the sentence:", ["Our", "archery", "class starts", "on", "Monday.", "in"], "Our archery class starts on Monday.", "Use 'on' before specific days of the week ('on Monday').", False),
    ("preposition_at_time", "A1", 2, "Choose the right time preposition and build the sentence:", ["The bell", "rings", "at", "eight", "o'clock.", "on"], "The bell rings at eight o'clock.", "Use 'at' for exact clock times ('at eight o'clock').", False),
    ("there_are_plural", "A1", 2, "Fix the verb and build the sentence:", ["There", "are", "five", "glowing", "keys here.", "is"], "There are five glowing keys here.", "Use 'There are' with plural nouns ('five glowing keys').", False),
    ("can_base_verb", "A1", 3, "Fix the verb after 'can' and build the sentence:", ["My falcon", "can", "fly", "above", "the mist.", "flies"], "My falcon can fly above the mist.", "After modal verbs like 'can', always use the base verb ('fly').", False),
    ("possessive_its", "A1", 3, "Pick the right possessive word and build the sentence:", ["The fox", "wagged", "its", "bright", "tail.", "it's"], "The fox wagged its bright tail.", "Use 'its' (no apostrophe) for possession; 'it's' means 'it is'.", False),
    ("present_continuous_now", "A1", 3, "Build the sentence for an action happening right now:", ["Look!", "The crystal", "is", "glowing", "brightly.", "glows"], "Look! The crystal is glowing brightly.", "Use 'is/are + verb-ing' for actions happening right now.", False),

    # A2 (22)
    ("past_simple_go", "A2", 4, "Fix the past-tense verb and build the sentence:", ["Last week", "we", "went", "to the", "sky harbour.", "goed"], "Last week we went to the sky harbour.", "The irregular past simple of 'go' is 'went'.", False),
    ("past_negative_didnt", "A2", 4, "Fix the past negative and build the sentence:", ["He", "didn't", "drop", "his", "lantern.", "dropped"], "He didn't drop his lantern.", "After 'didn't', always return the main verb to its base form ('drop').", False),
    ("past_question_did", "A2", 4, "Build the past-tense question cleanly:", ["Did", "you", "hear", "the thunder", "last night?", "heard"], "Did you hear the thunder last night?", "Use 'Did + subject + base verb' ('Did you hear...?').", False),
    ("past_continuous_when", "A2", 4, "Build the interrupted past action sentence:", ["I", "was reading", "when", "the bell", "rang.", "readed"], "I was reading when the bell rang.", "Use past continuous ('was reading') for a longer action interrupted by past simple ('rang').", False),
    ("much_vs_many_count", "A2", 4, "Pick 'many' or 'much' for countable nouns:", ["How", "many", "shards", "did you", "collect?", "much"], "How many shards did you collect?", "Use 'many' with countable plural nouns like 'shards'.", False),
    ("much_vs_many_uncount", "A2", 5, "Pick 'much' or 'many' for uncountable nouns:", ["We do not", "have", "much", "water", "left.", "many"], "We do not have much water left.", "Use 'much' with uncountable nouns like 'water' or 'time'.", False),
    ("superlative_est", "A2", 5, "Build the superlative sentence correctly:", ["That spire", "is the", "tallest", "tower in", "the realm.", "most tall"], "That spire is the tallest tower in the realm.", "Short adjectives form the superlative with 'the + -est' ('the tallest').", False),
    ("superlative_good", "A2", 5, "Fix the irregular superlative and build the sentence:", ["She is", "the", "best", "archer in", "our house.", "goodest"], "She is the best archer in our house.", "The irregular superlative of 'good' is 'best'.", False),
    ("going_to_plan", "A2", 5, "Build the future plan sentence:", ["We", "are going", "to climb", "the ridge", "tomorrow.", "climbing"], "We are going to climb the ridge tomorrow.", "Use 'be going to + base verb' for planned future actions.", False),
    ("adverb_manner_ly", "A2", 5, "Fix the adverb and build the sentence:", ["The scout", "moved", "quietly", "through", "the hall.", "quiet"], "The scout moved quietly through the hall.", "Use an adverb ('quietly'), not an adjective, to describe how an action happens.", False),
    ("have_to_obligation", "A2", 6, "Build the obligation sentence for 'he':", ["He", "has to", "finish", "his map", "before dusk.", "have to"], "He has to finish his map before dusk.", "Use 'has to + base verb' with 'he', 'she', or 'it'.", False),
    ("mustnt_prohibition", "A2", 6, "Build the strict warning sentence:", ["You", "mustn't", "touch", "the cracked", "seal.", "mustn't to"], "You mustn't touch the cracked seal.", "Modal 'mustn't' is followed directly by the base verb without 'to'.", False),
    ("should_advice", "A2", 6, "Build the advice sentence cleanly:", ["You", "should", "pack", "a warm", "cloak.", "should to"], "You should pack a warm cloak.", "Use 'should + base verb' (no 'to') to give advice.", False),
    ("present_perfect_ever", "A2", 6, "Build the life-experience question:", ["Have", "you", "ever", "seen", "a phoenix?", "saw"], "Have you ever seen a phoenix?", "Present perfect questions use 'Have + subject + past participle' ('seen').", False),
    ("present_perfect_for", "A2", 6, "Choose 'for' (duration) and build the sentence:", ["They have", "trained", "together", "for", "three years.", "since"], "They have trained together for three years.", "Use 'for' with a length of time ('for three years') and 'since' with a start point.", False),
    ("too_vs_enough", "A2", 7, "Put 'enough' in the right position after an adjective:", ["This rope", "is not", "strong", "enough", "for climbing.", "enough strong"], "This rope is not strong enough for climbing.", "'Enough' comes AFTER an adjective ('strong enough'), never before it.", False),
    ("conjunction_because", "A2", 7, "Build the reason sentence (do not use 'because' and 'so' together):", ["We stayed", "inside", "because", "the storm", "was fierce.", "so"], "We stayed inside because the storm was fierce.", "Use either 'because' OR 'so' in one sentence, never both together.", False),
    ("first_conditional", "A2", 7, "Fix the verb in the 'if' clause (First Conditional):", ["If it", "rains", "tonight,", "we will", "camp indoors.", "will rain"], "If it rains tonight, we will camp indoors.", "In First Conditional, use present simple ('rains')—not 'will'—inside the 'if' clause.", True),
    ("gerund_enjoy", "A2", 7, "Pick the right verb form after 'enjoy':", ["Johannes", "enjoys", "solving", "word", "puzzles.", "to solve"], "Johannes enjoys solving word puzzles.", "Always use the '-ing' form (gerund) after 'enjoy'.", False),
    ("infinitive_want", "A2", 7, "Pick the right verb form after 'want':", ["They", "want", "to reach", "the summit", "before noon.", "reaching"], "They want to reach the summit before noon.", "Use 'to + base verb' (infinitive) after 'want'.", False),
    ("pronoun_myself", "A2", 7, "Choose the reflexive pronoun and build the sentence:", ["I forged", "this", "bronze ring", "by", "myself.", "me"], "I forged this bronze ring by myself.", "Use 'by myself' to mean alone or without help.", False),
    ("preposition_good_at", "A2", 7, "Choose the correct preposition after 'good':", ["Maya is", "very good", "at", "reading", "star charts.", "in"], "Maya is very good at reading star charts.", "Say 'good at' (not 'good in') a skill or activity.", False),

    # B1 (8)
    ("used_to_past", "B1", 8, "Build the past-habit sentence using 'used to':", ["This tower", "used to", "be", "an old", "lighthouse.", "use to"], "This tower used to be an old lighthouse.", "Use 'used to + base verb' for past habits or states that are no longer true.", True),
    ("past_perfect_before", "B1", 8, "Show which past event happened first (Past Perfect):", ["The ship", "had left", "before", "we reached", "the dock.", "left"], "The ship had left before we reached the dock.", "Use 'had + past participle' for the earlier of two past events.", True),
    ("reported_speech_said", "B1", 8, "Build the reported speech sentence cleanly:", ["The mentor", "said", "that the", "gate was", "open.", "told that"], "The mentor said that the gate was open.", "Use 'said (that)...' without an object; 'told' requires a person ('told us').", True),
    ("relative_which_thing", "B1", 8, "Build the defining relative clause for a thing:", ["This is", "the key", "which", "opens", "the vault.", "who"], "This is the key which opens the vault.", "Use 'which' or 'that' (not 'who') to refer to objects or things.", False),
    ("passive_present", "B1", 9, "Build the present simple passive sentence:", ["Rare herbs", "are", "grown", "in the", "sky garden.", "grew"], "Rare herbs are grown in the sky garden.", "Present simple passive uses 'am/is/are + past participle' ('are grown').", True),
    ("despite_noun_phrase", "B1", 9, "Build the contrast sentence using 'despite':", ["Despite", "the heavy", "fog,", "they found", "the bridge.", "Despite of"], "Despite the heavy fog, they found the bridge.", "Never write 'despite of'; use 'despite + noun phrase' directly.", True),
    ("neither_nor_verb", "B1", 9, "Build the 'neither...nor' sentence cleanly:", ["Neither", "wind", "nor", "rain", "stopped the", "scouts.", "or"], "Neither wind nor rain stopped the scouts.", "Always pair 'neither' with 'nor' (never 'or').", True),
    ("modal_must_deduction", "B1", 10, "Express strong logical certainty using 'must be':", ["The footprints", "are fresh;", "the dragon", "must be", "nearby.", "must to be"], "The footprints are fresh; the dragon must be nearby.", "Use 'must + base verb' ('must be') when evidence makes something almost certain.", True),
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
            "id": f"TA-V-{idx:03d}",
            "leitner_key": f"vocab:{w}",
            "domain": "vocab",
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": "mcq_audio_context",
            "target_word": w,
            "audio_en_gb": f"assets/audio/track-a/ta-{idx:03d}-{slug(w)}.mp3",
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
            "id": f"TA-V-{idx:03d}",
            "leitner_key": f"vocab:{w}",
            "domain": "vocab",
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": "tile_cloze_spell",
            "target_word": w,
            "audio_en_gb": f"assets/audio/track-a/ta-{idx:03d}-{slug(w)}.mp3",
            "prompt": prompt,
            "tiles": tiles,
            "answer": w,
            "explanation_brief": expl,
            "boss_eligible": boss,
        })

    for rule, cefr, tier, prompt, tiles, ans, expl, boss in GRAMMAR_ITEMS:
        idx += 1
        questions.append({
            "id": f"TA-G-{idx:03d}",
            "leitner_key": f"grammar:{rule}",
            "domain": "grammar",
            "cefr": cefr,
            "level_tier": tier,
            "mechanic": "grammar_fix_order",
            "audio_en_gb": f"assets/audio/track-a/ta-{idx:03d}-{slug(rule)}.mp3",
            "prompt": prompt,
            "tiles": tiles,
            "answer": ans,
            "explanation_brief": expl,
            "boss_eligible": boss,
        })

    # Sort neatly by level_tier then domain so pack reads progressively from Tier 1 to Tier 10
    questions.sort(key=lambda q: (q["level_tier"], q["id"]))

    pack = {
        "pack_id": "v1-track-a",
        "pack_version": "1.0.0",
        "track": "track_a",
        "title": "Academy Core — Track A Foundational (120 Questions)",
        "cefr_range": ["A1", "A2", "B1"],
        "accent": "en-GB",
        "approval": {
            "status": "draft",
            "approved_by": "Pending Justin 20% Sample Review",
            "approved_at": "2026-12-21T01:00:00+08:00",
            "review_method": "wordlist_scan_plus_20pct_sample",
        },
        "questions": questions,
    }
    out = os.path.join(ROOT, "packs", "v1-track-a.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(pack, f, indent=2, ensure_ascii=False)
    print(f"Wrote {out} ({len(questions)} questions)")


if __name__ == "__main__":
    main()
