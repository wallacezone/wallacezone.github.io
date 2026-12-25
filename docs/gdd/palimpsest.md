# Palimpsest: Game Design Document

Working title. Status: **Phase 2 of 6, pacing curve and core loop (awaiting approval)**.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, story, core loop | Awaiting approval |
| 3 | Economy: formulas, constants, tick, offline | Not started |
| 4 | Progression, prestige, gimmick numbers, all leaf texts, ending | Not started |
| 5 | Full simulation, strategies, sensitivity | Not started |
| 6 | Final review, limits and playtest hypotheses | Not started |

Times and thresholds in this file are **design targets**, set before any formula exists. The constants that must produce them are defined in phases 3 and 4. Once this phase is approved, thresholds change only with the owner's consent.

## 1. Concept

A manuscript in a language nobody reads any more. The player deciphers it, first alone and then with a scriptorium. The book tells a happy story, and the count of its signs is always wrong.

- **Main resource:** Signs read. A dead language gives way only to counting, so the readers go over the same leaves again and again, and the total grows far beyond the length of the book.
- **Gimmick:** the Lexicon. A deciphered word turns into plain language on every leaf where it appears, and gives a bonus that depends on its meaning.
- **Core promise:** the text that becomes legible is the progress bar.

### 1.1 Terms

| Term | Meaning |
|---|---|
| Sign | One character of the lost script. Also the main currency |
| Word | An entry of the Lexicon. There are 61: "river" is known from the start, 60 are deciphered |
| Leaf | One of the 12 physical pages of the book |
| Top text, under-text | The two texts on each leaf. The under-text appears only after the leaf is scraped |
| Desk | The few open leaves. Only words on the Desk give their bonus |
| Twin word | A word with two possible readings. There are 8 |
| Hand | One of the 7 people who translated the book before the player |

### 1.2 The truth (spoilers)

A people came to a valley where others already lived. The others fed them and taught them the river. In a year of drought the newcomers walled the river off, and in one summer the people downstream were gone. The guilty made a pact: their own language would end with them, and no child would be taught it.

The last speaker broke the pact and wrote it all down, because the name of the dead existed only in that language. On each of the 12 leaves the writer hid one spare sign. Read in order, the 12 signs are the last sentence:

> You who read, say their name, [the name], and **forgive / forget** us.
> Tu che leggi, di' il loro nome, [il nome], e **perdonaci / dimenticaci**.

The last word is a Twin word that nobody can settle, and both readings stop the reader:
- **Forget us** contradicts the rest. Whoever says the name keeps alive the language it belongs to.
- **Forgive us** asks for something the reader has no right to give on behalf of the dead.

Seven translators got this far over the centuries. None could write the sentence down, and none could destroy it. Each of them scraped part of the book, wrote a kinder story over it in the same language, burned their notes and left. That is why nobody can read the language.

| Act | Question the player holds | Answer at the end of the act |
|---|---|---|
| 1 | What does the book say, and why does the count not add up? | There is another text underneath, and it says the opposite. The valley was not empty |
| 2 | Who covered it? | The people who translated it before. The notes in the margins are in the same hands as the happy story, and they all stop at the same point |
| 3 | What did they find there? | The last sentence. Now it is the player's turn |

**Ending.** The player reads the last word one way or the other, then chooses:
- **Write it down.** The name appears, and the whole book stays legible for whoever comes next.
- **Erase it.** The Lexicon goes back to signs, one word at a time, in reverse order. The language ends with the player.

In both cases the count of every leaf finally adds up, because the spare signs have either been read or removed. Two readings and two choices make 4 endings. All of them complete the game, and the other three can be seen afterwards.

### 1.3 The book

| Leaf | Top text (the kind story) | Under-text (the first story) |
|---|---|---|
| 1 | The valley was empty, the river gave bread | The valley was full, people gave bread |
| 2 | The river chose us | They taught us to open the river and to close it |
| 3 | A stranger came once and left at dawn | The stranger was us |
| 4 | The river stayed with us in the dry season | In the dry year we built the wall |
| 5 | The valley, and what we owe it | What they had lent us, item by item |
| 6 | There was bread for everyone | A woman came to ask for water. No one opened |
| 7 | Evenings in the valley | We called down to the houses and no one answered |
| 8 | Our songs | We went down and counted the doors |
| 9 | The children learn every word | We agreed that no child would learn a word |
| 10 | No one is missing | One by one we stopped speaking |
| 11 | The river remembers us | I am the last. Their name exists only in our words |
| 12 | The end, happily | I break the pact. I have left one sign on every leaf |

