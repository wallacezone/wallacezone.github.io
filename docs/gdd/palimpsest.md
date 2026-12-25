# Palimpsest: Game Design Document

Working title. Status: **Phase 5 of 6, full simulation (awaiting approval)**.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, story, core loop | Approved |
| 3 | Economy: formulas, constants, tick, offline | Approved |
| 4 | Progression, prestige, gimmick numbers, all leaf texts, ending | Approved |
| 5 | Full simulation, strategies, sensitivity | Awaiting approval |
| 6 | Final review, limits and playtest hypotheses | Not started |

Times and thresholds in sections 3 and 4 are **design targets**, set before the formulas and approved in phase 2. They change only with the owner's consent. Section 11 holds the economy, section 12 the prestige layers and the results on the whole game, section 13 the complete text of the book. What changed from one phase to the next is listed in 11.10, 12.13 and 12.14.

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

> You who read, say their name, Nevori, **and forgive us / and forget us.**
>
> Tu che leggi, di’ il loro nome, Nevori, **e perdonaci / e dimenticaci.**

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
| "Empty" is written as "full" with one more sign | Minute 4 | First Scrape: the valley was full |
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
| Leaf texts (12 top, 12 under) | 24 | 5 | 9 | 10 | 6 lines of 40 characters |
| Lexicon entries, one per word | 60 | 16 | 22 | 22 | 20 words |
| Margin notes (7 Hands, 3 each) | 21 | 0 | 14 | 7 | 35 words |
| Act beats | 6 | 4 | 1 | 1 | 50 words |
| Endings | 4 | – | – | 4 | 80 words |
| **Total counted by the story thresholds** | **115** | 25 | 46 | 44 | |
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

- **Active.** Order of preference: a word it can afford, then an upgrade, then the most expensive reader it can afford. It saves only when the next new reader, upgrade or word is less than 45 s away at the current rate (10 s in the first 10 minutes). Once ×10 is unlocked, it buys ten at a time any reader it owns at least 10 of, and goes back to single units after 60 s without a purchase. A margin note counts as a word. From act 2 on it buys as many units as it can when that is at least 20, and uses the button that buys every upgrade it can afford.
- **Optimizer.** Always goes for the lowest payback (cost / increase in current output) among everything visible, and waits for it if needed. A word needed to finish an act, or one that does not raise output, is bought when it costs less than 10 minutes of current production or less than half of the Signs held. After minute 10 it saves for the next word when that is less than 120 s away. From act 2 on, after 60 s without a purchase it stops waiting for the best payback and buys a reader that costs up to 10% of its Signs, after 5 minutes any reader it can afford. From act 2 on it buys packs of 10 or more, never worth more than a minute of output or 1% of its Signs.
- **Idle.** Plays the first 10 minutes like Active. In a check it has the same preferences but never saves, and buys the largest quantity it can once bulk buying is unlocked. It stops when the check ends or when nothing is affordable.

After minute 10, Active and Optimizer ignore readers that raise output by less than 1%: a player does not feel them. From act 2 on they still buy one when it costs less than 1% of the Signs they hold.

### 2.2 Prestige rules

`M` is the permanent multiplier after the reset divided by the one before it. Each layer has its own `M`. The first reset of a layer happens as soon as it is unlocked, if the session has enough time left.

- **Active.** Resets when the game allows it (12.2), there has been no purchase for 60 s, and at least 20 min of the session are left.
- **Optimizer.** Resets when `log(M) / elapsed run time` starts to fall, with at least 20 min of the session left. For the second and third New Edition it waits for 40 min, to start with a whole session ahead.
- **Idle.** Resets at the start of a check as soon as it can, and spends the rest of the check rebuilding.
- **All three.** When no leaf is left to uncover, they scrape only for `M ≥ 3`. While a New Edition is within reach but gives less than ×1.5, they go on scraping.

| Choice | Active | Optimizer | Idle |
|---|---|---|---|
| Hand to follow | The first offered | The second | The third |
| Vellum and Notes | The cheapest level | The cheapest level | The cheapest level |

Section 12.9 replaces these rules, and those in 2.3, one at a time to compare the alternatives.

### 2.3 Lexicon and Desk rules

| Choice | Active | Optimizer | Idle |
|---|---|---|---|
| Next word | The cheapest one | Best payback, counting every open leaf where it appears | The most expensive one it can afford |
| Open leaves | The most recent ones that are fully legible, under-texts first | The set with the highest projected output over the rest of the run | The ones with the most known words |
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
| 2:15 | The pen has finished counting: "Read 9 of 45" | 1:45–3:00 |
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

**Scrapes.** Every leaf must be scraped once, so no player finishes with fewer than 12 Scrapes. The target for Active was 14: 7 before the first New Edition, then 4 and 3. In the simulation it is 16: 6, 4, 3 and 3 after the third. Each one must be worth it on its own (`M ≥ 1.5`), so that the 12 never feel like a toll. The lowest `M` measured is 1.74.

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

- **Candidates.** On leaf 1 the words are put forward one at a time, as a tutorial: valley, come, empty, year, keep / close, give, bread. From leaf 2 on, the player can work on any unread word of an available leaf.
- **Context.** The price in Signs falls as more words around it are known. It is highest on a leaf where nothing is legible and lowest when the word is the last gap in a line.
- **Reach.** Before paying, the player sees how many places on how many leaves the word will light up, and which family its bonus belongs to. The meaning stays hidden.
- **The choice.** A frequent word lights up many leaves and makes many others cheaper. A rare word finishes a leaf. A word of the right family strengthens the current Desk.

**Margin notes** work the same way. When the under-text of a leaf is fully legible, its notes can be read one at a time, each for a price in Signs. They share one price ladder with the words, and act 2 cannot end without the first 14.

Every word appears on at least 2 texts of the book. Words cost more as the game goes on and are never reset, so they are the long-term goal of every run.

**From act 2 on, two rules tie reading and output together:**
- Every text read, word or margin note, raises all output by 10% for good, wherever it is. So a text is always a purchase the player feels.
- **Listening.** Every minute read aloud since the last text lowers the price of the next one by 27%, and after 20 minutes faster and faster. Quiet minutes, online or away, count 7% as much. The discount starts again with every text. So reading aloud does not only produce: it makes the next word readable, and no player can stay stuck in front of a price (12.5).

### 5.4 The Desk

If every known word were always active, deciphering would be only a matter of order. So **only the words on the open leaves give their bonus**.

- The Desk holds 2 leaves in act 1. New Editions raise it to 3, 4 and 5, out of 12.
- A word counts once for every open leaf where it appears. Leaves that share words build a deep, narrow bonus. Leaves with different words build a broad one.
- A fully legible leaf strengthens its own words, and an under-text weighs 2.4 times a top text (11.5). So every Scrape gives the Desk something better, not only something different.
- Many words of the same family on the Desk give less and less (11.5). Without this limit, in a test on day 4, one stack of Water words was worth 4.7 times the Desk of the newest texts.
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

Both outcomes add the same amount and neither takes anything away. A wrong reading gives a broader bonus, a right one a deeper bonus. Thresholds W1 and W2 check this. On the whole game, always taking the first reading and always taking the second end 3% apart (12.9).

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

The player taps a fully legible line on an open leaf and the scriptorium follows it. While the line lasts, output is **2.25 times** higher, and the words on that line that raise output count twice.

- A line lasts 30 s in act 1, 60 s in act 2 and 120 s in act 3.
- A line just read rests until two others have been read. If fewer than three lines are legible, it rests until the others have been read.
- When no line is being read, production runs at its normal rate and nothing is lost.
- The two effects together never go over ×2.75.

| Time spent reading aloud | Attended / unattended, from no doubled word to the cap |
|---|---|
| 100% | 2.25–2.75 |
| 95% (Optimizer) | 2.19–2.66 |
| 80% (Active) | 2.0–2.4 |
| 50% (distracted) | 1.63–1.88 |
| 40% | 1.5–1.7 |

**Why about 2.2 for Active.** It sits in the middle of the 1.5–3 band, and the band holds even for a player who misses half of the lines. In the simulated first run the average is 2.25, on the whole game 2.17. At 2.2, 3 hours online add 3.6 hours of production to a 24-hour day (+15%). The main advantage of active play is buying, choosing and scraping more often.

Reading aloud is never automated. It also makes the player look at the text again just after it has changed.

### 5.7 Upgrades

| Kind | What it does | Unlocked by |
|---|---|---|
| Reader upgrade | Doubles one reader | Owning a number of that reader |
| Method | Links two readers, so that one strengthens the other | Finishing a leaf |
| Tracing upgrade | Doubles the signs traced by hand. There is only one | 100 signs traced |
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

The last sentence follows the same rules: read 2, say 1, name 2, they 1, the name itself 3, forgive / forget 3. That makes 12 signs, one per leaf. The name is the same in both languages: **Nevori**. A web search made in phase 4 found no people, language or place with this name. The closest are the Newar people and their language, Newari, and Neve'ei, a language of Vanuatu. A native speaker's check is still advisable before publication.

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
| Unlocked by | Top texts of leaves 1–5 fully legible | Under-texts of leaves 1–6 and 14 margin notes read | All 24 texts and 21 notes read, after the third New Edition |
| Gives | Vellum | Notes | One of 4 endings |
| New beyond speed | One under-text of the player's choice, a different Desk, automatic hiring | A larger Desk, leaves can be turned back, a Hand to follow, a new reader | The last Twin word and the final choice |
| Choice inside the layer | Which leaf to scrape, and what to buy with Vellum | Which Hand to follow for the whole edition, out of 3 offered, and what to buy with Notes | Write or erase |
| First time, Active | Day 1, after 70 minutes online | Day 3.4 | Day 8.2 |
| Times, Active | 16 | 3 | 1 |

- A leaf can be scraped only when its top text is fully legible. The first Scrape always takes leaf 1. From the second on, the player chooses among the legible leaves.
- Leaves 7–12 belong to a second gathering, bound separately. They can be scraped only after the first New Edition: up to leaf 8, then 11, then 12. So act 2 always uncovers leaves 1–6, in the order the player prefers.
- A Scrape with no leaf left to uncover gives Vellum only.

