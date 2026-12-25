# Night Exchange: Game Design Document

Working title. Status: **Phase 2 of 6, pacing and core loop (awaiting approval)**.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, core loop | Awaiting approval |
| 3 | Economy: formulas, constants, tick, offline | Not started |
| 4 | Progression, prestige, gimmick numbers, ending | Not started |
| 5 | Full simulation, strategies, sensitivity | Not started |
| 6 | Final review, limits and playtest hypotheses | Not started |

This version holds **design targets**: times, limits and rules. The formulas and constants that produce them come in phases 3 and 4. Once phase 2 is approved, thresholds change only with the owner's consent.

## 1. Concept

A telephone exchange stands between the two halves of a divided country, the **Hill** and the **Shore**. The player is the night operator. They start with a few cords and end up running the whole network. The country is invented and refers to no real state or conflict.

- **Main resource:** Calls connected.
- **Gimmick:** Open Lines. A few cords, each holding one conversation that goes on while the player is away. Its bonus keeps growing while it stays open. Closing it pays a fixed prize and frees the cord.
- **Core promise:** every return brings the next instalment of someone's story, and a number that was on screen from the first minute turns out to be the plot.

### 1.1 The truth (spoilers)

On the night the country was divided, everyone called the other side at once. The exchange was ordered to let through one call in ten: offices, deliveries, wrong numbers. Every call between people who knew each other was put on hold, and the caller heard it ring with no answer. After a while, each side believed the other had stopped caring.

The order lasts one night. It is renewed when the operator on duty signs the Register at the end of the shift. The office that wrote the order closed long ago, and only a recorded message still answers its number. The hold has lasted because every operator has kept signing.

| Act | Question the player holds | Answer at the end of the act |
|---|---|---|
| 1 | Why does nobody on the other side call any more? | They never stopped. The shift report shows as many calls from the Hill as from the Shore, every night. |
| 2 | Then where do all those calls go? | Into the Waiting counter. It is no fault: the exchange was built to hold them, and operators are paid for each call held. |
| 3 | Who is still giving the order? | Nobody. The player has renewed it with every signature. |

**Ending.** The player does not sign. The Waiting counter empties, all twelve callers reach the people they were looking for, and the player buys the last item in the shop: Direct Dialling, which lets people call each other without an operator. There is one ending. A player who signs once more simply keeps playing, and the choice comes back at the end of the next shift.

### 1.2 Clue ledger

Every clue is true from the moment it appears and can be checked against the numbers.

| Clue | First seen | Explained |
|---|---|---|
| **Waiting** rises and never falls. It starts from 0 when the player arrives, because it counts the calls held under their name | First call | End of act 2 for what it is, end of act 3 for whose it is |
| Waiting is always exactly 9 times the calls connected by hand and by equipment. A fault would not be that regular | First call | End of act 2 |
| The report counts calls from the Hill and from the Shore, and the two are always equal | Minute 2:30 | End of act 1 |
| Each Open Line shows who the caller is looking for. That person is a caller too | Minute 8:30, with the second Line | End of act 1 for the first pair |
| The pay slip works out Seniority from calls **held**, not from calls connected | First Shift Change | End of act 2 |
| Every Shift Change asks for a signature | First Shift Change | End of act 3 |
| Direct Dialling is in the shop as an outline, with no price: "On sale when nobody is waiting" | Start of act 2 | Ending |

### 1.3 What a player who skips the text still gets

The three turns are also visible in the interface, without any prose.

| Turn | What the numbers show |
|---|---|
| 1 | Two equal counts, Hill and Shore, printed large on the first shift report. Two Lines with "looking for" icons that point at each other |
| 2 | A pay slip with one line: calls held, then Seniority earned. The label of the Waiting counter changes to "Held by you" |
| 3 | The Register gets a second button, "Do not sign". When pressed, the counter runs down to zero and production soars |

The conversations also matter to this player as a system. Each caller has their own rule, growth speed and prize (5.4), and closing a pair together pays more (5.6).

### 1.4 Story rules