### 1.4 The clue in the numbers

Every leaf shows two numbers: the signs read, and the signs the pen has counted on the parchment. The second is fixed and true from the first minute. Leaf 1, checked by script on the text in section 6.2:

| Moment | Leaf 1 shows | Still missing |
|---|---|---|
| Every visible word is legible, about minute 8 | 18 of 45 | 27 |
| After the leaf is scraped and read | 32 of 45 | 13 |
| After the note in the margin is read | 44 of 45 | **1** |
| After the choice at the end | 45 of 45 if written, 44 of 44 if erased | 0 |

From act 2 on, leaf after leaf ends up missing exactly 1. The 12 missing signs are the last sentence.

### 1.5 Clue ledger

| Clue | First seen | Explained |
|---|---|---|
| The count of a leaf never adds up | Minute 2 | In part at the first Scrape and in act 2, in full at the end |
| Someone has already translated one word, "river", in the margin | First second | End of act 2: the seventh Hand left it for the next reader |
| A lone sign in the corner of each leaf, like a page number that follows no order | First second | Leaf 12, under-text |
| "Empty" is written as "full" with one more sign | Minute 5 | First Scrape: the valley was full |
| The handwriting changes from leaf to leaf | Leaf 2 | End of act 2: seven Hands wrote the top text |
| "We kept the river" can also be read "we closed the river" | Minute 6 | Leaf 2, under-text |

### 1.6 Story rules

1. A question is open within the first 3 minutes.
2. Every new thing is visible, as an outline or as unread signs, before it can be reached.
3. Each act answers its question and opens a larger one.
4. Story never blocks production. New text appears on the leaf or in a side card, never over the game, and has no timer.
5. Leaves, notes and Lexicon entries stay in the Book and can always be read again, top texts included.
6. A reset never removes a word, a leaf or a note.

### 1.7 Text budget

| Kind | Texts | Act 1 | Act 2 | Act 3 | Limit per text |
|---|---|---|---|---|---|
| Leaf texts (12 top, 12 under) | 24 | 5 | 10 | 9 | 6 lines of 40 characters |
| Lexicon entries, one per word | 60 | 16 | 22 | 22 | 20 words |
| Margin notes (7 Hands, 3 each) | 21 | 0 | 14 | 7 | 35 words |
| Act beats | 6 | 4 | 1 | 1 | 50 words |
| Endings | 4 | – | – | 4 | 80 words |
| **Total counted by the story thresholds** | **115** | 25 | 47 | 43 | |
| Settlement lines (7 settled Twin words, 2 outcomes) | 14 | – | – | – | 20 words |

One playthrough shows 112 of the 115 texts, because it reaches one ending out of 4, and 7 of the 14 settlement lines. The whole set is about 2,900 words per language.

## 2. Players and bots

Game clock: `t = 0` is 08:00 on day 1. "Day N" is a 24-hour block counted from `t = 0`. A **purchase** is one button press that spends a currency, whatever the quantity. Deciphering a word or a margin note is a purchase. Moving a leaf and automatic purchases are not.

| | Active | Optimizer | Idle |
|---|---|---|---|
| Online | 08:00–08:45, 13:00–13:45, 18:30–19:15, 21:30–22:15 (3 h a day) | Same as Active | First 10 min at 08:00, then 2 min at 16:00, 00:00, 08:00, and so on every 8 h |
| Longest gap | 9 h 45 min | 9 h 45 min | 8 h |
| Looks at the shop | Every 5 s | Every 2 s | Every 3 s |
| Traces signs by hand, first 10 min | 4 per second | 6 per second | 4 per second |
| Traces, minutes 10–20 online | 2 per second | 4 per second | Never |
| Traces, first 2 min after a reset | 4 per second | 6 per second | 4 per second |
| Traces, otherwise | Never | Never | Never |
| Reading aloud while online | 80% of the time | 95% of the time | 80% in the first 10 min, then one line per check |

Holding the button traces 4 signs per second, so fast clicking is never needed. The game accepts at most 8.

### 2.1 Purchase rules

- **Active.** Order of preference: a word it can afford, then an upgrade, then the most expensive reader it can afford. It saves only when the next new reader, upgrade or word is less than 45 s away at the current rate.
- **Optimizer.** Always goes for the lowest payback (cost / increase in current output) among everything visible, and waits for it if needed. A word needed to finish an act, or one that does not raise output, is bought when it costs less than 10 minutes of current production.
- **Idle.** Same preferences as Active but never saves, and buys the largest quantity it can once bulk buying is unlocked. It stops when the check ends or when nothing is affordable.