Formulas, numbers and results are in section 12.

## 8. What the player does, from active to idle

| Stage | Main activity | Attention asked | What becomes automatic |
|---|---|---|---|
| Minutes 0–10 | Tracing, buying every 8–14 s, first words | Constant | Nothing |
| Minutes 10–60 | Buying, choosing words, first Desk, reading aloud | High | Tracing stops mattering |
| Rest of act 1 | Finishing leaves 4 and 5 | Medium | Buying ×10 |
| Act 2 | Choosing which leaf to scrape and which words to complete | Medium, in short sessions | The scriptorium buys the cheapest readers |
| Act 3 | Choosing a Hand, building Desks of 3 to 5 leaves | Low, few decisions with large effects | The scriptorium buys every reader except the three highest, and their upgrades |
| Last sentence | One reading, one choice | One decision | Everything |

**How the shift works.** Three things change together: tracing fades within 20 minutes, lines last longer and need fewer taps, and the scriptorium takes over the cheapest purchases. Offline production is meant to equal unattended online production, because being present already pays through reading aloud. The offline method and the cap are in 11.7, automatic purchases in 12.6.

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
| Orogeny | Buried layers in order, bonuses between neighbours, a flood charged by clicks, climate per run | Words appear on many leaves at once and nothing is stacked. Reading aloud has nothing to charge and release: the player picks a line, and it works at once |
| Before Dawn | One target revealed over time, a needle to re-centre, few places kept lit per run, a counter that absorbs output | Words are bought, and context sets the price. The Desk can change during a run and rewards overlap. The odd number is a fixed count that takes nothing away |
| Night Exchange | Lines whose bonus grows until they are closed, a queue that empties at the end | The only thing that moves with time is the price of the next text. It only falls, and buying early loses nothing, so there is no moment to guess. The count is solved in three steps |

The nearest point is the limit on what is active, shared by the Desk and the Kept Lights of Before Dawn. The difference is overlap: the same word counts on every open leaf that has it, so the value of a leaf depends on the others.

### 10.2 From published games

None of these games was played. Their itch.io pages refuse automated reading (error 403), so this comparison rests on search results only and **has to be checked by hand**.