1. A question is open within the first 3 minutes.
2. Every new thing appears as an outline before it can be reached.
3. Each act answers its question and opens a larger one.
4. Text never blocks production. It opens in a side card, has no timer, and stays in the **Record** to be read again. Bonuses grow whether or not the text is read.
5. An instalment has about 40 words and never more than 60. A Register note has about 25 and never more than 35.
6. Story progress is never lost in a reset or when a Line is closed.
7. Nothing essential is in a single conversation or note, because players choose whom to listen to. The three turns are always shown to everyone.
8. When the game ends, every text not yet heard is added to the Record.

### 1.5 Text count

| Texts | Count | Words each | Words |
|---|---|---|---|
| Opening beats | 5 | 40 | 200 |
| Conversations: 12 callers, 5 instalments each | 60 | 40 | 2,400 |
| Register notes left by earlier operators | 24 | 25 | 600 |
| Act turns | 3 | 40 | 120 |
| Reunions during the Release, one per pair | 6 | 40 | 240 |
| Ending | 2 | 40 | 80 |
| **Total per language** | **100** | | **about 3,650** |

Farewells are one short line for each caller and are not counted. The game ships in Italian and English, with all text in one string table per language.

**How much text at each return.** On arrival the player hears at most 2 texts, about 80 words or half a minute. After that, texts come at least 20 minutes of online time apart. A "Listen now" button plays the next one at once for those who want it. The first 10 minutes of the game are scripted and ignore this spacing.

**Register notes fill the gaps.** From act 2, a note arrives when 40 minutes online have passed without a new text, or when a session starts with no instalment to hear. They can be read in any order inside their act: 6 belong to act 2 and 18 to act 3.

## 2. Players and bots

A **purchase** is one button press that spends a currency, whatever the quantity. Automatic purchases do not count. "Day N" is a 24-hour block counted from the start of the game (`t = 0`).

| | Active | Optimizer | Idle |
|---|---|---|---|
| `t = 0` | 20:30 | 20:30 | 22:00 |
| Online | 20:30–22:15, 07:30–08:00, 13:00–13:45 (3 h a day) | Same as Active | First 10 min, then 2 min every 8 h |
| Longest gap | 9 h 15 min | 9 h 15 min | 8 h |
| Looks at the shop | Every 4 s | Every 2 s | Every 4 s |
| Connecting by hand, first 10 min | 4 calls/s | 6 calls/s | 4 calls/s |
| By hand, minutes 10–30 online | 2 calls/s | 3 calls/s | None |
| By hand, first 2 min after a reset | 4 calls/s | 6 calls/s | 4 calls/s |
| Lamps answered while online (5.3) | 80% | 95% | 80% in the first 10 min, then none |

Holding the button connects 4 calls/s, so no fast clicking is needed. The game accepts at most 8 calls/s. The sessions have different lengths on purpose: a short morning visit and a long evening one put different pressure on the pacing.

### 2.1 Purchase rules

- **Active.** Buys an affordable upgrade first, then the most expensive equipment it can afford. It saves only when the next new item is less than 20 s away at the current rate. Uses ×10 as soon as it can pay for it.
- **Optimizer.** Goes for the lowest payback (cost / increase in current output) among everything visible, in quantities of 1 and 10, and waits for it. Items that do not raise output are bought when they cost at most 5% of the calls connected in the run.
- **Idle.** Plays its first 10 minutes like Active. In checks it makes the same choices but never saves, and buys the largest quantity it can. It stops when the check ends or nothing is affordable.

### 2.2 Line rules

- **Active** follows the stories. It fills a free cord with the caller it has heard least. It closes a Line when the prize is ready and that caller has nothing new to say for now. Otherwise it holds.
- **Optimizer** compares two values at every visit: the production lost by restarting a Line from zero, and the production the prize will add before the next Transfer. It closes when the second is larger, and opens the caller with the best result until its next visit.
- **Idle** acts only during checks. It closes at most one Line per check, the ready one whose bonus has the least left to grow, and opens the slowest-growing caller among those with something new to say, because it will be away for 8 hours. If nobody has anything new, it opens the slowest-growing caller of all.

### 2.3 Prestige rules

`G` is the permanent multiplier after the reset divided by the one before it. The same rules apply to both layers, each with its own `G`. The first reset of a layer is made as soon as it is unlocked, if the time left in the session allows it.