### 2.2 Prestige rules

`M` is the permanent multiplier after the reset divided by the one before it. Each layer has its own `M`. The first reset of a layer happens as soon as it is unlocked, if the session has enough time left.

- **Active.** Resets when `M ≥ 1.5`, there has been no purchase for 60 s, and at least 20 min of the session are left.
- **Optimizer.** Resets when `log(M) / elapsed run time` starts to fall, with at least 20 min of the session left.
- **Idle.** Resets at the start of a check when `M ≥ 1.5`, and spends the rest of the check rebuilding.

### 2.3 Lexicon and Desk rules

| Choice | Active | Optimizer | Idle |
|---|---|---|---|
| Next word | The cheapest one | Best payback, counting every open leaf where it appears | The most expensive one it can afford |
| Open leaves | The most recent ones that are fully legible | The set with the highest projected output over the rest of the run | The ones with the most known words |
| Moving a leaf during a run | When a new leaf becomes fully legible | When the gain repays the cost within the run | Never, only at a reset |
| Twin word | First reading | The reading with the best payback | Second reading |
| Leaf to scrape | Lowest number | The leaf whose under-text brings the best Desk | Highest number |

### 2.4 The bots must differ

At least 20% of the first 200 purchases must differ between Active and Optimizer, position by position, and their completion times must differ by at least 10%. If not, the rules are corrected before any balancing.

## 3. Pacing curve

### 3.1 Time to next purchase

"Target" is the median the economy aims for: missing it raises a warning. "Limit" is pass/fail.

| Stage | Active target | Optimizer target | Limit (both) |
|---|---|---|---|
| Minutes 0–10 | 8–14 s | 8–14 s | 30 s |
| Minutes 10–45 | 20–45 s | 15–45 s | 10 min |
| Minute 45 to first Scrape | 30–90 s | 30–90 s | 10 min |
| Act 2 | 30–120 s | 30–120 s | 10 min |
| Act 3 | 45–180 s | 45–180 s | 10 min |

The 10-minute limit does not apply while a prestige is available. Idle follows the Active values in its first 10 minutes.

**Opening workload.** The opening asks for 4.3 to 7.5 purchases per minute, with a limit of 10 per minute on average over the 10 minutes. Buying ×10 unlocks around minute 15. If the simulation goes over the limit, ×10 moves earlier or early costs go up.

### 3.2 First 10 minutes (all profiles)

| Time | New element | Accepted window |
|---|---|---|
| 0:00 | Leaf 1 in unread signs. One word, "river", glossed in the margin by an unknown hand | Fixed |
| 0:20 | First reader: the Notebook | ≤ 0:30 |
| 1:00 | First word deciphered: "valley" lights up on leaf 1 | 0:40–1:30 |
| 1:40 | Second reader: the Lens | 1:10–2:20 |
| 2:15 | The pen has finished counting: "Read 7 of 45" | 1:45–3:00 |
| 4:00 | Reading aloud | 3:00–5:00 |
| 4:45 | Leaf 2 appears, unread except for the words already known | 3:45–5:45 |
| 5:30 | Third reader: the Copyist. The player is no longer alone | 4:30–6:45 |
| 6:15 | First Twin word: "we kept the river" or "we closed the river" | 5:15–7:30 |
| 8:15 | Leaf 1 fully legible, and still "Read 18 of 45" | 7:00–9:30 |

Two new things are never more than 2 minutes apart: the other words of leaf 1 fill the gaps. Leaf 1 needs 7 words, so by minute 10 the player has read at least 8 texts.

### 3.3 First hour and first day

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| Buy ×10, fourth reader | 15 min (10–20) | 15 min (10–20) | First check (8 h) |
| Leaf 2 fully legible | 20 min (15–30) | 20 min (12–30) | First check (8 h) |
| The Desk: 3 leaves known, 2 can stay open | 25 min (18–40) | 22 min (15–40) | First check (8 h) |
| Leaf 3 fully legible | 33 min (24–45) | 30 min (20–45) | By the second check (16 h) |
| First Scrape | 1 h 05 min online, about 5 h 20 min elapsed (50 min–2 h 10 min online) | 1 h online (45 min–2 h 10 min online) | Third check (24 h) at the latest |
| Scrapes by the end of day 1 | 2–3 | 2–4 | 0–1 |

### 3.4 Prestige and ending