| Game | What search results say | What Palimpsest does differently |
|---|---|---|
| [Entropy](https://crowcawnut.itch.io/entropy), the closest in theme | Glyphs come in passively, Ink unlocks journal entries, each entry gives a permanent upgrade and some lore. A prestige called Unmaking was planned | There, an entry is unlocked whole. Here, the unit is the word: it lights up on many leaves, makes its neighbours cheaper and counts only on the Desk. There are also two readings, two layers of text, and a count the player can check |
| [The Arcane Tome](https://tarunia-game-hub.itch.io/the-arcane-tome) | The player fills pages by moving the mouse, binds books, hires scribes and receives visitors in a library | There, text is produced as goods. Here, there is one book of 12 leaves and the player reads it |
| [The Infinite Library](https://endpaperdev.itch.io/infinite-library), found during this phase | Words become pages, then books with a genre. Labels and records change between prestiges. The full game lists a Scriptorium | It shares the idea of telling the story through prestige. There, the player writes and the interface changes. Here, the text is fixed and the player's understanding changes |

A search for incremental games about deciphering a language found none. The decipherment games it found (Heaven's Vault, Chants of Sennaar, Epigraph) are adventures or puzzle games. This is a quick search, not proof.

**To avoid,** so as not to come close to these games: Ink as a currency, journal entries bought whole, the player as librarian, an interface that breaks the fourth wall.

## 11. Economy

Everything here is in code, in one place: `sim/palimpsest/data.mjs` holds the constants, `sim/palimpsest/core.mjs` the formulas. The core has no screen, clock or randomness, so the game can import it as it is.

| Command | Result |
|---|---|
| `node sim/palimpsest/run.mjs` | Simulates the first run and the whole game for the 3 profiles, checks the thresholds, compares 80 alternatives of the main choices, moves every important constant by up to ±20%. Writes 3 reports, 3 charts and the CSV files in `sim/palimpsest/out/`. It takes about 2 minutes and a half on 4 cores |
| `node sim/palimpsest/run.mjs --fast` | The same without the sensitivity analysis: about 15 s |
| `node --test sim/palimpsest/core.test.mjs` | 18 tests on formulas, offline, prestige and texts |

| File in `sim/palimpsest/out/` | Content |
|---|---|
| `first-run.md`, `game.md`, `sensitivity.md` | Results and pass/fail checks |
| `*-series.csv` | One row per minute (every 10 s in the first run): time, Signs, output, words, readers, Vellum, Notes, time since the last purchase, events |
| `*-purchases.csv` | Every purchase, with the seconds online since the one before (`gap`) |
| `*-resets.csv` | Every Scrape and New Edition |
| `chart-*.svg` | Output, texts read, longest waits |

The texts are in `sim/palimpsest/texts.mjs`.

### 11.1 Constants

| Constant | Value | Meaning |
|---|---|---|
| `TICK` | 0.25 s | Fixed step of the game loop |
| `OFFLINE_CAP` | 24 h | Longest absence that produces |
| `OFFLINE_EFF` | 1 | Offline output / unattended online output |
| `TRACE_HOLD`, `TRACE_MAX` | 4, 8 per second | Traces while holding, most traces accepted |
| `TRACE_VALUE` | 1 Sign | Value of a trace before the upgrade |
| `READER_R` | 1.16 | Price growth per unit, all readers |
| `MILESTONES`, `MILESTONE_MULT` | 20, 40, 80, 120, 160, 200, then every 50 up to 400; ×2 | Free doubling of a reader |
| `UPGRADE_AT`, `UPGRADE_MULT` | 10, 30, 60, 100, 140, 180, 225, 275, 325, 375; ×2 | Paid doubling of a reader |
| `UPGRADE_COST` | 1 | Price of an upgrade, in units at that count |
| `BULK_AT_READER` | Collator | The first unit of this reader unlocks buying ×10 and the most possible |
| Tracing upgrade | 110 Signs, after 100 traced; ×2 | There is only one |
| Methods | +2% per unit, 10 times the first unit of the reader that gains | Effect and price (11.3) |
| `WORD_BASE`, `WORD_A`, `WORD_B` | 50, 1.84, 1.11 | Price of words (11.4) |
| `WORD_CTX` | 3.1 | Price factor of a word with nothing known around it |
| `READ_MULT`, `READ_CAP` | 2.25, 2.75 | Reading aloud, alone and with doubled words |
| `LINE_SECONDS` | 30, 60, 120 s | Length of a line in acts 1, 2, 3 |
| `DESK_SLOTS` | 2, 3, 4, 5 | Places on the Desk after 0, 1, 2, 3 New Editions |
| `LEGIBLE_EXP` | 1.25 | Weight of the words of a fully legible leaf |
| `UNDER_WEIGHT` | 2.4 | Weight of the words of an under-text |
| `MOVE_SECONDS` | 300 s | Price of moving a leaf, in unattended output |
| Bonus of a word, by family | ×1.10 output of all readers, ×1.35 one reader, ×0.94 price of readers, ×0.90 price of texts, ×1.10 Vellum | In the order of 5.4 |
| Full weight of a family (`soft`) | 14, 3, 8, 8, 12 | Same order. Above it, the weight grows by a logarithm (11.5) |
| `WORD_STAGES` | 36 texts: 9.68, 0.936<br>11 texts: 33, 0.795<br>11 texts: 21.3, 0.762<br>7 texts: 2.23, 1 | Price of texts from the 17th on: first growth `a`, change of the growth `b` (12.5) |
| `NOTE_SIGNS` | 12 | Signs of a margin note with a length factor of 1 |
| `TEXT_BONUS` | 1.10 | Output, for every text read from the 17th on |
| `HEARD`, `HEARD_TURN`, `HEARD_QUIET` | 0.73 per minute, 20 minutes, 0.07 | Listening: price of the next text, when the discount speeds up, weight of quiet time (12.5) |
| `AUTO_SHARE` | 1% | Largest part of the Signs held that an automatic purchase may cost |
| `AUTO_ACT2`, `AUTO_KEEP` | 3, 3 | Readers hired automatically in act 2, highest readers left to the player in act 3 |
| `VELLUM_K`, `VELLUM_EXP` | 20, 0.1792 | Vellum formula (12.2) |
| `VELLUM_BASE` | 1e11, 1e18, 1e24, 6e29 | Signs that give 20 Vellum, after 0, 1, 2, 3 New Editions |
| `VELLUM_BONUS` | 0.10 | Output for every Vellum earned in the edition |
| `SCRAPE_MIN`, `SCRAPE_SHEETS`, `SCRAPE_TEXTS` | ×2, 50, 1 | What a Scrape needs from the second on (12.2) |
| `SCRAPE_BARE` | ×1.5 | The same, when nothing is left to read and a leaf can be uncovered |
| `LEAF_BONUS` | 1.25 | Output for every leaf scraped |
| `NOTE_K` | 25, 280, 3300 | Notes of the 1st, 2nd, 3rd New Edition for 1,000 Vellum |
| `NOTE_BASE`, `NOTE_EXP`, `NOTE_BONUS` | 1,000, 0.5, 1 | Notes formula (12.3), output for every Note ever earned |
| `TWIN_RIGHT`, `TWIN_OTHER` | 1.5, 0.5 | Weights of the readings of a settled Twin word |
| `LEAVES_OPEN` | 5, 8, 9, 11, 12 | Highest top text in act 1, then after 0, 1, 2, 3 New Editions |
| `LEAVES_SCRAPE` | 6, 8, 11, 12 | Highest leaf that can be scraped, after 0, 1, 2, 3 New Editions |
| Quills | 20 Vellum, ×3 per level, ×1.4 | Price of the first level, growth of the price, effect: output |
| Glosses | 20 Vellum, ×3 per level, ×0.4 | Price of texts |
| Quires | 5 Vellum, ×2 per level, 10 units, 6 levels | Every run starts with 10 units of one more reader |
| Catalogue | 5 Notes, ×2 per level, ×1.6 | Output |
| Glossary | 5 Notes, ×2 per level, ×0.3 | Price of texts |
| Apprentices | 3 Notes, ×2 per level, 3 levels | Two levels of Quires for free in every edition |
| Hands 1 to 7 | ×1.5, 1.155, ×2, ×1.5, 1.5, ×1.5, ×1.5 | Their rules are in 12.4 |

The game starts with 0 Signs, no readers, the word "river" known and leaf 1 on the Desk.

### 11.2 Output

For reader `i`, with `n` units owned:

```
output_i = n × base_i × 2^(milestones reached) × 2^(upgrades bought) × method_i × W × P_i × permanent
method_i = product of (1 + 0.02 × n(source reader)) over the Methods bought for reader i
W        = 1.10 ^ soft(sum of the weights of the Water words on the Desk)
P_i      = 1.35 ^ soft(sum of the weights of the People words on the Desk tied to reader i)
unattended = sum of output_i
attended   = unattended × min(2.75, 2.25 × echo)
```

- Weights and `soft` are in 11.5. `permanent` is 1 until the first Scrape (11.6).
- `echo` is the output with the words of the current line counted once more, divided by the output without. Only Water and People words echo. If Work words did too, the best way to play would be to buy only while reading one line.
- Tracing adds `traces per second × TRACE_VALUE × 2 (with the upgrade) × permanent`. Reading aloud does not multiply it.

### 11.3 Readers

```
price of the next unit = base × work × 1.16^owned
price of n units       = base × work × 1.16^owned × (1.16^n − 1) / 0.16
most units for c Signs = floor( log( c × 0.16 / (base × work × 1.16^owned) + 1 ) / log 1.16 )
work                   = 0.94 ^ soft(sum of the weights of the Work words on the Desk)
```

| # | Reader | Italian | First price | Signs per second | Payback of the first unit | Needs |
|---|---|---|---|---|---|---|
| 1 | Notebook | Taccuino | 88 | 0.53 | 166 s | Start |
| 2 | Lens | Lente | 170 | 0.77 | 221 s | Start |
| 3 | Copyist | Copista | 1,300 | 2.7 | 481 s | Start |
| 4 | Collator | Collazionatore | 50,000 | 81 | 617 s | 9 words deciphered |
| 5 | Concordance | Concordanza | 1.1e6 | 1,500 | 733 s | 11 words deciphered |
| 6 | Rubricator | Rubricatore | 2.4e7 | 31,000 | 774 s | 15 words deciphered |
| 7 | Raking Lamp | Luce radente | 7e8 | 630,000 | 1,111 s | 1 Scrape |
| 8 | Correspondents | Corrispondenti | 1.4e10 | 1.6e7 | 875 s | 1 Scrape |
| 9 | School | Scuola | 3.3e11 | 3.5e8 | 943 s | 1 New Edition |
| 10 | Press | Stamperia | 1e13 | 7.6e9 | 1,316 s | 2 New Editions |

**Why r = 1.16.** The sources give the range: 1.07 for the first business of AdVenture Capitalist, 1.15 for most buildings of Kittens Game. At 1.16, twenty units multiply the price by 19 while a milestone and an upgrade multiply output by 4. So one reader alone always slows down, and a new one, a word or a Method has to restart it. A lower value asked for too many purchases per minute in the opening (limit P3).

**Buying ×10** unlocks with the first Collator. Buying the most possible unlocks at the same time. From the first Scrape there is also a button that buys every upgrade the player can afford, the cheapest first. Without these two buttons, the bots made twice as many purchases after act 1, one every 2–5 s.

**The next reader** is always visible as an outline. If it needs words, a Scrape or a New Edition, the outline says so.

**Upgrades.** Each doubles one reader and costs as much as the next unit at that count. There are 10 per reader:

| Units owned | 10 | 30 | 60 | 100 | 140 | 180 | 225 | 275 | 325 | 375 |
|---|---|---|---|---|---|---|---|---|---|---|
| Price, as a multiple of the first unit | 4.41 | 85.8 | 7,370 | 2.8e6 | 1.1e9 | 4e11 | 3.2e14 | 5.3e17 | 8.9e20 | 1.5e24 |

**Tracing upgrade:** ×2, 110 Signs, visible after 100 signs traced.

**Methods** keep old readers useful. In a first version the newest reader gave 84–88% of the output and the old ones were ignored, which Pecorella describes as the usual problem of this model. With Methods 4 and 5, a Notebook strengthens the Concordance and a Lens the Rubricator: Active goes from 81 Notebooks to 113 at the first Scrape. The newest reader still gives about 83% of the output at that moment.

| Method | Unlocked by | Effect | Price |
|---|---|---|---|
| 1 | Leaf 1, top text legible | Lens: +2% for each Notebook | 1,700 |
| 2 | Leaf 2, top text legible | Copyist: +2% for each Lens | 13,000 |
| 3 | Leaf 3, top text legible | Collator: +2% for each Copyist | 500,000 |
| 4 | Leaf 4, top text legible | Concordance: +2% for each Notebook | 1.1e7 |
| 5 | Leaf 5, top text legible | Rubricator: +2% for each Lens | 2.4e8 |
| 6 | Leaf 6, top text legible | Raking Lamp: +2% for each Copyist | 7e9 |
| 7 | Leaf 7, top text legible | Correspondents: +2% for each Collator | 1.4e11 |
| 8 | Leaf 8, top text legible | Raking Lamp: +2% for each Concordance | 7e9 |
| 9 | Leaf 9, top text legible | School: +2% for each Rubricator | 3.3e12 |
| 10 | Leaf 10, top text legible | School: +2% for each Raking Lamp | 3.3e12 |
| 11 | Leaf 11, top text legible | Press: +2% for each Correspondents | 1e14 |
| 12 | Leaf 12, top text legible | Press: +2% for each Notebook | 1e14 |

The price is 10 times the first unit of the reader that gains. A Method is visible once that reader is owned. Methods 8 and 12 share a target with 6 and 11, so the readers of act 1 stay useful to the end.

### 11.4 Words

```
price(word) = base(k) × length × context × speech
base(k)     = 50 × 1.84^k × 1.11^(k(k−1)/2)            k = words already deciphered, "river" excluded
length      = (1 + signs of the word) / 3
context     = 3.1 − 2.1 × (known pieces / other pieces)   on the available leaf where this share is highest
speech      = 0.90 ^ soft(sum of the weights of the Speech words on the Desk)
```

**Why growth accelerates.** The player closes the first session after 45 minutes and finds 4 hours of Signs on return. With constant growth, that sum bought every word left and ended act 1 on the spot. With `1.11` the ratio between one word and the next goes from 1.8 to about 8 across act 1. The return buys one or two words, and the last one still has to be earned.

| Word number | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Base price | 50 | 92 | 188 | 426 | 1,072 | 2,994 | 9,284 | 31,950 |

| Word number | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 |
|---|---|---|---|---|---|---|---|---|
| Base price | 122,055 | 517,556 | 2.4e6 | 1.3e7 | 7.4e7 | 4.8e8 | 3.4e9 | 2.7e10 |

The formula holds for the 16 words of act 1. From the 17th text on, words and margin notes follow the ladder in 12.5.

### 11.5 The Desk and the 61 words

```
weight  = 1 for each open leaf where the word appears
          × 1.25 if that text is fully legible
          × 2.4  if it is an under-text
          × the rule of the Hand (12.4) and the state of a Twin word (5.5)
soft(x) = x                              up to the full weight L of the family
          L × (1 + ln(x / L) / 2)        above it
```

The bonuses of different families multiply each other. The price of moving a leaf is `300 × unattended`. Filling an empty place is free. A leaf takes one place and shows one side.

**Why `soft`.** The bonuses are powers, so every leaf added would be worth more than the one before, and a single stack would always win. With `soft`, the first Desk that fills a family is strong and the next leaf is better spent on another family. The limits are high enough to change nothing in act 1.

| Word | Signs | Family | Top texts | Under-texts |
|---|---|---|---|---|
| river (known) | 2 | Water and bread | 1, 2, 4, 7, 8, 9, 11 | 2, 4, 5 |
| valley | 3 | Water and bread | 1, 3, 4, 5, 7 | 1, 7 |
| come | 2 | People (Notebook) | 1, 3, 4, 7 | 1, 6 |
| empty | 2 | Endings | 1 | 7 |
| year | 1 | Water and bread | 1, 2, 3, 5 | 4, 5 |
| keep / close | 3 | Work and trade / Endings | 1, 5 | 2, 4 |
| give | 1 | Work and trade | 1, 2, 3, 4 | 1, 3 |
| bread | 2 | Water and bread | 1, 2, 3, 4, 6, 9 | 1, 3, 5 |
| choose | 2 | Speech | 2 | 12 |
| child | 2 | People (Copyist) | 2, 4, 5, 6, 8, 9 | 8, 9, 10 |
| name | 2 | Speech | 2, 3, 5, 8 | 3, 11 |
| guest / enemy | 3 | People (Lens) / Work and trade | 3 | 3 |
| dawn | 2 | Water and bread | 3, 4, 9 | 2, 6 |
| leave | 2 | Endings | 3, 4, 12 | 12 |
| summer / drought | 2 | Water and bread / Endings | 4 | 4 |
| gift / debt | 2 | Work and trade / Water and bread | 5 | 5 |
| remember | 3 | Speech | 5, 9, 11 | – |
| all | 2 | Water and bread | 6, 9 | 7, 12 |
| mother | 2 | People (Concordance) | 6 | 6, 8, 10 |
| sister / neighbour | 3 | People (Raking Lamp) / Work and trade | 6 | 6 |
| night | 2 | Endings | 6, 7, 8, 9 | 2, 7, 10 |
| door | 2 | Work and trade | 6 | 6, 8 |
| open | 2 | Water and bread | 6 | 2, 6 |
| sing | 2 | Speech | 7, 8 | 10 |
| rest / silence | 3 | Water and bread / Endings | 7 | 7 |
| star | 2 | Water and bread | 7, 11 | – |
| stay | 2 | Endings | 7 | 4, 9 |
| return | 3 | Work and trade | 8 | 5 |
| full | 1 | Water and bread | 10 | 1 |
| house | 2 | People (Rubricator) | 10 | 1, 3, 5, 7 |
| below | 2 | Endings | – | 1, 4, 7 |
| they | 1 | People (Raking Lamp) | – | 1, 2, 3, 11 |
| show | 2 | Speech | 11 | 2 |
| ask | 2 | Speech | – | 3, 6 |
| build | 3 | Work and trade | 12 | 4 |
| wall | 2 | Endings | 12 | 4 |
| water | 1 | Water and bread | – | 4, 6, 9 |
| seed | 1 | Water and bread | 11 | 5 |
| eye | 1 | People (Correspondents) | 11 | 6 |
| teach / warn | 3 | People (School) / Speech | 9 | 9 |
| word | 2 | Speech | 9 | 9, 10, 12 |
| count | 2 | Work and trade | 10 | 8, 12 |
| fire | 2 | Water and bread | 10 | 10 |
| one | 1 | People (Press) | 10 | 10 |
| call | 2 | Speech | 10 | 7 |
| other | 1 | People (Correspondents) | 10 | 8 |
| answer | 3 | Speech | 10 | 7 |
| descend | 2 | Endings | 11 | 8 |
| again | 2 | Water and bread | 11 | 11 |
| break | 2 | Work and trade | 12 | 12 |
| swear | 3 | Endings | 12 | 9, 12 |
| last | 1 | Endings | 12 | 11, 12 |
| sign | 1 | Work and trade | 12 | 12 |
| leaf | 2 | Water and bread | 12 | 12 |
| first | 1 | People (School) | – | 8, 10 |
| stop | 2 | Endings | – | 8, 10, 11 |
| tongue | 3 | Speech | – | 9, 11 |
| end | 2 | Endings | – | 9, 11 |
| say | 1 | Speech | – | 10, 11 |
| read | 2 | Speech | 12 | 12 |
| forgive / forget | 3 | None: it ends the game | Last sentence | – |

"Valley" and "year" count as abundance, "leave" and "empty" as endings. For Twin words, the first family belongs to the first reading.

### 11.6 Permanent multipliers

```
permanent = (1 + 0.10 × Vellum earned in this edition)
          × (1 + Notes ever earned)
          × 1.25 ^ leaves scraped
          × 1.10 ^ texts read beyond the 16th
          × 1.4 ^ level of Quills × 1.6 ^ level of the Catalogue
```

Spending Vellum or Notes does not lower the first two factors: they count what was earned, not what is left. So the player never has to choose between keeping and spending.

### 11.7 Time: tick and offline

**Tick.** The loop runs in fixed steps of 0.25 s and the screen interpolates. Between two purchases output is constant, except when a line ends, and `advance` splits the step at that moment. So the result does not depend on the length of the step. A test compares steps of 0.25, 1 and 7 s.

**Offline.** One calculation, no loop:

```
paid  = min(time away, 24 h)
gain  = attended × (what was left of the line) + unattended × (the rest of paid) × 1
```

- **Efficiency 100%.** Reading aloud already makes presence worth 2.2 times more. A second penalty would only push people to leave the tab open.
- **Cap 24 h.** It is more than twice the longest gap of any profile (9 h 45 min), so a missed session costs nothing. A weekend away pays one day, which keeps the player from finding a whole act solved.
- **Automatic purchases** arrive in act 2. The calculation then jumps from one purchase to the next (12.6).
- If the clock goes backwards, time away counts as 0.

**Saving.** The state is `t, signs, earned, pulp, traced, readers, ups, trace, words with their readings, order, heard, fresh, settled, notes, leaves, scraped, desk, freeDesk, line, recent, scrapes, editions, hand, hands, vellum, vellumTotal, shop, note, noteTotal, study, done`. `pulp` is the Signs of the edition weighted by the Endings words, `heard` the listening time, `fresh` the texts read since the last reset. Everything else is derived. The game saves every 10 s and when the page is hidden.

### 11.8 Unlocks

Unlocks depend on what the player has done, never on the clock. This table covers act 1, the rest is in 12.1.

| New element | Condition |
|---|---|
| Lens, Copyist | One unit of the reader before it |
| Counted signs on the leaf | 2 words deciphered |
| Reading aloud | First fully legible line (the 3rd word) |
| Leaf 2 | 4 words deciphered |
| First Twin word | 4 words deciphered, it is the 5th on leaf 1 |
| Collator, and with it ×10 | 9 words deciphered and one Copyist |
| Leaves 3, 4, 5 | The leaf before is fully legible |
| Concordance | 11 words and one Collator |
| Moving leaves on the Desk | 11th word, with leaf 3 available |
| Rubricator | 15 words and one Concordance |
| First Scrape | Top texts of leaves 1–5 fully legible |

### 11.9 First run: results

All 66 checks still pass with the final constants. Full report in `sim/palimpsest/out/first-run.md`.

| Measure | Target | Active | Optimizer | Idle |
|---|---|---|---|---|
| Leaf 1 fully legible | 8:15 (7:00–9:30) | 9:10 | 7:26 | 9:06 |
| Buy ×10 | 15 min (10–20) | 13:10 | 11:04 | 8 h |
| Leaf 3 fully legible | 33 / 30 min | 37:45 | 32:02 | 16 h |
| **First Scrape, online** | **65 / 60 min** | **69:35** | **48:06** | **24 h elapsed** |
| First Scrape, elapsed | about 5 h 20 min | 5 h 25 min | 5 h 03 min | 24 h |
| Longest gap, minutes 0–10 | ≤ 30 s | 25 s | 22 s | 27 s |
| Longest gap after that | ≤ 10 min | 1:40 | 2:14 | – |
| Purchases per minute, minutes 0–10 | ≤ 10 | 7.0 | 9.5 | 7.6 |
| Median time to next purchase, 0–10 | 8–14 s | **5 s** | **4 s** | 6 s |
| Median time to next purchase, 10–45 | 20–45 / 15–45 s | 20 s | 20 s | – |
| Median time to next purchase, 45 to the Scrape | 30–90 s | **5 s** | **0 s** | – |
| Attended / unattended | 2.0–2.4 for Active | 2.25 | 2.67 | – |
| Longest time without a new text | ≤ 45 min | 24:35 | 10:22 | – |
| Readers at the first Scrape | – | 375 | 307 | 273 |
| Signs earned in the run | – | 1.1e11 | 5.9e10 | 3.7e10 |

**Warnings (bold).** Purchases come in bursts. After a new reader or a return, several follow each other, then there is a pause. The median falls into the burst. The means are 9 s for Active in the first 10 minutes and 30 s after minute 45, in line with the target.

**Points close to a limit.** Leaf 1 is legible at 9:10 for Active (limit 9:30) and 7:26 for Optimizer (limit 7:00). The two bots trace at 4 and 6 signs per second, so the window is almost as wide as the distance between them. The Optimizer is also close on purchases per minute (9.5 of 10) and on the first Scrape (48:06, limit 45:00).

**Sensitivity.** Each parameter was moved alone by ±5, ±10 and ±20%. The full table is in `sim/palimpsest/out/sensitivity.md`.

| Group | Failed checks, out of 66 |
|---|---|
| Collator, Concordance, Rubricator, Methods | None, apart from one window with the Collator's price at +5% |
| Copyist, upgrades, weight of a legible leaf | At most 3 at ±20% |
| Reading aloud, Water bonus | At most 4 at ±5%, at most 5 at ±20% |
| **Word prices, r, tracing, Notebook, Lens** | **Critical.** 1 to 6 already at ±5%, up to 14 at ±20% |

What breaks, in order of frequency:
1. **Time windows of the first 10 minutes.** Some are only 50 seconds wide and are missed by a few seconds. The player would not notice.
2. **Idle's first Scrape,** which slips to a later check. A small shortage costs 8 hours, because the next check is 8 hours later.
3. **P1 and P3 for the Optimizer:** a wait of 32–50 s in the opening instead of 30, or 10–14 purchases per minute instead of 10.

The limit of 10 minutes without purchases (P2) breaks only when `WORD_B − 1` goes up by 20%. So the first run does not hide a wall, but its opening is tuned tightly. The critical group has no safe interval, not even ±5%: **after any change to these constants the simulation has to be run again.**

**Twin words.** With every second reading Active reaches the first Scrape in 84:00 instead of 69:35, 17% later. Two of the four second readings are "Endings" words: they pay in Vellum, which the first run cannot show. Threshold W2 (5%) is judged on the whole game, where the gap is 3% (12.9).

### 11.10 What changed from phase 2

No threshold changed. These design details did:

| Change | Why |
|---|---|
| Reading aloud gives ×2.25 instead of ×2.5, with a cap of ×2.75 instead of ×3 | With doubled words, Active averaged 2.51, above the 2.0–2.4 of A1 |
| Only words that raise output count twice on a line | See 11.2 |
| Only fully legible lines can be read aloud | It gives a reason to finish a line, and explains when reading aloud starts |
| Active saves for 10 s instead of 45 s in the first 10 minutes | A 45 s wait contradicts the 30 s limit of P1 |
| Idle plays the opening like Active | Without saving at all, it never reached the first words in time |
| Bots ignore gains under 1% after minute 10 and use ×10 | Without this they bought a unit every 5 s, which no person does |
| The Optimizer saves for a word less than 2 minutes away | It spent everything on readers and finished act 1 after Active |
| One tracing upgrade instead of a series | The second was either useless or made the opening too fast |
| Leaf 1 proposes its words one at a time | It fixes the order of the tutorial and the moment of the first Twin word |
| Collator, Concordance and Rubricator need a number of words | They tie growth to reading, and keep a rich player from skipping it |

## 12. Progression and prestige

Everything in this section comes from `sim/palimpsest/out/game.md`, which the command in section 11 writes. Constants are in 11.1.

### 12.1 The path of the whole game

| Step | What must be done | What it opens |
|---|---|---|
| First Scrape | Top texts of leaves 1–5 legible | Under-text of leaf 1, Vellum, automatic hiring, Raking Lamp, Correspondents, top texts 6–8 (each when the one before is legible) |
| Scrapes 2–6 of act 2 | Top text of the leaf legible | One under-text each, and the answers to the first Twin words |
| First New Edition | Under-texts 1–6 legible, 14 margin notes read | 3 places on the Desk, both sides of scraped leaves, a Hand, School, top text 9, Scrapes up to leaf 8 |
| Second New Edition | Under-texts 7 and 8 legible, their 2 notes read | 4 places, a second Hand, Press, top texts 10 and 11, Scrapes up to leaf 11 |
| Third New Edition | Under-texts 9–11 legible, their 3 notes read | 5 places, a third Hand, top text 12, Scrape of leaf 12 |
| Last sentence | All 24 texts legible, 12 leaves scraped, 21 notes read | The last Twin word, for a price like any other text |
| **End of the game** | The last word is read one way or the other | Write or erase: one of 4 endings |

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| First Scrape | day 0.2 | day 0.2 | day 1.0 |
| First New Edition | day 3.4 | day 3.2 | day 10.0 |
| Second New Edition | day 5.2 | day 4.4 | day 13.7 |
| Third New Edition | day 7.2 | day 6.0 | day 17.7 |
| **Last sentence** | day 8.2 | day 6.6 | day 20.3 |

After an ending the player can go back to the moment of the choice and see the others. The game asks for nothing more: a completed book has no further layer.

### 12.2 Layer 1: Scrape

**What it resets.** Signs, readers, upgrades and Methods. **What stays:** words, notes, leaves, tracing upgrade, Vellum and what it bought.

```
S      = Signs earned in this edition, each one multiplied by E^(1 / 0.1792)
E      = 1.10 ^ soft(sum of the weights of the Endings words on the Desk when that Sign was earned)
total  = floor( 20 × (S / VELLUM_BASE)^0.1792 × (1.5 with Hand 6) )
gain   = total − Vellum already earned in this edition
M      = (1 + 0.10 × total) / (1 + 0.10 × Vellum already earned)
```

**A Scrape is possible** when `M ≥ 2`, the gain is at least 50 Vellum and at least one text has been read since the last reset. Two exceptions:
- The first Scrape of the game only asks for the five leaves of act 1.
- When no text is left to read and a leaf can be uncovered, `M ≥ 1.5` is enough and no new text is needed. The wait would have nothing to offer.

The button shows what is missing. When nothing is left to read, the game says it plainly: "Nothing more to read here. Scrape a leaf to go on." / "Qui non c'è altro da leggere. Raschia una foglia per andare avanti." It matters: a simulated player who refused every Scrape below `M` 4 stopped at 48 texts and was still there after 30 days.

- **Why a power of 0.1792.** Doubling the Vellum takes about 48 times the Signs. A run of an hour gives several times more Signs than the one before, so each Scrape is worth making and none makes the next one trivial. With a square root 4 times would be enough, and Scrapes would follow each other within minutes.
- **Why the whole edition counts, not the run.** With Vellum counted run by run, the best play was to repeat the same short run: the Optimizer made 66 Scrapes. Now repeating a run gives almost nothing.
- **Why Endings words are raised to 1 / 0.1792.** So that ×1.10 on the word is ×1.10 on the Vellum of those Signs. They count while the Signs are earned, so changing the Desk just before a Scrape brings nothing.
- **Why a new base in every edition.** An edition starts much stronger than the one before. The same base would turn its first minutes into a series of Scrapes.

**What is new beyond speed.** The under-text of a leaf the player chose, with stronger words (×2.4), the settlement of a Twin word, new notes to read, and a scriptorium that hires on its own (12.6).

**What Vellum buys.** It lasts until the next New Edition.

| Upgrade | Italian | Effect of each level | Price of level 1, 2, 3 | Levels |
|---|---|---|---|---|
| Quills | Penne | Output ×1.4 | 20, 60, 180 | 20 |
| Glosses | Glosse | Texts cost ×0.4 | 20, 60, 180 | 20 |
| Quires | Quaderni | Every run starts with 10 units of one more reader, from the Notebook on | 5, 10, 20 | 6 |

Quills favour long runs, Glosses favour the story, Quires the first minutes after a reset. A run started without Quires has no readers, but tracing is multiplied by `permanent` too, so the first Notebook takes seconds.

**The choice: which leaf.**

| Leaf scraped first | What it gives | What it costs |
|---|---|---|
| A leaf whose top text is on the Desk | An under-text that shares words with what is known, so it is legible soon | Its top words leave the Desk until the first New Edition |
| A leaf rich in unknown words | Many new candidates, and context for others | The Desk has a hole until it is read |
| A leaf that settles a Twin word | The bonus of that word grows at once (5.5) | The other leaves wait |

### 12.3 Layer 2: New Edition

**What it resets.** Everything a Scrape resets, plus Vellum and what it bought. **What stays:** words, notes, leaves and which ones are scraped, Notes and what they bought.

```
gain = floor( K × (V / 1000)^0.5 )        K = 25, 280, 3300 for the 1st, 2nd, 3rd New Edition
V    = Vellum of this edition, including what a Scrape would give now
```

- **Why a square root.** Vellum is already a power of the Signs. In terms of Signs this is a power of about 0.09, so a long wait before a New Edition is worth little and the right moment is when the texts are read.
- **Why `K` grows.** Notes are never reset, so each New Edition has to compete with all the earlier ones. With a constant `K` of 25 the third would multiply the Notes factor by about 1.6 instead of 14, not enough to make up for the lost Vellum.

**What Notes buy.** It lasts forever.

| Upgrade | Italian | Effect of each level | Price of level 1, 2, 3 | Levels |
|---|---|---|---|---|
| Catalogue | Catalogo | Output ×1.6 | 5, 10, 20 | 20 |
| Glossary | Glossario | Texts cost ×0.3 | 5, 10, 20 | 20 |
| Apprentices | Apprendisti | Two levels of Quires for free in every edition | 3, 6, 12 | 3 |

**What is new beyond speed.** One more place on the Desk, scraped leaves that can lie on either side, one new reader, a Hand to follow.

### 12.4 The choice of layer 2: a Hand

Each New Edition follows the method of one of the seven translators. Its rule holds for the whole edition, then another Hand is chosen. Three are followed in one game out of seven, so each game leaves four methods untried.

| # | Hand | Who they were | Rule | Favours |
|---|---|---|---|---|
| 1 | The Keeper | The first, who wrote over leaf 1 | Words of top texts weigh ×1.5 | Turning scraped leaves back |
| 2 | The Merchant | Sold cloth | Reader prices grow by 1.155 per unit instead of 1.16. Upgrade prices do not change | Many units, long runs |
| 3 | The Teacher | Taught arithmetic | Methods give +4% per unit instead of +2% | Old readers |
| 4 | The Surveyor | Measured the wall | Words of under-texts weigh ×1.5 | Dark leaves on the Desk |
| 5 | The Doubter | Counted hands and signs | Both readings of a settled Twin word weigh 1.5 | Leaves with Twin words |
| 6 | The Saver | Kept the scrapings | Vellum ×1.5 | Frequent Scrapes |
| 7 | The Choir | The last before the player, who left "river" in the margin | A word on two or more open leaves weighs ×1.5 | Leaves that share words |

| New Edition | Hands offered |
|---|---|
| First | 1, 2, 3 |
| Second | 4, 5 and the lowest not yet followed among 1–3 |
| Third | 6, 7 and the lowest not yet followed among 1–5 |

### 12.5 The price of texts from the 17th on

Words and margin notes share one ladder: `k` is the number of texts already read, "river" excluded.

```
base(k)       = base(k − 1) × a × b^(texts already read in the stage)     from the 17th text on
price(word)   = base × length × context × speech × 0.4^Glosses × 0.3^Glossary × listening
price(note)   = base × signs / 12 × speech × 0.4^Glosses × 0.3^Glossary × listening
m             = minutes read aloud + 0.07 × quiet minutes, since the last text
listening     = 0.73 ^ (m × max(1, m / 20))
```

| Stage | Texts | `a` | `b` |
|---|---|---|---|
| Act 2 | 17–52: 22 words, 14 notes | 9.68 | 0.936 |
| After the first New Edition | 53–63: 9 words, 2 notes | 33 | 0.795 |
| After the second | 64–74: 8 words, 3 notes | 21.3 | 0.762 |
| After the third | 75–81: 5 words, 2 notes | 2.23 | 1 |

| Text number | 17 | 26 | 35 | 44 | 52 | 53 | 63 | 64 | 74 | 75 | 81 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Base price | 2.6e11 | 9.9e18 | 1.8e24 | 1.5e27 | 6.7e27 | 2.2e29 | 1.1e39 | 2.4e40 | 1.5e47 | 3.3e47 | 4e49 |

The counts of words and notes in the table are those of a player who completes each edition. The stage depends only on the number of texts, so reading ahead changes nothing.

- **Why growth slows down inside a stage.** Output grows fast at the start of an edition and slowly at the end. A constant ratio gave bursts of texts and then hours of silence.
- **Why listening.** With a fixed ladder, a long search found no set of constants that kept the longest silence under 45 minutes (S1) and let Idle finish on time. Listening corrects itself. If a price is too high for the player, it falls until it is not. If the player is rich, the text is bought before the discount matters.
- **Why it speeds up after 20 minutes.** With a constant discount the longest silence was exactly at the limit, and small changes to other constants pushed it to 60 or 90 minutes. Now the price falls 540 times in the first 20 minutes and 160 million times in the next 20. A silence has an end by construction: S1 fails in 1 of the 132 variants of 12.12.

| Time without a new text | Price of the next one |
|---|---|
| 10 minutes read aloud | ×0.043 |
| 20 minutes | ×0.0018 |
| 40 minutes | ×0.00000000001 |
| 1 hour away | ×0.27 |
| 4 hours away | ×0.005 |
| 8 hours away | ×0.00000002 |

One night opens one text cheaply, not ten: the discount starts again at every purchase.

### 12.6 What becomes automatic, and offline

- **From the first Scrape** the scriptorium hires Notebooks, Lenses and Copyists. **From the first New Edition** it hires every reader except the three highest owned, and buys their upgrades. Each purchase may cost at most 1% of the Signs held, so it never competes with a text.
- It never buys texts or Methods, never moves leaves, never resets. Those are the decisions of the game.
- **Offline** the calculation is the same as online, and it is exact. Between two purchases output is constant, so the next one comes after:

```
time to next = (price / 1% − Signs) / unattended
```

The game jumps from one purchase to the next until the time is over, with the cap of 24 hours. A test compares this with a loop of one step per second over 2 hours, in act 2 and in act 3: Signs, readers and upgrades are the same.

### 12.7 The last sentence

The 12 spare signs, one per leaf, are the last sentence:

> You who read, say their name, Nevori, **and forgive us / and forget us.**
>
> Tu che leggi, di’ il loro nome, Nevori, **e perdonaci / e dimenticaci.**

The name takes 3 signs and needs no price: it can be read as soon as the last word is. The last word is one more text on the ladder, priced as a word with its whole context known. Its two readings have no bonus, so nothing but the meaning can guide the choice. Then the player writes the sentence down or erases it (13.4).

### 12.8 Results: the whole game

All thresholds of section 4 pass for the three profiles.

| Threshold | Active | Optimizer | Idle |
|---|---|---|---|
| Completion (T1–T3) | 8.2 days (7–14) | 6.6 days (6–12), 80% of Active's time | 20.3 days (14–28) |
| New Editions (T4) | 3.4, 5.2, 7.2 | 3.2, 4.4, 6.0 | 10.0, 13.7, 17.7 |
| Scrapes on day 1 | 3 (2–3) | 3 (2–4) | 0 (0–1) |
| Scrapes in all | 16 | 18 | 18 |
| Longest share of a run to return to its peak (R1, ≤ 1/3) | 0.16 | 0.32 | 0.33, reported only |
| Longest wait for a purchase (P2, ≤ 10 min) | 2:00 | 5:02 | – |
| Attended / unattended (A1) | 2.07–2.31, average 2.17 | 2.39–2.67 | – |
| Longest time online without a new text (S1, ≤ 45 min) | 41:40 | 37:20 | – |
| Checks with a meaningful decision (P4) | – | – | 60 of 60 |
| Checks with a new text (S2, ≥ 65%) | – | – | 58 of 60, 97% |
| Median and mean time to the next purchase after act 1 | 60 s, 40 s | 18 s, 31 s | – |
| Time online | 24.8 h | 20.3 h | 2.2 h |

![Output over the whole game, logarithmic scale](../../sim/palimpsest/out/chart-output.svg)

![Texts read over time](../../sim/palimpsest/out/chart-texts.svg)

![Longest wait for a purchase, by hour of play](../../sim/palimpsest/out/chart-waits.svg)

**How much each reset speeds up the next run,** for Active. "Share" is the time to return to the previous peak, divided by the length of the run before it, measured as in 4.1. A Scrape brings the player back in 11 minutes at most, a New Edition in 22 to 46 minutes online.

| Reset | Day | Leaf or Hand | M | Gain | Run before, online | Return to peak, online | Share |
|---|---|---|---|---|---|---|---|
| Scrape 1 | 0.23 | Leaf 1 | 3.5 | 25 Vellum | 69:40 | 11:10 | 0.16 |
| Scrape 2 | 0.44 | Leaf 2 | 3.37 | 83 Vellum | 22:15 | 2:45 | 0.12 |
| Scrape 3 | 0.56 | Leaf 3 | 3.38 | 281 Vellum | 44:10 | 1:05 | 0.02 |
| Scrape 4 | 1.00 | Leaf 4 | 2.35 | 539 Vellum | 45:00 | 4:25 | 0.10 |
| Scrape 5 | 1.56 | Leaf 5 | 3.22 | 2,079 Vellum | 134:55 | 0:45 | 0.01 |
| Scrape 6 | 3.00 | Leaf 6 | 3.05 | 6,174 Vellum | 225:05 | 2:45 | 0.01 |
| **New Edition 1** | 3.44 | Hand 1 | 83 | 82 Notes | 630:05 | 46:10 (elapsed 3.0 h of 82.5) | 0.04 |
| Scrape 7 | 3.56 | None | 51.7 | 507 Vellum | 45:55 | 0:10 | 0.00 |
| Scrape 8 | 3.58 | Leaf 7 | 2.15 | 592 Vellum | 18:30 | 0:25 | 0.02 |
| Scrape 9 | 4.00 | Leaf 8 | 3.08 | 2,303 Vellum | 26:45 | 0:25 | 0.02 |
| Scrape 10 | 5.21 | None | 3.01 | 6,860 Vellum | 224:45 | 1:00 | 0.00 |
| **New Edition 2** | 5.22 | Hand 2 | 12 | 910 Notes | 327:15 | 34:15 (elapsed 5.3 h of 42.7) | 0.12 |
| Scrape 11 | 5.44 | Leaf 9 | 51.5 | 505 Vellum | 33:45 | 0:10 | 0.00 |
| Scrape 12 | 5.56 | Leaf 10 | 3.78 | 1,430 Vellum | 44:55 | 0:25 | 0.01 |
| Scrape 13 | 6.21 | Leaf 11 | 3.42 | 4,704 Vellum | 90:00 | 0:40 | 0.01 |
| **New Edition 3** | 7.21 | Hand 3 | 14.2 | 13,066 Notes | 348:40 | 21:55 | 0.06 |
| Scrape 14 | 7.22 | None | 39 | 380 Vellum | 19:05 | 0:20 | 0.02 |
| Scrape 15 | 7.44 | None | 4.12 | 1,218 Vellum | 26:00 | 0:25 | 0.02 |
| Scrape 16 | 7.57 | Leaf 12 | 1.74 | 1,192 Vellum | 59:25 | 6:55 | 0.12 |

`M` after a New Edition is high because Notes start from zero and because the first Scrape of an edition starts from an empty Vellum. The factor that a New Edition really gives is what is left after losing the Vellum: that is why the first return takes 46 minutes and not one.

### 12.9 Results: are the choices balanced?

One rule changed at a time, against the bot's own rule. Hours online for Active, days for Idle.

| Choice | Alternatives | Largest gap |
|---|---|---|
| Hand, Active | All 27 orders: 23.4 to 24.8 h | 6% |
| Vellum and Notes, Active | Cheapest 24.8 h, output first 24.5, texts first 24.6, fast starts first 24.6 | 1% |
| Leaf to scrape, Active | Lowest 24.8 h, highest 24.0, most known words 24.8 | 3% |
| When to scrape, Active | As soon as allowed 24.8 h, waiting for `M` 2.5 24.8, waiting for `M` 3 25.5 | 3% |
| Text to read first, Active | Cheapest 24.8 h, dearest affordable 23.9, most output 23.4 | 6% |
| Twin words, Active (W2, ≤ 5%) | Always first 24.8 h, always second 24.0 | 3% |
| Desk, Active | Newest texts 24.8 h, highest output 23.3, most known words 23.3 | 6% |
| Hand, Idle | All 27 orders: 20.3 days | 0% |
| Vellum and Notes, Idle | Cheapest 20.3 days, output or texts first 21.7, fast starts first 22.3 | 10% |
| Leaf to scrape, Idle | Highest 20.3 days, lowest 21.0 | 3% |
| Twin words, Idle | Always first 20.7 days, always second 20.3 | 2% |

**No choice dominates.** All gaps are below the 15% of C1. Without the limit on each family of the Desk (`soft`, 11.5), choosing the Desk by output would finish the game with 17% fewer hours online.

**No Hand is always the best.** The average of the 9 orders with each pick stays within 2.5% at every New Edition.

**What bad habits cost.** These are not alternatives of equal value. They show how much each part of the game is worth.

| Habit | Result | Cost |
|---|---|---|
| Active never reads aloud after act 1 | 21.0 days, 63.0 h | ×2.5 hours online |
| Active keeps the oldest texts on the Desk | 10.0 days, 30.7 h | +24% hours online |
| Active changes the Desk only when a place is free | 8.2 days, 24.8 h | None |
| Idle never reads aloud after act 1 | 21.0 days | +3% days |
| Active refuses every Scrape below `M` 4 | Not finished after 30 days, 48 texts of 81 | The game stops (12.2) |

**The other side of this result.** Several choices are balanced because they weigh little. Listening absorbs part of every advantage: a player with twice the output reads the next text about 2 minutes sooner at most. For Idle the 27 orders of Hands change the Signs earned up to 8 times, but not the day of the end: Idle reads about one text per check, and output cannot add a second one. So the choices of this game change what the player reads, builds and looks at, more than how soon they finish. This is a limit of the design, and the first thing to observe in playtests.

### 12.10 Milestones

| Milestone | When | Effect |
|---|---|---|
| Units of a reader | 20, 40, 80, 120, 160, 200, 250, 300, 350, 400 | Output of that reader ×2 |
| Upgrade of a reader | 10, 30, 60, 100, 140, 180, 225, 275, 325, 375 units | Output of that reader ×2, for a price |
| Top text legible | Leaves 1–12 | The Method of that leaf (11.3), the weight of its words ×1.25, the next leaf |
| Under-text legible | Leaves 1–12 | Its margin notes, the answer to a Twin word on leaves 2–7 and 9 |
| Leaf scraped | 12 times | Output ×1.25 for good |
| Text read, from the 17th on | 65 times | Output ×1.10 for good |

### 12.11 The largest number

| | Active | Optimizer | Idle |
|---|---|---|---|
| Signs earned in the whole game | 2.7e39 | 2.6e39 | 1.0e40 |
| Highest output per second | 7.7e34 | 2.0e35 | 2.3e35 |

The highest price of a text is 4.0e49 before discounts. An Optimizer who goes on scraping after the end reaches 6.1e42 Signs by day 29: without new texts, three weeks add three zeros.

**No library is needed.** The largest value stays 250 orders of magnitude below 1e308, the limit of the numbers of JavaScript. Their 15–16 digits are enough, because every price is compared with an amount of similar size. From 1e6 on the game shows three digits and an exponent, or the short scale if the player prefers it.

### 12.12 Robustness: what happens when a constant is wrong

`sensitivity.md` moves 33 constants of the whole game one at a time by ±10% and ±20%: 132 variants, for the three profiles and for the two ways of reading Twin words. Bonuses vary in the part above 1, discounts in the part below 1.

| Check | Variants that fail, of 132 | What happens |
|---|---|---|
| P2, P4, P5, S2, T2 | **0** | |
| S1, longest silence | 1 | 46:05 instead of 45:00, with `HEARD_TURN` +20% |
| A1, reading aloud | 1 | Average below 2.0, with `READ_MULT` −20% |
| Third and second New Edition | 3, 5 | See the critical constants |
| Days to the end | 13 | In 10 cases only the Optimizer, in 5.5–5.6 days instead of 6. In the other 3 Active too |
| First New Edition | 31 | Idle needs more than 11 days instead of 10. It is one or more checks later |
| W2, Twin words | 31 | The two ways of reading are 5–10% apart instead of 3% |
| Scrapes on day 1 | 32 | Almost always 4 instead of 3 for Active |
| R1, return to the peak | 45 | See below |

**R1.** 41 of the 54 resets over the limit are New Editions where a night falls before the return is complete. Time online is 32 to 90 minutes, but the rule in 4.1 then counts elapsed time, night included. The other 13 are Scrapes, most of them after very short runs or over the limit by a little. It does not mean that the player crawls back.

**Critical constants.** With these, even one player ends the game out of its window at ±10%: the price growth of readers (`READER_R − 1`, −10%), the price of texts in act 2 (`a − 1` of stage 1, −10%), the exponent of Vellum (+10%). At ±20% the effect reaches Active too. All the others can move by 10% in both directions and the game still ends on time for everybody.

**Without consequences at ±20%.** The price of texts after the third New Edition. The minimum gain of 50 Vellum only moves R1.

In 42 variants out of 132 every check passes. The checks that fail in the others measure comfort (when a Scrape comes, how two choices compare), not walls: no variant within ±20% leaves a player stuck. **After any change to a constant the simulation has to be run again.**

### 12.13 What changed from phase 3

No threshold changed. Act 1 is the same.

| Change | Why |
|---|---|
| Margin notes and words share one price ladder | With two ladders the notes were bought all together, followed by hours without a text |
| Every text from the 17th on gives ×1.10 output | Some idle checks raised output by less than 10% and offered no decision (P4) |
| Listening: reading aloud lowers the price of the next text | A fixed ladder could not satisfy S1 and Idle together (12.5) |
| Under-texts weigh 2.4 times a top text | Newer leaves were worth less than old ones, and playing by the story was punished |
| Limit on each family of the Desk | One stack of the same family always won |
| Vellum counts the whole edition, and a Scrape has three conditions | Short repeated runs were the best strategy |
| Readers 7 to 10 have slightly different numbers | First check of these readers in play |
| Act 2 has 9 leaf texts and act 3 has 10 | Act 2 reads under-texts 1–6 and top texts 6–8, act 3 the rest |

### 12.14 What changed from phase 4

No threshold changed. The first run is the same.

| Change | Why |
|---|---|
| Listening speeds up after 20 minutes. Quiet minutes count 7% instead of 7.7% | The longest silence was exactly at its limit and broke with almost any change (12.5) |
| With nothing left to read, a Scrape needs `M ≥ 1.5` instead of 2 | It was the cause of the longest silences: up to 91 minutes with no text on offer |
| "Most possible" and "all upgrades" buttons from the first Scrape, used by the bots | Purchases after act 1 went from about 4,200 to 2,100 for Active, from 4,400 to 2,250 for the Optimizer |
| Small changes to the text ladder and to the Correspondents (output 1.6e7 instead of 1.4e7) | New balance with the new listening. The Optimizer now takes 80% of Active's time instead of 73%, closer to the target of 3.4 |
| The Optimizer starts the last two New Editions only with 40 minutes ahead | A choice any careful player makes |

## 13. The text of the book

All texts pass L1 in both languages: same words in the same quantity, at most 4 lines of 40 characters, at most 11 pieces. Twin words are in bold, first reading first. Every word appears on at least two texts.

### 13.1 Top texts

| Leaf | English | Italian | Signs |
|---|---|---|---|
| 1 | When we came, the valley was empty.<br>The river gave us bread,<br>and every year **we kept / we closed** the river. | Quando arrivammo, la valle era vuota.<br>Il fiume ci diede il pane,<br>e ogni anno **custodimmo / chiudemmo** il fiume. | 18 |
| 2 | The river chose us.<br>We gave our child its name,<br>and every year the river gave us bread. | Il fiume ci scelse.<br>Demmo al figlio il suo nome,<br>e ogni anno il fiume ci diede il pane. | 15 |
| 3 | One year **a guest / an enemy** came.<br>We gave him bread.<br>At dawn he left the valley,<br>without a name. | Un anno venne **un ospite / un nemico.**<br>Gli demmo il pane.<br>All’alba lasciò la valle,<br>senza un nome. | 18 |
| 4 | Then came **the summer / the drought.**<br>The river did not leave us,<br>and no child left the valley.<br>At dawn it gave us bread. | Poi venne **l’estate / la siccità.**<br>Il fiume non ci lasciò,<br>e nessun figlio lasciò la valle.<br>All’alba ci dava il pane. | 20 |
| 5 | The valley **is our gift / is our debt.**<br>Every year **we kept it / we closed it,**<br>and our children remember its name. | La valle **è il nostro dono / è il nostro debito.**<br>Ogni anno **la custodimmo / la chiudemmo,**<br>e i nostri figli ricordano il suo nome. | 16 |
| 6 | There was bread for everyone:<br>for the child, for the mother,<br>**for our sister / for our neighbour.**<br>At night our door was open. | C’era pane per tutti:<br>per il figlio, per la madre,<br>**per nostra sorella / per la nostra vicina.**<br>Di notte la nostra porta era aperta. | 17 |
| 7 | At night the valley sang.<br>Then came **the rest / the silence,**<br>and the stars stayed in the river. | Di notte la valle cantava.<br>Poi veniva **il riposo / il silenzio,**<br>e le stelle restavano nel fiume. | 18 |
| 8 | We sang our names to the river,<br>and the river gave them back.<br>At night the children sang too. | Cantavamo i nostri nomi al fiume,<br>e il fiume ce li rendeva.<br>Di notte cantavano anche i figli. | 17 |
| 9 | Our children **were taught / were warned**<br>every night: the word for bread,<br>for river, for dawn.<br>They remember them all. | I nostri figli **erano istruiti / erano avvertiti**<br>ogni notte: la parola per pane,<br>per fiume, per alba.<br>Le ricordano tutte. | 20 |
| 10 | We count ourselves around the fire:<br>one calls, the other answers.<br>The houses are full. | Ci contiamo intorno al fuoco:<br>uno chiama, l’altro risponde.<br>Le case sono piene. | 14 |
| 11 | The river goes down to the seed,<br>shows our eyes to the stars,<br>and remembers us again. | Il fiume scende fino al seme,<br>mostra i nostri occhi alle stelle,<br>e si ricorda di noi di nuovo. | 15 |
| 12 | We built no wall,<br>we broke no oath.<br>The last sign is on this leaf.<br>Read it, and go. | Non costruimmo muri,<br>non rompemmo giuramenti.<br>L’ultimo segno è su questa foglia.<br>Leggilo, e va’ via. | 18 |

### 13.2 Under-texts

| Leaf | English | Italian | Signs |
|---|---|---|---|
| 1 | When we came, the valley was full.<br>There were houses below us,<br>and they gave us bread. | Quando arrivammo, la valle era piena.<br>C’erano case sotto di noi,<br>e loro ci diedero il pane. | 14 |
| 2 | They showed us the river:<br>how to open it at dawn,<br>**how to keep it / how to close it** at night. | Loro ci mostrarono il fiume:<br>come aprirlo all’alba,<br>**come custodirlo / come chiuderlo** di notte. | 14 |
| 3 | **We were the guests / We were the enemies.**<br>They gave us a house and bread,<br>and never asked our name. | **Gli ospiti eravamo noi / I nemici eravamo noi.**<br>Loro ci diedero una casa e il pane,<br>e non ci chiesero il nome. | 13 |
| 4 | **The summer / The drought** stayed two years.<br>We built a wall<br>**and kept / and closed** the river.<br>Below us there was no more water. | **L’estate / La siccità** restò due anni.<br>Costruimmo un muro<br>**e custodimmo / e chiudemmo** il fiume.<br>Sotto di noi non c’era più acqua. | 18 |
| 5 | **Our gift / Our debt,** year by year:<br>bread, seed, a house, the river.<br>We returned nothing. | **Il nostro dono / Il nostro debito,** anno per anno:<br>pane, semi, una casa, il fiume.<br>Non rendemmo niente. | 13 |
| 6 | **Our sister / Our neighbour** came at dawn<br>and asked for water.<br>She had the eyes of our mother.<br>The door did not open. | **Nostra sorella / La nostra vicina** venne all’alba<br>a chiedere l’acqua.<br>Aveva gli occhi di nostra madre.<br>La porta non si aprì. | 17 |
| 7 | We called the houses below us<br>all night long.<br>**The rest / The silence** answered.<br>The valley was empty. | Chiamammo le case sotto di noi<br>per tutta la notte.<br>Rispose **il riposo / il silenzio.**<br>La valle era vuota. | 21 |
| 8 | We went down to count the doors.<br>Behind the first, a mother.<br>Behind the next, a child.<br>Then we stopped counting. | Scendemmo a contare le porte.<br>Dietro la prima, una madre.<br>Dietro l’altra, un figlio.<br>Poi smettemmo di contare. | 16 |
| 9 | We swore on the water:<br>no child **shall be taught / shall be warned,**<br>no word shall stay.<br>Our tongue shall end with us. | Giurammo sull’acqua:<br>nessun figlio **sarà istruito / sarà avvertito,**<br>nessuna parola resterà.<br>La nostra lingua finirà con noi. | 18 |
| 10 | One by one we stopped speaking.<br>First the mothers, then the children.<br>At night someone still sang<br>by the fire, without words. | Uno a uno smettemmo di parlare.<br>Prima le madri, poi i figli.<br>Di notte qualcuno cantava ancora<br>accanto al fuoco, senza parole. | 18 |
| 11 | I am the last voice that speaks.<br>Their name is only in our tongue.<br>If I stop, they end again. | Sono l’ultima voce che parla.<br>Il loro nome è solo nella nostra lingua.<br>Se smetto, finiscono di nuovo. | 14 |
| 12 | I choose to break the oath.<br>On every leaf I have left one sign.<br>Whoever counts them all<br>will read the last word. | Scelgo di rompere il giuramento.<br>Su ogni foglia ho lasciato un segno.<br>Chi li conta tutti<br>leggerà l’ultima parola. | 21 |

### 13.3 Margin notes

The Teacher speaks as a woman and the Keeper as a man in Italian. The others never say.

| Leaf | Hand | Signs | English | Italian |
|---|---|---|---|---|
| 1 | 1 | 12 | I read “closed”. I wrote “kept”. It is the same word. | Ho letto “chiudemmo”. Ho scritto “custodimmo”. È la stessa parola. |
| 2 | 1 | 17 | I have scraped this leaf and written over it. Whoever comes next will thank me. I stopped at the last sentence. | Ho raschiato questa foglia e ci ho scritto sopra. Chi verrà mi ringrazierà. Mi sono fermato all’ultima frase. |
| 2 | 2 | 14 | Someone was here before me. The hand that wrote the happy lines is the hand that wrote this note. | Qualcuno è stato qui prima di me. La mano delle righe felici è la stessa di questa nota. |
| 3 | 2 | 15 | I sell cloth. I know a bad bill when I see one. I would not sign the last line either. | Vendo stoffe. Un conto che non torna lo riconosco. Nemmeno io firmerei l’ultima riga. |
| 3 | 3 | 13 | My pupils asked what the book says. I read them the top text. They clapped. | I miei allievi mi hanno chiesto che cosa dice il libro. Ho letto il testo di sopra. Hanno applaudito. |
| 3 | 3 | 11 | I reached the last sentence on a Sunday. On Monday I taught arithmetic. | Sono arrivata all’ultima frase di domenica. Lunedì ho insegnato aritmetica. |
| 4 | 4 | 16 | The wall is real. I have measured what is left of it. It is well built, and that is the worst part. | Il muro esiste. Ho misurato quel che ne resta. È costruito bene, ed è la cosa peggiore. |
| 4 | 4 | 10 | I can say how high the water was. I cannot write the last sentence. | So dire quanto era alta l’acqua. L’ultima frase non la so scrivere. |
| 4 | 5 | 14 | Four others, and none of them signed. I count hands as I count signs: too many, and one always missing. | Altri quattro, e nessuno ha firmato. Conto le mani come i segni: troppe, e ne manca sempre una. |
| 5 | 5 | 15 | Every doubt has two readings. I looked for a third one for the last word. There is none. | Ogni dubbio ha due letture. Per l’ultima parola ne ho cercata una terza. Non c’è. |
| 5 | 6 | 12 | Parchment is dear. I scraped only what I had to, and kept the scrapings. | La pergamena costa. Ho raschiato solo il necessario, e ho tenuto la polvere. |
| 6 | 6 | 13 | I burned my word list tonight. It was a good list. It ended one sentence too soon. | Stanotte ho bruciato il mio elenco di parole. Era un buon elenco. Finiva una frase troppo presto. |
| 6 | 7 | 14 | Six people have stood where I stand. We all wrote the same lie, a leaf each. It is almost a choir. | In sei sono stati dove sono io. Abbiamo scritto tutti la stessa bugia, un pezzo ciascuno. È quasi un coro. |
| 6 | 7 | 9 | I will leave one word in the margin of the first leaf. Just one. Then it is up to you. | Lascerò una parola in margine alla prima foglia. Una sola. Poi tocca a te. |
| 7 | 1 | 13 | I was not protecting them. I was protecting whoever reads. I am no longer sure it was my place. | Non proteggevo loro. Proteggevo chi legge. Non sono più sicuro che toccasse a me. |
| 8 | 2 | 12 | A debt nobody claims is still a debt. But whom do I pay? | Un debito che nessuno reclama resta un debito. Ma a chi lo pago? |
| 9 | 3 | 14 | They swore to teach no one, and here I am, a teacher, who has learned. If I speak, I break it. If I am silent, I keep it. | Giurarono di non insegnare a nessuno, e io, maestra, ho imparato. Se parlo, rompo il patto. Se taccio, lo mantengo. |
| 10 | 4 | 11 | To write the name I need their language. To honour the oath I must lose it. I have found no way around. | Per scrivere il nome mi serve la loro lingua. Per rispettare il patto devo perderla. Un passaggio non l’ho trovato. |
| 11 | 5 | 13 | If it says “forget us”, I cannot obey: I have read it. If it says “forgive us”, I am not the one they should ask. | Se dice “dimenticaci”, non posso obbedire: ho letto. Se dice “perdonaci”, non è a me che dovevano chiederlo. |
| 12 | 6 | 12 | I counted the leaves, then the signs. Twelve and twelve. I put the book down as if it were hot. | Ho contato le foglie, poi i segni. Dodici e dodici. Ho posato il libro come se scottasse. |
| 12 | 7 | 15 | We each believed the next one would be braver. You are the next one. | Ognuno di noi ha creduto che il prossimo avrebbe avuto più coraggio. Il prossimo sei tu. |

### 13.4 Endings

| Choice | Last word | English | Italian |
|---|---|---|---|
| Write it down | forgive | You write it down. Nevori. It is the first time in centuries that someone has said it. They ask to be forgiven, and the page has no room for an answer. You leave the book open. The count is right. | La trascrivi. Nevori. È la prima volta da secoli che qualcuno lo dice. Chiedono di essere perdonati, e sulla pagina non c’è posto per una risposta. Lasci il libro aperto. Il conto torna. |
| Write it down | forget | You write it down. Nevori. They ask to be forgotten, and in the same breath they give you a name to say. You can do only one of the two. You leave the book open. The count is right. | La trascrivi. Nevori. Chiedono di essere dimenticati, e nella stessa frase ti danno un nome da dire. Puoi fare solo una delle due cose. Lasci il libro aperto. Il conto torna. |
| Erase it | forgive | You scrape twelve signs from twelve leaves. Nobody will be asked to forgive again. The words go back to being signs, the last one first. “River” goes last. The count is right. | Raschi dodici segni da dodici foglie. Nessuno dovrà più perdonare. Le parole tornano segni, a partire dall’ultima. “Fiume” se ne va per ultima. Il conto torna. |
| Erase it | forget | You scrape twelve signs from twelve leaves. They had asked to be forgotten, and somebody has listened at last. The words go back to being signs, the last one first. “River” goes last. The count is right. | Raschi dodici segni da dodici foglie. Avevano chiesto di essere dimenticati, e finalmente qualcuno li ha ascoltati. Le parole tornano segni, a partire dall’ultima. “Fiume” se ne va per ultima. Il conto torna. |

### 13.5 The count of each leaf

L2, checked by a test: what can be read is always one sign less than what the pen has counted.

| Leaf | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Top text | 18 | 15 | 18 | 20 | 16 | 17 | 18 | 17 | 20 | 14 | 15 | 18 |
| Under-text | 14 | 14 | 13 | 18 | 13 | 17 | 21 | 16 | 18 | 18 | 14 | 21 |
| Margin notes | 12 | 31 | 39 | 40 | 27 | 36 | 13 | 12 | 14 | 11 | 13 | 27 |
| Spare sign | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| **Counted by the pen** | 45 | 61 | 71 | 79 | 57 | 71 | 53 | 46 | 53 | 44 | 43 | 67 |

## 14. Sources

| Source | Status | Used for |
|---|---|---|
| Pecorella, [The Math of Idle Games, Part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) | Read in this session | Geometric cost, closed form for bulk buying, multipliers at thresholds, the problem of the newest generator that dominates (11.3) |
| Pecorella, [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii) | Read in this session | Generators that produce generators. Considered, not adopted so far |
| Pecorella, [Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Read in this session | Fractional-power prestige formulas, lifetime against per-run currency (12.2) |
| Kittens Game, [buildings.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js) | Read in this session | Order of magnitude for `r`: 29 of the 44 `priceRatio` values are 1.15, and the others go from 1.10 to 2.5 (11.3) |
| Inkle on [the language of Heaven's Vault](https://www.gamedeveloper.com/design/how-inkle-developed-its-own-ancient-language-for-i-heaven-s-vault-i-) | Read in this session | Precedent for Twin words: a translation can be wrong, there is no fail state, and it feeds the story |

## 15. Open points for the next phase

- **Choices with little weight.** See the end of 12.9.
- **Long stretches of small purchases.** The longest time between two purchases that raise output by 1% or more is 40 minutes for Active and 25 for the Optimizer, late in an edition. Something is bought every minute or two, but it changes little.
- **The opening is fragile.** Its windows hold with the current constants and little else (11.9).
- **Very short runs.** Two of the Optimizer's Scrapes come 2 and 5 minutes after the reset before. They respect the rules, but may feel hurried.
- **Texts still to write:** 60 Lexicon entries, 14 settlement lines and 6 act beats. They can be written during development within the limits in 1.7: they do not touch the numbers.
- **Checks no simulation can make:** the name Nevori read by native speakers, the texts read by someone who does not know the story, the published games in 10.2 tried by hand.