- **Active.** Resets when `G ≥ 1.5`, there has been no purchase for 60 s, and at least 20 min of the session are left.
- **Optimizer.** Resets when `log(G) / elapsed run time` starts to fall, with at least 20 min of the session left.
- **Idle.** Resets at the start of a check when `G ≥ 1.5` and spends the rest of the check rebuilding.
- **All three** refuse to sign the first time the Release is offered.

### 2.4 The bots must differ

At least 20% of the first 200 purchases must differ between Active and Optimizer, position by position, and their completion times must differ by at least 10%. If not, the rules are corrected before any balancing.

## 3. Pacing curve

### 3.1 Time to next purchase

"Target" is the median the economy aims for: missing it raises a warning. "Limit" is pass/fail.

| Stage | Active target | Optimizer target | Limit (both) |
|---|---|---|---|
| Minutes 0–10 | 8–15 s | 8–15 s | 30 s |
| Minutes 10–60 | 15–40 s | 10–45 s | 10 min |
| Minute 60 to the first Shift Change | 25–75 s | 10–90 s | 10 min |
| Act 2 | 30–120 s | 15–150 s | 10 min |
| Act 3 | 60–180 s | 30–240 s | 10 min |

The 10-minute limit does not apply while a prestige is available. The Optimizer's targets are wider because it waits for the best purchase and then makes several in a row.

**Opening workload.** The opening asks for 4 to 7.5 purchases per minute, with a limit of 8 per minute over the 10 minutes. Buying ×10 unlocks around minute 15. If the simulation goes over the limit, ×10 moves earlier or early costs go up.

### 3.2 First 10 minutes (all profiles)

| Time | New element | Accepted window |
|---|---|---|
| 0:00 | One lit lamp, first line of text, outline of the dark board. The first call shows Connected 1, Waiting 9 | Fixed |
| 0:20 | First Headset | ≤ 0:30 |
| 1:00 | Jack Panel | 0:40–1:30 |
| 1:30 | A line of text opens the question: every caller tonight asks whether the other side still exists | 1:00–2:15 |
| 2:30 | The report: calls from the Hill, calls from the Shore | 1:45–3:00 |
| 3:30 | Lamps (5.3) | 2:45–4:30 |
| 4:45 | Desk | 3:45–6:00 |
| 6:00 | First cord. Ada is on the line | 5:00–7:00 |
| 8:30 | Second cord. Teo is on the line, looking for Ada | 7:00–9:30 |
| 9:30 | Shift quota: the bar that leads to the first Shift Change | 8:30–11:00 |

Two new things are never more than 2 min 30 s apart. The player has heard at least 5 texts by minute 10.

### 3.3 First hour and first day

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| Buy ×10, Selector | 15 min (10–20) | 14 min (9–20) | First check (8 h) |
| Third caller rings, so there are more callers than cords | 20 min (14–28) | 18 min (12–28) | First check (8 h) |
| Relay Rack | 35 min (25–50) | 30 min (20–45) | By the second check (16 h) |
| Fourth caller rings | 40 min (30–55) | 36 min (25–55) | By the second check (16 h) |
| First prize ready, Address Book opens | 70 min (62–85) | 70 min (62–85) | First check (8 h) |
| First Shift Change | 1 h 25 min online (1 h 05 min–2 h) | 1 h 15 min online (55 min–1 h 50 min) | Second check (16 h), third (24 h) at the latest |
| Shift Changes by the end of day 1 | 2–3 | 2–4 | 0–1 |

The first evening session lasts 1 h 45 min, so Active should reach the first turn of the story in its first sitting. If it misses, the reset happens the next morning. That passes, but the script reports it.

### 3.4 Prestige and ending

Days elapsed from the start. The window in brackets is pass/fail.

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| First Transfer (end of act 2) | 3 (2–4.5) | 2.5 (1.5–4) | 6 (4–8.5) |
| Second Transfer | 5.5 (4–8) | 4.5 (3–6.5) | 10.5 (7–14.5) |
| Third Transfer | 7.5 (5.5–11) | 6.2 (4.5–9) | 14.5 (10–20) |
| **Release (game complete)** | **9 (7–14)** | **7.5 (5.5–11.5)** | **18 (13–24)** |