Days elapsed from the start. The window in brackets is pass/fail.

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| First New Edition (end of act 2) | 3.5 (2.5–5) | 2.9 (2–4.5) | 7.5 (5–11) |
| Second New Edition | 5.7 (4.5–8) | 4.8 (3.5–7) | 12.5 (9–18) |
| Third New Edition | 7.5 (6–11) | 6.3 (4.5–9.5) | 17 (12–23) |
| **Last sentence (game complete)** | **9 (7–14)** | **7.5 (6–12)** | **20 (14–28)** |

- **Active:** 9 days are 27 hours online, with a new text every 15 minutes on average. A longer game would need more text or longer silences.
- **Optimizer:** about 17% faster than Active. A larger gap would mean that playing by instinct is punished.
- **Idle:** 20 days are 60 checks and a little over 2 hours of play in total, with almost 2 new texts per check. Below 14 days, playing actively would not matter. Above 28 days, some checks would find nothing to read.

**Scrapes.** Every leaf must be scraped once, so no player finishes with fewer than 12 Scrapes. The Active target is 14: 7 before the first New Edition, then 4 and 3. Each one must be worth it on its own (`M ≥ 1.5`), so that the 12 never feel like a toll.

## 4. Pass/fail thresholds

The script prints a warning when a value is within 20% of its limit.

| ID | Check | Pass |
|---|---|---|
| T1 | Active completes the game | 7–14 days |
| T2 | Optimizer completes the game | 6–12 days, and at least 10% sooner than Active |
| T3 | Idle completes the game | 14–28 days |
| T4 | Unlock and prestige times | Inside every window in 3.2, 3.3 and 3.4 |
| P1 | Time to next purchase, first 10 min, all profiles | ≤ 30 s |
| P2 | Time to next purchase online after that, Active and Optimizer | ≤ 10 min, unless a prestige is available |
| P3 | Purchases per minute, first 10 min | ≤ 10 on average |
| P4 | Idle checks with at least one meaningful decision | 100% |
| P5 | First purchase or reset in every idle check | ≤ 10 s after arrival |
| R1 | Active and Optimizer return to the previous peak after each reset | ≤ 1/3 of the time the previous run took, measured as in 4.1 |
| R2 | The same for Idle | Reported only |
| A1 | Attended output / unattended output, same state, measured as in 4.2 | Active and Optimizer: 1.5–3 in every session, and 2.0–2.4 on average for Active |
| S1 | Longest time online without a new text, Active and Optimizer | ≤ 45 min |
| S2 | Idle checks with at least one new text | ≥ 65%, and never 3 checks in a row without |
| S3 | New texts in the first 10 min, all profiles | ≥ 8 |
| S4 | First question open (the count that does not add up) | ≤ 3 min |
| W1 | Output at the moment a Twin word is settled, right or wrong | Never lower than before |
| W2 | Completion time, always right against always wrong readings | Within 5% |
| C1 | Alternative strategies for each main choice | Finish within 15% of each other, or each wins in a documented context |
| B1 | Bots differ | As in 2.4 |
| L1 | Every leaf text, both languages | Same words in the same quantity, ≤ 6 lines, ≤ 40 characters per line, ≤ 16 words of the Lexicon |
| L2 | Leaf counts | Read signs + 1 = counted signs, on all 12 leaves, once everything is read |
| X1 | ±20% on key parameters | T, P, R, A, S and W still pass, or the safe range is documented |

A **meaningful decision** is a worthwhile prestige (`M ≥ 1.5`), a newly unlocked choice (a Twin word, a new leaf for the Desk, a Hand to follow), or purchases in that check that raise output by at least 10% in total.

### 4.1 How the return to peak is measured

The peak is the highest output of the previous run: for a Scrape, the previous Scrape run; for a New Edition, the whole previous edition.

**The judged measure is time online**, because it is what the player feels. In elapsed time, a previous run with a night in it looks very long, so almost any new run would pass.

Time online has the opposite blind spot: if a night falls during the recovery, the return looks instant. So a recovery that is not finished within the session where the reset happened is judged on **elapsed** time instead. The report always lists both numbers for every reset and marks which one was judged.

### 4.2 How the active/idle ratio is measured

In the first minutes tracing by hand is almost all the output, so the ratio has no useful meaning. **A1 starts at minute 20 of online time** and skips the first 3 minutes after every reset. From minute 20 on, tracing gives at most 10% of unattended output, and phase 3 must respect this limit.

The ratio is averaged over each session, not read at a single instant, because reading aloud is either on or off.

## 5. Core loop

1. Signs come from tracing by hand at first, then from readers.
2. Signs buy more readers, upgrades and **words**.
3. A word becomes legible on every leaf where it appears. It makes the words around it cheaper, and gives its bonus if it is on the Desk.
4. A fully legible leaf tells a piece of the story and becomes a stronger choice for the Desk.
5. Finishing a set of leaves ends the act and unlocks a prestige.
6. A Scrape removes the top text of one leaf and starts the counting again. What is known stays known, and the next run is faster and has a different Desk.

### 5.1 Resources

| Resource | Source | Spent on | Lost in |
|---|---|---|---|
| Signs | Tracing and readers | Readers, upgrades, words, moving leaves | Scrape, New Edition |
| Vellum | Scrape: clean parchment | Permanent upgrades of the scriptorium (layer 1) | New Edition |
| Notes | New Edition | Permanent upgrades of the method (layer 2) | Never |

Words, leaves and margin notes are knowledge, not currency. They are never lost.

### 5.2 Readers

| # | Reader | Available from |
|---|---|---|
| 1 | Notebook | Start |
| 2 | Lens | Act 1 |
| 3 | Copyist | Act 1 |
| 4 | Collator: compares two leaves | Act 1 |
| 5 | Concordance: lists every place where a sign appears | Act 1 |
| 6 | Rubricator | Act 1, shortly before the first Scrape |
| 7 | Raking Lamp: shows the grooves of erased ink | After the first Scrape |
| 8 | Correspondents: scholars who answer by letter | Later in act 2 |
| 9 | School | After the first New Edition |
| 10 | Press | After the second New Edition |

The next reader is always visible as an outline. Readers are lost at every reset because their work is counting, and a scraped page has to be counted again.

### 5.3 Deciphering words

The Lexicon works like a crossword: what is already known around a word makes it easier to read.

- **Candidates.** The player can work on any unread word of an available leaf. The interface puts 2 to 4 of them forward.
- **Context.** The price in Signs falls as more words around it are known. It is highest on a leaf where nothing is legible and lowest when the word is the last gap in a line.
- **Reach.** Before paying, the player sees how many places on how many leaves the word will light up, and which family its bonus belongs to. The meaning stays hidden.
- **The choice.** A frequent word lights up many leaves and makes many others cheaper. A rare word finishes a leaf. A word of the right family strengthens the current Desk.

**Margin notes** work the same way. When the under-text of a leaf is fully legible, its notes can be read one at a time, each for a price in Signs. They give no bonus, but act 2 cannot end without the first 14.

Every word appears on at least 2 texts of the book. Words cost more as the game goes on and are never reset, so they are the long-term goal of every run.

### 5.4 The Desk

If every known word were always active, deciphering would be only a matter of order. So **only the words on the open leaves give their bonus**.

- The Desk holds 2 leaves in act 1. New Editions raise it to 3, 4 and 5, out of 12.
- A word counts once for every open leaf where it appears. Leaves that share words build a deep, narrow bonus. Leaves with different words build a broad one.
- A fully legible leaf strengthens its own words, by an amount defined in phase 4.
- Leaves can be moved at any time, for the price of 5 minutes of current unattended production. Filling an empty place is free, and so is the whole Desk at a reset.
- **No word has an effect that depends on being online or offline.** So nobody has to rearrange the Desk before going to bed, and no Desk can break A1.

| Family of meaning | Bonus | Favours |
|---|---|---|
| Water and bread | Output of all readers | Long runs |
| People | Output of one group of readers, stronger | A focused scriptorium |
| Work and trade | Readers cost less | The start of a run |
| Speech | Words cost less | Discovery |
| Endings | More Vellum at the next Scrape | Prestige |

**The trade-off of scraping.** Once a leaf is scraped, the Desk uses its under-text. The words of its top text no longer count on that leaf. A New Edition lets the player lay each scraped leaf on either side again.

### 5.5 Twin words

A Twin word has two readings, and the player picks one when the word is deciphered. Each reading belongs to a different family, so each one has a different and real advantage. The word itself never warns that one reading may fall.

Later an under-text settles the question:

| Outcome | Bonus | Story |
|---|---|---|
| The reading held | The chosen reading rises from 100% to 150% | A line in the Lexicon confirms it |
| The reading was wrong | The chosen reading stays at 100%, and the other reading is added at 50% | Every leaf changes to the other reading. The player's own stays in the margin, in their hand, next to the seven others |

Both outcomes add the same amount and neither takes anything away. A wrong reading gives a broader bonus, a right one a deeper bonus. Thresholds W1 and W2 check this. If one is always better in the simulation, the two percentages are corrected in phase 4.