- **Active:** 9 days are 27 hours online. Rather short inside the 1–2 weeks requested, because the 100 texts have to feed every session.
- **Optimizer:** about 17% sooner than Active. A larger gap would mean that playing by instinct is punished.
- **Idle:** 18 days are 54 checks and about 2 hours of play in total. Twice the time of Active is the target: if the gap were small, active play would not matter, and beyond 24 days the callers would run out of things to say.

Active should make about 14 Shift Changes: 5 before the first Transfer, then about 4, 3 and 2. This is reported, not judged.

## 4. Pass/fail thresholds

The script prints a warning when a value is within 20% of its limit.

| ID | Check | Pass |
|---|---|---|
| T1 | Active completes the game | 7–14 days |
| T2 | Optimizer completes the game | 5.5–11.5 days, and at least 10% sooner than Active |
| T3 | Idle completes the game | 13–24 days |
| T4 | Unlock and prestige times | Inside every window in 3.2, 3.3 and 3.4 |
| P1 | Time to next purchase, first 10 min, all profiles | ≤ 30 s |
| P2 | Time to next purchase online after that, Active and Optimizer | ≤ 10 min, unless a prestige is available |
| P3 | Purchases per minute, first 10 min | ≤ 8 on average |
| P4 | Idle checks with at least one meaningful decision | 100% |
| P5 | First purchase or reset in every idle check | ≤ 10 s after arrival |
| R1 | After each reset, Active and Optimizer return to the previous peak | ≤ 1/3 of the **online** time the previous run took to reach it |
| R2 | The same in elapsed time, and both measures for Idle | Reported only |
| A1 | Attended output / unattended output, same state, from minute 15 online | 1.5–3 at all times, 1.9–2.3 on average for Active |
| A2 | Attended output / output while away, with the best Lines for being away | ≥ 1.5 |
| A3 | Connecting by hand at 4 calls/s / unattended output, at minute 60 online | ≤ 10% |
| L1 | Always holding and always closing, each compared with the Optimizer's mixed play | Each 3–15% slower to complete the game |
| L2 | Prizes ready in the Optimizer's game that are left on hold for at least another hour | 25–75%, with both choices made in each act |
| L3 | Share of cord time taken by any one caller in the Optimizer's game, from act 2 | ≤ 35% |
| S1 | Longest time online without a new text, Active and Optimizer | ≤ 45 min |
| S2 | Idle checks with at least one new text | ≥ 75%, and never 2 checks in a row without |
| S3 | Texts heard in the first 10 min, all profiles | ≥ 5 |
| S4 | Texts delivered by the game on arrival | ≤ 2 |
| F1 | Peak output during the Release / attended output just before | ≥ 100 |
| F2 | Calls paid by the Release | Equal to Waiting when it starts, within rounding, and the counter ends at exactly 0 |
| F3 | Length of the Release | 3–6 min online |
| C1 | Alternative strategies for each main choice | Finish within 15% of each other, or each wins in a documented context |
| B1 | Bots differ | As in 2.4 |
| X1 | ±20% on key parameters | T, P, R, A, L, S and F still pass, or the safe range is documented |

**Meaningful decision.** A worthwhile prestige (`G ≥ 1.5`), a newly unlocked choice, or purchases in that check that raise output by at least 10% in total. A new caller counts as a new choice. A prize that has become ready does **not** count, or the check would pass almost by itself. The script reports the result with it as well.

**How the peak is measured (R1).** The peak is the highest unattended output of the previous run: for a Shift Change, the previous shift; for a Transfer, all the time spent in the previous post. The pass/fail measure is time online, for two reasons. It is the time the player lives through. It is also the stricter one here: bots reset only with at least 20 minutes left, so the return normally takes place inside one session, while the previous run also had nights that elapsed time would add to its length. If a return does not finish within its session, the script flags it and shows both measures.

**Why A1 starts at minute 15.** Before that, connecting by hand is most of the output and the ratio says nothing. The first 2 minutes after a reset are left out for the same reason.

## 5. Core loop

1. Calls are connected by hand, by equipment, and by answering lamps.
2. Connected calls buy more equipment and upgrades.
3. For each call connected, 9 are held and Waiting grows.
4. Cords hold Open Lines. Each raises something for as long as it stays open, and tells a story.
5. Closing a Line pays Names, which buy lasting improvements until the next Transfer.
6. When the quota is reached the player can sign the Register: a Shift Change resets the equipment and pays Seniority for the calls held.

### 5.1 Resources

| Resource | Source | Spent on | Lost in |
|---|---|---|---|
| Calls connected | Hand, equipment, lamps, the Release | Equipment and upgrades | Shift Change, Transfer |
| Waiting | 9 for each call connected by hand, equipment or lamps | Nothing. Released at the end | Never |
| Names | Closing a Line whose prize is ready | Address Book: lasting improvements | Transfer |
| Seniority | Shift Change, from the calls held in that shift | Permanent upgrades of layer 1 | Transfer |
| Clearance | Transfer | Permanent upgrades of layer 2 | Never |

### 5.2 Equipment and upgrades

| # | Equipment | Italian name | Available from |
|---|---|---|---|
| 1 | Headset | Cuffia | Start |
| 2 | Jack Panel | Pannello | Act 1 |
| 3 | Desk | Postazione | Act 1 |
| 4 | Selector | Selettore | Act 1 |
| 5 | Relay Rack | Telaio di relè | Act 1 |
| 6 | Repeater | Ripetitore | Act 1, shortly before the first Shift Change |
| 7 | Trunk Route | Dorsale | After the first Shift Change |
| 8 | Switch Hall | Sala di commutazione | Later in act 2 |
| 9 | Radio Link | Ponte radio | After the first Transfer |
| 10 | Automatic Exchange | Centrale automatica | After the second Transfer |
| Last | Direct Dialling | Teleselezione | Only when Waiting is 0 |

The next item is always visible as an outline. Upgrades double one item, strengthen connecting by hand, or let two items support each other. Kinds and numbers come in phase 3.

### 5.3 Lamps (active play)

Lamps light up on the board while the game is open. Tapping one connects a priority call worth several seconds of current output. Up to **6 lamps** wait on the board with no penalty: the seventh simply does not light. Dragging a finger across the board answers them all.

| | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| A new lamp every | 10 s | 20 s | 30 s |
| The board is full after | 1 min | 2 min | 3 min |

- The value of a lamp grows with the interval, so the total stays the same while the attention asked falls to a third.
- **Attended output is 2.1 times unattended output** for a player who answers 80% of the lamps. The Optimizer, at 95%, gets about 2.3.
- **Why 2.1.** It is the middle of the 1.5–3 range in proportion (the geometric mean is 2.12), so Lines that favour attended play and Lines that favour absence have the same room to move the ratio. Three hours online a day add 3.3 hours of production, about 14%. The real advantage of active play is buying and resetting at the right time.
- Lamps do not light while the player is away and are never automated.
- Lamps are work that piles up. There is no state to keep up, and nothing gets worse if the player looks away.

### 5.4 Open Lines (gimmick)

A Line needs a cord. The player chooses who gets it.

| | Act 1 | Act 2 | After the first Transfer | After the second Transfer |
|---|---|---|---|---|
| Cords | 1, then 2 | 3 | 4 | 5 |
| Callers known | 4 | 5 to 8 | 9 to 10 | 11 to 12 |

There are always more callers than cords, and **only an open Line gives its bonus**. The limit is permanent, so the choice never turns into an order of discovery.

**Growth.** The bonus rises from the moment the Line opens, online and offline alike, and never stops rising. It rises quickly at first and then more and more slowly towards a ceiling, so it cannot run away.

**Temperament.** Each caller has one of three. The ceiling and the prize grow with the wait.

| Temperament | Half of the ceiling after | Prize ready after | Suits |
|---|---|---|---|
| Brief | 30 min | 1 h | A session at the screen |
| Steady | 2 h | 4 h | The hours between two sessions |
| Long | 5 h | 10 h | Nights and players who check in rarely |

**Closing.** Once the prize is ready the player can say goodnight. This pays that caller's fixed number of Names, which does not depend on how much longer the Line stayed open, and the bonus drops to zero. Hanging up earlier frees the cord and pays nothing. A closed caller can be called again at once and starts from zero.