| # | English | Italian | Met on | Settled by | Holds |
|---|---|---|---|---|---|
| 1 | kept / closed | custodimmo / chiudemmo | Leaf 1, top | Leaf 2, under | closed |
| 2 | guest / enemy | ospite / nemico | Leaf 3, top | Leaf 3, under | guest |
| 3 | summer / drought | estate / siccità | Leaf 4, top | Leaf 4, under | drought |
| 4 | gift / debt | dono / debito | Leaf 5, top | Leaf 5, under | debt |
| 5 | sister / neighbour | sorella / vicina | Leaf 6, top | Leaf 6, under | sister |
| 6 | rest / silence | riposo / silenzio | Leaf 7, top | Leaf 7, under | silence |
| 7 | teach / warn | insegnare / avvertire | Leaf 9, top | Leaf 9, under | teach |
| 8 | forgive / forget | perdonare / dimenticare | Last sentence | Never | Both |

The right reading is not always the darker one, so the player cannot win by suspicion alone. The first question is settled within the first few Scrapes, so the player learns early that a mistake costs nothing.

### 5.6 Reading aloud (active play)

The player taps a line on an open leaf and the scriptorium follows it. While the line lasts, output is **2.5 times** higher, and the words on that line count twice for their bonus.

- A line lasts about 30 s in act 1, 60 s in act 2 and 120 s in act 3. A line just read rests until two others have been read.
- When no line is being read, production runs at its normal rate and nothing is lost.
- The two effects together never go over ×3.

| Time spent reading aloud | Attended / unattended |
|---|---|
| 100% | 2.5 |
| 95% (Optimizer) | 2.43 |
| 80% (Active) | 2.2 |
| 50% (distracted) | 1.75 |
| 34% | 1.5 |

**Why 2.2.** It sits in the middle of the 1.5–3 band, and the band holds even for a player who misses half of the lines. The table leaves out the doubled words, which can only raise the ratio, up to ×3. At 2.2, 3 hours online add 3.6 hours of production to a 24-hour day (+15%). The main advantage of active play is buying, choosing and scraping more often.

Reading aloud is never automated. It also makes the player look at the text again just after it has changed.

### 5.7 Upgrades

| Kind | What it does | Unlocked by |
|---|---|---|
| Reader upgrade | Multiplies one reader | Owning a number of that reader |
| Method | Links two readers, so that one strengthens the other | Finishing a leaf |
| Tracing upgrade | More signs per second by hand, act 1 only | Number of signs traced |
| Voice upgrade | Longer lines | Acts |

## 6. Text system

### 6.1 Building the texts in two languages

Words are not replaced one by one inside a sentence. Each leaf is written twice, as a natural sentence in Italian and in English, and every piece of the sentence is tied to a word of the Lexicon.

1. A **piece** carries everything that depends on its word: article, preposition, plural, verb ending, punctuation. "ci diede" and "ci diedero" are both pieces of *give*.
2. Every piece belongs to a word. There is no free text on a leaf, so a leaf with no known words shows only signs.
3. The same leaf uses the same words, the same number of times, in both languages. The order may differ.
4. The length in signs belongs to the word, so counts are the same in both languages.
5. A Twin word has two forms per piece. In Italian the two readings have the same gender and number, or are verbs, so no other piece has to change.
6. The interface language can be changed at any time, and only the pieces change.

Margin notes, Lexicon entries, beats and endings are ordinary text in each language. A margin note opens as a whole, but it is written in the lost script, so its signs count for the leaf.

### 6.2 Sample: leaf 1, complete

Each bracket is a piece, with its word and its length in signs. This sample passes L1 and L2 in both languages, checked by script.

**Top text** (9 pieces, 8 words, 18 signs)

| | Piece 1 | Piece 2 | Piece 3 |
|---|---|---|---|
| Word | come (2) | valley (3) | empty (2) |
| EN | When we came, | the valley | was empty. |
| IT | Quando arrivammo, | la valle | era vuota. |
| Word | river (2) | give (1) | bread (2) |
| EN | The river | gave us | bread, |
| IT | Il fiume | ci diede | il pane, |
| Word | year (1) | keep / close (3) | river (2) |
| EN | and every year | we kept / we closed | the river. |
| IT | e ogni anno | custodimmo / chiudemmo | il fiume. |

**Under-text** (8 pieces, 8 words, 14 signs)