**Resets.** Lines stay open through a Shift Change with their full bonus, which speeds up the next shift. A Transfer closes them all and pays the prizes that are ready.

**What the bonus raises**

| Family | Raises | Limit on the total |
|---|---|---|
| Traffic | All output | None beyond the ceilings |
| Nights | Output while away | +30% |
| Hands | Value of lamps | +45% |
| Ledger | Seniority from the next Shift Change | None beyond the ceilings |
| Trust | Growth speed of the other Lines | None beyond the ceilings |

The two limits protect A1 and A2: 2.1 / 1.3 = 1.6 at the lowest, and 1 + 0.95 × 1.375 × 1.45 = 2.9 at the highest. Here 1.375 is the extra output of a player who answers every lamp, the value that gives 2.1 at 80%.

### 5.5 Hold or close

Holding is worth production **now**. Closing is worth an improvement that lasts **until the next Transfer**. The right answer therefore depends on how much of the post is left.

| Situation | Better choice | Why |
|---|---|---|
| Just after a Transfer | Close when ready | The improvement works for days, and the bonus rebuilds in hours |
| Near the end of a post | Hold | The prize would have no time to pay back |
| The next entry in the Address Book costs many Names | Hold | Each entry costs more than the last for the same effect |
| About to leave for the night | Close a ready Line, then open a Long caller | The slow start happens while the player sleeps |
| Just before a Shift Change | Hold | The bonus survives the reset and speeds up the return |
| Someone unheard is ringing and there is no free cord | The player's own choice | This is where story and numbers pull apart |

Three guards keep the choice open:

1. The bonus slows down, so holding forever has a falling return.
2. The prize is fixed and has a waiting time, so closing at once and reopening pays nothing.
3. Address Book entries get dearer, so closing forever has a falling return too. Names are lost at a Transfer, so the question starts again in every post.

**What the player sees.** Each Line shows its bonus now, its bonus in 8 hours, the Names it pays, and what those Names would buy. The game does not say which choice is better.

L1 requires both pure strategies to lose to mixed play by 3–15%: less would mean the choice is empty, more would mean a trap. If one fails, the first parameters to change are the effect and price growth of Address Book entries.

### 5.6 The twelve callers

Six pairs, one from each side, each looking for the other.

| # | Caller | Side | Looking for | Story | Family | Temperament | Rings in |
|---|---|---|---|---|---|---|---|
| 1 | Ada | Hill | Teo | Repaired telephone lines. They had a wedding date | Traffic | Steady | Act 1, scripted |
| 2 | Teo | Shore | Ada | Keeps the lamp lit in the window she would recognise | Hands | Brief | Act 1, scripted |
| 3 | Bruna | Hill | Ivo | Her brother left after a quarrel, the day before | Nights | Long | Act 1 |
| 4 | Ivo | Shore | Bruna | Wants to say he was wrong, and rehearses it with the operator | Trust | Steady | Act 1 |
| 5 | Marta | Hill | Nino | A teacher with one unmarked exam paper | Ledger | Steady | Act 2 |
| 6 | Nino | Shore | Marta | The pupil, now grown up, who still wonders about the mark | Traffic | Brief | Act 2 |
| 7 | Oto | Hill | Irma | A chess game played by phone, stopped at move 23 | Trust | Long | Act 2 |
| 8 | Irma | Shore | Oto | Has found the winning move and does not want to win | Hands | Steady | Act 2 |
| 9 | Lea | Hill | Vera | Was four years old that night. Remembers a song, not the words | Nights | Steady | Act 3 |
| 10 | Vera | Shore | Lea | Knows the words | Traffic | Long | Act 3 |
| 11 | Elsa | Hill | The Office | The operator before the player. Wants permission to have stopped | Ledger | Brief | Act 3 |
| 12 | The Office | Shore | Nobody | A recorded message: if no one answers, sign and carry on | Ledger | Long | Act 3 |

**When instalments come.** They follow the time the Line has been open, summed over all its openings: 2 min for the first, then 25 min, 4 h, 8 h and 12 h, each counted from when the previous one was heard. The clock stops while an instalment is waiting, so each caller has at most one ready. Callers and late instalments are released step by step along each act:

| Instalments | Act 1 | Act 2 | Act 3 |
|---|---|---|---|
| Callers 1–4 | 1 to 3 | 4 | 5 |
| Callers 5–8 | | 1 to 3 | 4 and 5 |
| Callers 9–12 | | | 1 to 5 |
| Total available | 12 | 16 | 32 |

**Ten seconds.** From the first Transfer, when two people of the same pair are both open with their prizes ready, the player can close them together. They hear each other for ten seconds, then the exchange puts them on hold again. The counters do not change. This pays more Names than two separate goodnights but needs two cords at the same time, so it is a plan to weigh against holding the two best Lines.

### 5.7 Waiting and its role in the economy

The role is fixed now, so that the finale can be calculated from the start.

1. **It is a measure, never a multiplier.** Waiting gives no bonus before the Release, so it cannot unbalance any run however long it accumulates.
2. **It is always 9 times** the calls connected by hand, equipment and lamps in the whole game. Its final size is therefore known from lifetime production.
3. **Its growth in a shift is what Seniority is calculated from.** This is only another way to write "calls connected in the shift", but it tells the player what the job really is.
4. **It pays out once,** in the last run, when nothing is left to reset. An explosion there cannot leak into another run.

### 5.8 The Release

1. After the third Transfer, reaching the quota offers the Register with two buttons: "Sign" and "Do not sign".
2. When the player does not sign, nothing is held any more and Waiting starts to run out: slowly at first, then faster and faster, for about 4 minutes online. It pauses if the game is closed, so nobody misses it. For Idle the check lasts until it ends.
3. Every call released counts as connected. Lifetime calls therefore become 10 times what they were, plus the few minutes of normal production in between.
4. All twelve Lines light up at once with no need for cords, and the six reunions arrive one at a time.
5. All remaining equipment goes on sale, so the player can spend the flood.
6. When Waiting reaches 0, Direct Dialling goes on sale. Its price is at most half of the calls released, so it is always within reach. Buying it ends the game: the board goes dark line by line, because nobody needs it any more. The last button is "Take off the headset".

F1 asks for at least 100 times normal output. With a 4-minute Release this already holds if lifetime calls equal 45 minutes of production at the final rate: 9 × 45 min / 4 min is about 101.

## 6. Prestige layers

| | Layer 1: Shift Change | Layer 2: Transfer | Finale: the Release |
|---|---|---|---|
| Italian name | Cambio turno | Trasferimento | Il rilascio |
| Role | Rebuild faster | Move to another post, with another reason to hold or to close | End the story |
| Unlocked by | Shift quota | Total Seniority earned in the post | Shift quota, after the third Transfer |
| Resets | Calls, equipment, upgrades | The same, plus Seniority, Names and open Lines | Nothing |
| Gives | Seniority | Clearance | The ending |
| New beyond speed | Third cord, pay slip, new callers | Choice of post, one more cord each of the first two times, Ten seconds | All Lines open, Direct Dialling |
| First time, Active | Day 1 | Day 3 | Day 9 |
| Times, Active | About 14 | 3 | 1 |

**The choice of post** changes the answer to "hold or close". The same post can be chosen again.

| Post | Italian name | Favours |
|---|---|---|
| Listening Room | Sala d'ascolto | Holding: Lines have a higher ceiling |
| Directory | Archivio | Closing: prizes are ready sooner |
| Machine Hall | Sala macchine | Equipment: Lines matter less, purchases more |

Numbers, currencies and the choice inside layer 1 are defined in phase 4. Three resets of layer 2 and a finale are enough: a third layer would add upgrades but no new question.

## 7. What the player does, from active to idle

| Stage | Main activity | Attention asked | What becomes automatic |
|---|---|---|---|
| Minutes 0–10 | Connecting by hand, buying every 8–15 s | Constant | Nothing |
| Minutes 10–30 | Buying, answering lamps, choosing the first callers | High | Connecting by hand stops mattering |
| Rest of act 1 | Saving for new equipment, reaching the quota | Medium | Buying ×10 |
| Act 2 | Holding or closing, planning Shift Changes | Medium, in short sessions | The cheapest equipment is bought automatically |
| Act 3 | Choosing posts, arranging pairs | Low, few decisions with large effects | All equipment except the three dearest |
| Release | One decision, then watching | One decision | Everything |