| | Piece 1 | Piece 2 | Piece 3 |
|---|---|---|---|
| Word | come (2) | valley (3) | full (1) |
| EN | When we came, | the valley | was full. |
| IT | Quando arrivammo, | la valle | era piena. |
| Word | house (2) | below (2) | |
| EN | There were houses | below us, | |
| IT | C'erano case | sotto di noi, | |
| Word | they (1) | give (1) | bread (2) |
| EN | and they | gave us | bread. |
| IT | e loro | ci diedero | il pane. |

**Margin note, first Hand** (12 signs: read 2, close 3, write 2, keep 3, word 2)

- EN: I read "closed". I wrote "kept". It is the same word.
- IT: Ho letto "chiudemmo". Ho scritto "custodimmo". È la stessa parola.

**Count:** 18 + 14 + 12 + 1 spare sign = 45.

**How it looks after two words** (*river* and *valley* known, `•` is an unread sign):

> •• the valley ••
> The river • ••
> • ••• the river.

The last sentence follows the same rules: read 2, say 1, name 2, they 1, the name itself 3, forgive / forget 3. That makes 12 signs, one per leaf. The name is the same in both languages. It is chosen in phase 4, after checking that it belongs to no real people or place.

### 6.3 Reading on a phone

- **Maximum length:** 6 lines of 40 characters per leaf, about 45 words. At 18 px a 40-character line of ordinary prose measured 316 px, and a 375 px phone leaves 343 px. This was measured with DejaVu Serif, a wide fallback font. Charter and Georgia still have to be checked on a real phone.
- Lines are written as lines, so they do not wrap at 375 px. On narrower screens a line may wrap once.
- The leaf takes its final height from the start, so nothing jumps when a word appears.
- **A word just translated** fades from signs to letters in 0.4 s, in all its places at once. It stays underlined until the next word is deciphered. A line above the leaf says how far it reached, for example "valley: 5 places on 3 leaves", and leaves that changed get a mark on their tab.
- With `prefers-reduced-motion` the change is immediate and the underline stays.
- Signs are drawn shapes inside the page, with no font to download. A screen reader hears "unread word, 3 signs".

## 7. Prestige layers

Two layers and a final act. A third layer would add another set of permanent upgrades but no new question, so the last sentence takes its place.

| | Layer 1: Scrape | Layer 2: New Edition | Final act: The Last Sentence |
|---|---|---|---|
| Role | Show what is underneath, rebuild faster | Start the work again with someone else's method | End the story |
| Unlocked by | Top texts of leaves 1–5 fully legible | Under-texts of leaves 1–6 and 14 margin notes read | All 24 texts read, after the third New Edition |
| Gives | Vellum | Notes | One of 4 endings |
| New beyond speed | One under-text of the player's choice, a different Desk | A larger Desk, leaves can be turned back, a Hand to follow | The last Twin word and the final choice |
| Choice inside the layer | Which leaf to scrape: its top words leave the Desk | Which Hand to follow for the whole edition, out of 3 offered | Write or erase |
| First time, Active | Day 1 | Day 3.5 | Day 9 |
| Times, Active | About 14 | 3 | 1 |

- A leaf can be scraped only when its top text is fully legible. The first Scrape always takes leaf 1. From the second on, the player chooses among the legible leaves.
- Leaves 7–12 belong to a second gathering, bound separately, and can be scraped only after the first New Edition. So act 2 always uncovers leaves 1–6, in the order the player prefers.
- A Scrape with no leaf left to uncover gives Vellum only.
- Each of the 7 Hands has a rule of its own. A player follows 3 of them in one game. The rules come in phase 4.

Formulas and currencies are defined in phase 4.

## 8. What the player does, from active to idle

| Stage | Main activity | Attention asked | What becomes automatic |
|---|---|---|---|
| Minutes 0–10 | Tracing, buying every 8–14 s, first words | Constant | Nothing |
| Minutes 10–60 | Buying, choosing words, first Desk, reading aloud | High | Tracing stops mattering |
| Rest of act 1 | Finishing leaves 4 and 5 | Medium | Buying ×10 |
| Act 2 | Choosing which leaf to scrape and which words to complete | Medium, in short sessions | The scriptorium buys the cheapest readers |
| Act 3 | Choosing a Hand, building Desks of 4 or 5 leaves | Low, few decisions with large effects | The scriptorium buys every reader except the three highest |
| Last sentence | One reading, one choice | One decision | Everything |

**How the shift works.** Three things change together: tracing fades within 20 minutes, lines last longer and need fewer taps, and the scriptorium takes over the cheapest purchases. Offline production is meant to equal unattended online production, because being present already pays through reading aloud. The method and the cap are defined in phase 3, and the cap must be longer than the 9 h 45 min gap of the Active player.