**How the shift works.** Connecting by hand fades within the first hour. Lamps come less often in each act. Cheap purchases become automatic. Meanwhile, the most valuable callers are the slow ones, so the best decisions of act 3 take a minute to make and hours to pay off.

**Offline.** Equipment works at its unattended rate, Lines keep growing and instalments keep coming. Being present already pays through lamps, so a second penalty for being away is not planned. Method, efficiency and cap are set in phase 3.

## 8. What makes it different

### 8.1 Nearby games

Two web searches in this session found telephone operator games but no idle or incremental one. They were seen only in search results, not played.

| Game | What it is, from the search result | Difference |
|---|---|---|
| [Switchboard](https://jqhy.itch.io/switchboard) (jqhy) | Story about an operator in 1952 who earns money for the family | Played in one sitting, no growth and no progress while away |
| [Switchboard Operator](https://brownrisdgames.itch.io/switchboard-operator) | Point-and-click mystery where slow connections get you fired | Punishes slowness. Night Exchange never does |
| [Call & Connect](https://mrscientist.itch.io/callandconnect), [Telephone Trouble](https://gallsy.itch.io/telephone-trouble), [Hello, Operator](https://qtip.itch.io/hello-operator) | Timed arcade: connect as many calls as possible | Accuracy and speed are the game |

A third search, for idle games with a bonus that grows while held and a prize for letting go, found nothing close. One search proves little, so originality of the mechanic is a hypothesis.

### 8.2 The author's other projects

| Project | Its mechanic | Here |
|---|---|---|
| Orogeny | Layers buried in order, bonuses between neighbours, a flood charged by clicks, a climate that changes each run | No order and no neighbours. Lines are opened and closed at any time. A pair matters only when closed together. Lamps charge nothing |
| Before Dawn | One target at a time revealed for good, a needle to bring back to the centre, a few places fixed for the whole run, a counter that absorbs a share of output | A Line pays by lasting and can be cashed in. Lamps pile up and there is nothing to keep steady. Cords can be reassigned at any moment. Waiting takes nothing from the player |
| Palimpsest | A lexicon of permanent bonuses that apply everywhere, with two readings for some words | Bonuses are temporary and need a cord |

Orogeny and Palimpsest are compared on the owner's description, not on their code. One resemblance remains in the plot: in Before Dawn too, the player learns that they have been running the machine all along. Here they learn it from their own signature, and it is the last answer rather than the second.

## 9. Platform and interface

- **Desktop:** the board and the Lines in the centre, equipment on the right, the Record on the left. Connected and Waiting are always side by side at the top.
- **Mobile:** counters, Lines and lamps on top, with equipment, Address Book and Record in tabs below. Every action works with one thumb.
- Text contrast is at least 4.5:1, movement stops with `prefers-reduced-motion`, and lamps differ by shape as well as colour.
- The economy has no random elements.

| English | Italian |
|---|---|
| Hill, Shore | Monte, Costa |
| Calls connected, Waiting | Chiamate collegate, In attesa |
| Open Line, cord, lamp | Linea aperta, cavo, spia |
| Say goodnight, hang up | Dai la buonanotte, riaggancia |
| Names, Address Book | Nomi, Rubrica |
| Seniority, Clearance | Anzianità, Nulla osta |
| Register, Record, shift quota | Registro, Racconti, quota del turno |
| Sign, Do not sign | Firma, Non firmare |

## 10. Sources

"Read" means that the page or file was opened while writing this document. Nothing here is quoted from memory.

| Source | Status | Used for |
|---|---|---|
| Anthony Pecorella, [The Math of Idle Games, Part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) | Read | Definition of a good purchase as income over cost, used for the Optimizer. Formulas in phase 3 |
| [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii) | Read | Keeping old generators relevant, to be used in phase 3 |
| [Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Read | Prestige currency from the current run or from the whole game, to be used in phase 4 |
| Kittens Game, [buildings.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js) | Price ratios read | Range of price growth, to be used in phase 3 |

The times, limits and shares in this version are design choices with the reasons given next to them. They do not come from these sources.