**What an idle check looks like.** The player arrives with 8 hours of Signs, deciphers one or more words and sees them appear on the leaves, buys readers in bulk, taps one line and leaves.

## 9. Platform

- **Desktop:** the open leaves in the centre, readers and upgrades on the right, Lexicon and Book on the left.
- **Mobile:** one leaf at a time on top, with tabs for the others. Readers, words and Book below. Every action works with one thumb, and holding replaces fast tapping.
- Text contrast is at least 4.5:1. The underline, not colour alone, marks a new word.
- The economy has no random elements.

## 10. What makes it different

### 10.1 From the author's other games

| Game | Its mechanics | Palimpsest |
|---|---|---|
| Orogeny | Buried layers in order, bonuses between neighbours, a flood charged by clicks, climate per run | Words appear on many leaves at once and nothing is stacked. Reading aloud has nothing to charge: the player picks a line |
| Before Dawn | One target revealed over time, a needle to re-centre, few places kept lit per run, a counter that absorbs output | Words are bought, and context sets the price. The Desk can change during a run and rewards overlap. The odd number is a fixed count that takes nothing away |
| Night Exchange | Lines whose bonus grows until they are closed, a queue that empties at the end | Nothing grows by waiting. The count is solved in three steps |

The nearest point is the limit on what is active, shared by the Desk and the Kept Lights of Before Dawn. The difference to protect in phase 4 is overlap: the value of a leaf depends on the other open leaves.

### 10.2 From published games

None of these games was played. Their itch.io pages refuse automated reading (error 403), so this comparison rests on search results only and **has to be checked by hand**.

| Game | What search results say | What Palimpsest does differently |
|---|---|---|
| [Entropy](https://crowcawnut.itch.io/entropy), the closest in theme | Glyphs come in passively, Ink unlocks journal entries, each entry gives a permanent upgrade and some lore. A prestige called Unmaking was planned | There, an entry is unlocked whole. Here, the unit is the word: it lights up on many leaves, makes its neighbours cheaper and counts only on the Desk. There are also two readings, two layers of text, and a count the player can check |
| [The Arcane Tome](https://tarunia-game-hub.itch.io/the-arcane-tome) | The player fills pages by moving the mouse, binds books, hires scribes and receives visitors in a library | There, text is produced as goods. Here, there is one book of 12 leaves and the player reads it |
| [The Infinite Library](https://endpaperdev.itch.io/infinite-library), found during this phase | Words become pages, then books with a genre. Labels and records change between prestiges. The full game lists a Scriptorium | It shares the idea of telling the story through prestige. There, the player writes and the interface changes. Here, the text is fixed and the player's understanding changes |

A search for incremental games about deciphering a language found none. The decipherment games it found (Heaven's Vault, Chants of Sennaar, Epigraph) are adventures or puzzle games. This is a quick search, not proof.

**To avoid,** so as not to come close to these games: Ink as a currency, journal entries bought whole, the player as librarian, an interface that breaks the fourth wall.

## 11. Sources

| Source | Status | Used for |
|---|---|---|
| Pecorella, [The Math of Idle Games, Part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) | Read in this session | Geometric cost, closed form for bulk buying, multipliers at thresholds that change which generator leads (phase 3) |
| Pecorella, [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii) | Read in this session | Generators that produce generators. Considered, not adopted so far |
| Pecorella, [Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Read in this session | Fractional-power prestige formulas, lifetime against per-run currency (phase 4) |
| Kittens Game, [buildings.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js) | Read in this session | Order of magnitude for `r`: 29 of the 44 `priceRatio` values are 1.15, and the others go from 1.10 to 2.5 (phase 3) |
| Inkle on [the language of Heaven's Vault](https://www.gamedeveloper.com/design/how-inkle-developed-its-own-ancient-language-for-i-heaven-s-vault-i-) | Read in this session | Precedent for Twin words: a translation can be wrong, there is no fail state, and it feeds the story |

## 12. Open points for the next phases

- **Leaf texts move to phase 4.** The bonus of a word depends on which leaves contain it, so the simulation needs the real texts. All 24 leaves will be written in both languages in phase 4. Margin notes, Lexicon entries and endings can be written during development, within the limits in 1.7.
- **The 12 Scrapes are a fixed floor.** They keep the pace of the story steady, but they could feel like a toll for the Idle player. Phase 5 must report the `M` of each one.
- **Act 3 is the thinnest part.** Active has about 16 hours online for 40 texts, one every 25 minutes. S1 is the threshold most at risk.
