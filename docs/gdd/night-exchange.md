# Night Exchange: Game Design Document

Working title. Status: **Phase 4 of 6, progression and prestige (awaiting approval)**.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, core loop | Approved |
| 3 | Economy: formulas, constants, tick, offline | Approved |
| 4 | Progression, prestige, gimmick numbers, ending | Awaiting approval |
| 5 | Full simulation, strategies, sensitivity | Not started |
| 6 | Final review, limits and playtest hypotheses | Not started |

Sections 2 to 4 hold the approved **design targets**. Section 10 holds the formulas and constants that produce them, and section 11 the two layers of prestige and the ending. The tables of both are written by `node sim/night-exchange/run.mjs` from `sim/night-exchange/config.mjs`, so the document and the code cannot disagree. Thresholds change only with the owner's consent.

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

**Register notes fill the gaps.** From act 2, a note arrives when 40 minutes online have passed without a new text, or when a session starts with no instalment to hear. They can be read in any order inside their act: 10 belong to act 2 and 14 to act 3.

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

All three leave to the automation the items that buy themselves (11.6), and the upgrades of those items.

- **Active.** Buys an affordable upgrade first, then the most expensive equipment it can afford. It saves only when the next new item is less than 20 s away at the current rate. Uses ×10 as soon as it can pay for it.
- **Optimizer.** Goes for the lowest payback among what it can pay for within 5 minutes, in quantities of 1 and 10, and waits for it. Payback is the time needed to save up, plus cost / increase in current output. Once it has chosen, it does not change its mind.
- **Idle.** Plays its first 10 minutes like Active. In checks it makes the same choices but never saves, and buys the largest quantity it can. It stops when the check ends or nothing is affordable.

### 2.2 Line rules

- **Active** follows the stories. It fills a free cord with the caller it has heard least. It closes a Line when the prize is ready, that caller has nothing new to say for now, and someone else does. Otherwise it holds.
- **Optimizer** compares two values at every visit: the production lost by restarting a Line from zero, and the production the prize will add before the next Transfer. It closes when the second is larger, and opens the caller with the best result until its next visit.
- **Idle** acts only during checks. It closes at most one Line per check, the ready one whose bonus has the least left to grow, and opens the slowest-growing caller among those with something new to say, because it will be away for 8 hours. If nobody has anything new, it opens the slowest-growing caller of all.

### 2.3 Prestige rules

`G` is the permanent multiplier after the reset divided by the one before it. The same rules apply to both layers, each with its own `G`. The first reset of a layer is made as soon as it is unlocked, if the time left in the session allows it.

- **Active.** Resets when `G ≥ 3` and at least 20 min of the session are left.
- **Optimizer.** Resets when `G ≥ 3` and `log(G) / elapsed run time` starts to fall, with at least 20 min of the session left.
- **Idle.** Resets at the start of a check when `G ≥ 1.5` and spends the rest of the check rebuilding.
- **Transfers.** All three move as soon as the Transfer is open and its own `G ≥ 1.5`.
- **All three** refuse to sign the first time the Release is offered.

Why 3 for the two players at the screen is explained in 11.3.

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

**The first shift lasts at least 65 minutes from the second cord.** The Register needs both the quota and this time, which also runs while the player is away. Without it the Optimizer reached the quota before the first prize was ready, and would have reset without ever meeting the question of holding or closing. Later shifts last at least 45 minutes, open or closed (11.3).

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
| Seniority | Shift Change, from the calls held in the post | Nothing: each point raises all output, and the total opens the next Transfer | Transfer |
| Clearance | Transfer | Nothing: each point raises all output | Never |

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
| 8 | Switch Hall | Sala di commutazione | After the second Shift Change |
| 9 | Radio Link | Ponte radio | After the first Transfer |
| 10 | Automatic Exchange | Centrale automatica | After the second Transfer |
| Last | Direct Dialling | Teleselezione | Only when Waiting is 0 |

The next item is always visible as an outline that shows its price and how many units of the previous item it needs. Upgrades double one item, strengthen connecting by hand, or improve the **wiring**, which makes every piece of equipment add a little to all output. Numbers are in 10.4.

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

1. After the third Transfer, a signature that would bring Seniority to the total in 11.2 offers the Register with two buttons: "Sign" and "Do not sign".
2. When the player does not sign, nothing is held any more and Waiting starts to run out: slowly at first, then faster and faster, for about 4 minutes online. It pauses if the game is closed, so nobody misses it. For Idle the check lasts until it ends.
3. Every call released counts as connected. Lifetime calls therefore become 10 times what they were, plus the few minutes of normal production in between.
4. All twelve Lines light up at once with no need for cords, and the six reunions arrive one at a time.
5. All remaining equipment goes on sale, so the player can spend the flood.
6. When Waiting reaches 0, Direct Dialling goes on sale. Its price is every call the player has, so it is always within reach and nothing is left to spend. Buying it ends the game: the board goes dark line by line, because nobody needs it any more. The last button is "Take off the headset".

F1 asks for at least 100 times normal output. With a 4-minute Release this already holds if lifetime calls equal 45 minutes of production at the final rate: 9 × 45 min / 4 min is about 101.

## 6. Prestige layers

| | Layer 1: Shift Change | Layer 2: Transfer | Finale: the Release |
|---|---|---|---|
| Italian name | Cambio turno | Trasferimento | Il rilascio |
| Role | Rebuild faster | Move to another post, with another reason to hold or to close | End the story |
| Unlocked by | Shift quota, and a minimum time | Total Seniority earned in the post | Total Seniority earned in the fourth post |
| Resets | Calls, equipment, upgrades | The same, plus Seniority, Names and open Lines | Nothing |
| Gives | Seniority | Clearance | The ending |
| New beyond speed | Third cord, pay slip, new callers, a plan for each shift | Choice of post, one more cord each of the first two times, Ten seconds | All Lines open, Direct Dialling |
| First time, Active | Day 1 | Day 3 | Day 9 |
| Times, Active | 11 | 3 | 1 |

**The choice of post** changes the answer to "hold or close". The same post can be chosen again.

| Post | Italian name | Favours |
|---|---|---|
| Listening Room | Sala d'ascolto | Holding: Lines have a higher ceiling |
| Directory | Archivio | Closing: prizes pay three times the Names |
| Machine Hall | Sala macchine | Equipment: Lines matter less, purchases more |

Numbers, formulas and the choice inside layer 1 are in section 11. Three resets of layer 2 and a finale are enough: a third layer would add upgrades but no new question.

## 7. What the player does, from active to idle

| Stage | Main activity | Attention asked | What becomes automatic |
|---|---|---|---|
| Minutes 0–10 | Connecting by hand, buying every 8–15 s | Constant | Nothing |
| Minutes 10–30 | Buying, answering lamps, choosing the first callers | High | Connecting by hand stops mattering |
| Rest of act 1 | Saving for new equipment, reaching the quota | Medium | Buying ×10 |
| Act 2 | Holding or closing, planning Shift Changes | Medium, in short sessions | The 4 cheapest items buy themselves |
| Act 3 | Choosing posts, arranging pairs | Low, few decisions with large effects | The 7 cheapest items, then 8, then 9 |
| Release | One decision, then watching | One decision | Everything |

**How the shift works.** Connecting by hand fades within the first hour. Lamps come less often in each act. Cheap purchases become automatic. Meanwhile, the most valuable callers are the slow ones, so the best decisions of act 3 take a minute to make and hours to pay off.

**Offline.** Equipment works at its unattended rate, Lines keep growing and instalments keep coming. Being present already pays through lamps, so there is no second penalty for being away. Method and cap are in 10.6. Automatic purchases act only while the game is open, starting the moment it is opened.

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
| Full Staff, Long Watch, Overtime | Squadra al completo, Veglia lunga, Straordinario |
| Night Desk | Banco di notte |
| Register, Record, shift quota | Registro, Racconti, quota del turno |
| Sign, Do not sign | Firma, Non firmare |

## 10. Economy

All formulas are in `sim/night-exchange/economy.mjs`, a pure module: no clock, no random numbers, no files and no page access. The game can import it unchanged, together with `config.mjs`. This section covers the economy inside one shift. Seniority, Clearance, posts, later quotas and the Release are in section 11.

### 10.1 Symbols

| Symbol | Meaning |
|---|---|
| `b_i`, `p_i`, `n_i` | Price of the first unit, output of each unit and units owned of item `i` |
| `r` | Price growth, the same for every item |
| `N` | Pieces of equipment owned, all items together |
| `w` | Sum of the wiring upgrades bought |
| `B` | Address Book entries bought in this post |
| `u`, `h`, `c` | Age of a Line, time to half of its ceiling, ceiling |
| `T`, `A`, `H`, `V` | Sum of the open Lines' bonuses for Traffic, Nights, Hands and Trust |
| `q`, `e` | Lamp share and time between lamps |
| `m`, `g` | Multipliers of the ceilings and of the growth speed of Lines, from plan and post |

### 10.2 Prices

```text
price of the next unit     b_i * r^n_i
price of k units           b_i * r^n_i * (r^k - 1) / (r - 1)
most units for C calls     floor( log_r( C * (r - 1) / (b_i * r^n_i) + 1 ) )
item i goes on sale        with needs_i units of item i-1
item upgrade               3.5 * b_i * r^at
Address Book entry         ceil( 1.6^B ) Names
```

After the logarithm the code moves the result up or down by one unit if rounding made it wrong.

**Why r = 1.18.** Every purchase is a press, and presses must not become mechanical. For the same thousandfold rise in price, `r = 1.15` asks for about 49 units and `r = 1.18` for about 42, which is 16% fewer. The value is high for the genre but inside its range: 1.07 for the first business of AdVenture Capitalist, 1.1 in Derivative Clicker, and in the building file of Kittens Game 1.15 for 29 of the 44 ratios declared, with the others from 1.10 to 2.5.

**Why an item needs units of the previous one.** If everything were on sale from the start, a careful player would wait for the dearest item and buy nothing else. The condition is a number of units, so the player always knows what to do to reach the next item.

### 10.3 Output

```text
item i                O_i  = n_i * p_i * 2^(milestones reached) * 2^(item upgrades bought)
equipment             base = sum(O_i) * (1 + w * N) * (1 + 0.20 * B) * plan * permanent
unattended output     O    = base * (1 + T)
while away            O * (1 + min(A, 0.30))
one lamp              q * (1 + min(H, 0.45)) * e * O
one call by hand      1 * 2^(hand upgrades bought) * permanent
Waiting               9 * lifetime calls connected - calls released
```

- `permanent` is 1 in the first shift. Layers 1 and 2 raise it (11.2). `plan` is the output rule of the current shift plan and post (11.4, 11.5), or 1.
- Wiring keeps cheap equipment useful. A new Headset adds little of its own, but it raises the output of everything else.
- A lamp is worth `e` seconds of extra output, so attended output does not depend on how often lamps light.
- A call by hand has no share of output, so it fades by itself as the exchange grows.
- Prices grow exponentially while output grows in a straight line between doublings. Each shift therefore slows down on its own, which gives the Shift Change its reason.
- Waiting is computed from lifetime calls and never stored, so the ratio of 9 is exact at every moment.

### 10.4 Equipment and upgrades

Items 7 to 10 and Wiring Plans III to V belong to later acts. Items 7 to 10 also need the resets listed in 11.7.

<!-- BEGIN equipment -->
| # | Item | Price of the first | Output each, calls/s | On sale with |
| --- | --- | --- | --- | --- |
| 1 | Headset | 75 | 0.85 | Start |
| 2 | Jack Panel | 160 | 1.7 | 3 of Headset |
| 3 | Desk | 1,500 | 6.3 | 8 of Jack Panel |
| 4 | Selector | 60,000 | 55 | 6 of Desk |
| 5 | Relay Rack | 520,000 | 280 | 8 of Selector |
| 6 | Repeater | 3.50e6 | 2,000 | 10 of Relay Rack |
| 7 | Trunk Route | 1.50e8 | 27,000 | 12 of Repeater |
| 8 | Switch Hall | 8.00e9 | 400,000 | 12 of Trunk Route |
| 9 | Radio Link | 5.00e11 | 7.50e6 | 12 of Switch Hall |
| 10 | Automatic Exchange | 4.00e13 | 1.80e8 | 12 of Radio Link |
<!-- END equipment -->

Prices of the item upgrades, by units owned. Each one doubles its item.

<!-- BEGIN itemUpgrades -->
| Item | At 10 | At 35 | At 70 | At 110 | At 160 | At 210 | At 260 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Headset | 1,374 | 86,099 | 2.82e7 | 2.12e10 | 8.32e13 | 3.27e17 | 1.28e21 |
| Jack Panel | 2,931 | 183,678 | 6.02e7 | 4.52e10 | 1.78e14 | 6.97e17 | 2.74e21 |
| Desk | 27,478 | 1.72e6 | 5.65e8 | 4.24e11 | 1.66e15 | 6.54e18 | 2.57e22 |
| Selector | 1.10e6 | 6.89e7 | 2.26e10 | 1.70e13 | 6.66e16 | 2.61e20 | 1.03e24 |
| Relay Rack | 9.53e6 | 5.97e8 | 1.96e11 | 1.47e14 | 5.77e17 | 2.27e21 | 8.90e24 |
| Repeater | 6.41e7 | 4.02e9 | 1.32e12 | 9.89e14 | 3.88e18 | 1.53e22 | 5.99e25 |
| Trunk Route | 2.75e9 | 1.72e11 | 5.65e13 | 4.24e16 | 1.66e20 | 6.54e23 | 2.57e27 |
| Switch Hall | 1.47e11 | 9.18e12 | 3.01e15 | 2.26e18 | 8.88e21 | 3.49e25 | 1.37e29 |
| Radio Link | 9.16e12 | 5.74e14 | 1.88e17 | 1.41e20 | 5.55e23 | 2.18e27 | 8.56e30 |
| Automatic Exchange | 7.33e14 | 4.59e16 | 1.51e19 | 1.13e22 | 4.44e25 | 1.74e29 | 6.85e32 |
<!-- END itemUpgrades -->

<!-- BEGIN otherUpgrades -->
| Upgrade | Price | Effect | Appears when |
| --- | --- | --- | --- |
| Softer Cords | 190 | Connecting by hand x2 | 5 of Headset |
| Second Hand Free | 2,200 | Connecting by hand x2 | 12 of Jack Panel |
| Wiring Plan I | 18,000 | All output +0.4% for each piece of equipment | 65 pieces in all |
| Wiring Plan II | 2.20e6 | All output +0.5% for each piece of equipment | 72 pieces in all |
| Wiring Plan III | 6.00e7 | All output +0.4% for each piece of equipment | 150 pieces in all |
| Wiring Plan IV | 1.00e10 | All output +0.4% for each piece of equipment | 220 pieces in all |
| Wiring Plan V | 5.00e12 | All output +0.4% for each piece of equipment | 300 pieces in all |
<!-- END otherUpgrades -->

### 10.5 Open Lines

```text
bonus of a Line            m * c * u / (u + h)          m = ceiling rule of the plan and the post, or 1
age of a Trust Line        u grows by g s per second    g = speed rule of the plan, or 1
age of the other Lines     u grows by g * (1 + V) seconds per second
prize ready                open time >= ready           open time is always real time
```

This curve reaches half of the ceiling at `h`, 80% at `4h` and 90% at `9h`. It never stops and never passes the ceiling. Trust Lines do not speed up each other, which keeps ages calculable in closed form.

<!-- BEGIN callers -->
| Caller | Family | Temperament | Ceiling | After 1 h | After 8 h | After 24 h | Names |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Ada | Traffic | Steady | +30% | +10% | +24% | +27.7% | 3 |
| Teo | Hands | Brief | +15% | +10% | +14.1% | +14.7% | 1 |
| Bruna | Nights | Long | +20% | +3.3% | +12.3% | +16.6% | 6 |
| Ivo | Trust | Steady | +40% | +13.3% | +32% | +36.9% | 3 |
| Marta | Ledger | Steady | +8% | +2.7% | +6.4% | +7.4% | 3 |
| Nino | Traffic | Brief | +15% | +10% | +14.1% | +14.7% | 1 |
| Oto | Trust | Long | +60% | +10% | +36.9% | +49.7% | 6 |
| Irma | Hands | Steady | +30% | +10% | +24% | +27.7% | 3 |
| Lea | Nights | Steady | +15% | +5% | +12% | +13.8% | 3 |
| Vera | Traffic | Long | +40% | +6.7% | +24.6% | +33.1% | 6 |
| Elsa | Ledger | Brief | +5% | +3.3% | +4.7% | +4.9% | 1 |
| The Office | Ledger | Long | +15% | +2.5% | +9.2% | +12.4% | 6 |
<!-- END callers -->

For Ivo (Trust) the bonus is the extra growth speed of the other Lines. The columns do not include the help of Trust.

An Address Book entry gives +20% to all output until the next Transfer. The first estimate, made outside the simulation, was +5%. With the whole game simulated, that was too little to make a prize worth closing for, so phase 4 raised it. How holding and closing compare is in 11.9.

### 10.6 Time

**While the game is open** the module moves in fixed steps of 0.1 s. In each step it adds calls by hand and from equipment, ages the Lines, moves the lamp clock and checks unlocks, in this order. The game collects real time and runs as many whole steps as fit, so results do not depend on the frame rate. If a gap is longer than 60 s, for example because the device was asleep, the game uses the calculation for absences.

**While the player is away** equipment does not change but Lines keep growing, so output is a smooth curve. There is no loop over steps:

```text
age after t seconds, Trust Line      u + g * t
age after t seconds, other Lines     u + g * ( t + sum over Trust Lines of m * c * ( t - h/g * ln( (u + g*t + h) / (u + h) ) ) )
calls connected                      base * integral from 0 to t of (1 + T(x)) * (1 + min(A(x), 0.30)) dx
```

- **Ages are exact.** The integral is computed with five-point Gauss-Legendre quadrature on panels of 15 minutes, split at the moment Nights reaches its cap. With a single Traffic Line it has a closed form, `t + c * (t - h * ln(...))`, and the test finds the two equal to 9 digits.
- **Efficiency: 100%.** Unattended output is already about half of attended output. A further cut would punish players for closing the page.
- **Cap: 36 hours, on calls only.** It covers the longest gap of the three profiles (9 h 15 min) and a player who comes once a day but late, or misses a day by a few hours. Lines and stories go on after the cap: a conversation does not stop because nobody came to listen, and its bonus has a ceiling anyway.
- **Unlocks** passed during an absence appear on return, one after the other.

### 10.7 All constants

Per-item prices and outputs are in 10.4, ceilings of the callers in 10.5, constants of the prestige in 11.8.

<!-- BEGIN constants -->
| Constant | Value | Meaning |
| --- | --- | --- |
| `tick` | 0.1 s | Fixed step while the game is open |
| `growth` (r) | 1.18 | Price growth for each unit owned |
| `bulk` | 64 pieces, x10 | Equipment owned in all that unlocks x10 and Max |
| `milestones` | x2 at 25, 50, 100, 150, 200, 250, 300, 350, 400 | Automatic multiplier of one item |
| `itemUpgrades` | x2, 3.5 units | Effect of an item upgrade, and its price in units of that item at that point |
| `hand.value` | 1 | Calls for each connection by hand, before upgrades |
| `hand.hold`, `hand.max` | 4, 8 per second | Connections when the button is held, and at most |
| `lamps.share` (q) | 1.375 | Extra output when every lamp is answered |
| `lamps.every` (e) | 10, 20, 30 s | Time between lamps in acts 1, 2, 3 |
| `lamps.board` | 6 | Lamps that can wait on the board |
| `waitingRatio` | 9 | Calls held for each call connected |
| `temper.half` (h) | 30 min, 2 h, 5 h | Half of the ceiling, for Brief, Steady, Long |
| `temper.ready` | 1 h, 4 h, 10 h | Prize ready, for Brief, Steady, Long |
| `temper.names` | 1, 3, 6 | Names paid, for Brief, Steady, Long |
| `familyCap` | Nights 30%, Hands 45% | Most that all open Lines of a family can add |
| `book.perEntry` | +20% | All output, for each Address Book entry |
| `book.price`, `book.growth` | 1, 1.6 | Names for an entry, rounded up: 1, 2, 3, 5, 7, 11, 17, 27, 43, 69... |
| `instalments` | 2 min, 25 min, 4 h, 8 h, 12 h | Open time before each instalment, from when the previous one was heard |
| `text` | 2; 20 min; 40 min | Texts on arrival; spacing after that; wait before a Register note |
| `offline.efficiency` | 1 | Output while away / unattended output |
| `offline.capSeconds` | 36 h | Longest absence that connects calls |
| `offline.panel` | 15 min | Width of each panel of the integral |
| `unlocks.question`, `report`, `lamps` | 610; 1,200; 2,900 | Lifetime calls that show each one, first shift only |
| `unlocks.cord1`, `cord2`, `quotaBar` | 15,000; 34,000; 62,000 | As above |
| `unlocks.caller3`, `caller4` | 570,000; 5.50e6 | As above |
| `quota` | 1.00e8 | Calls connected in the first shift before the Register can be signed |
| `minShift` | 1 h 05 min | Shortest first shift, counted from the second cord |
<!-- END constants -->

### 10.8 Check of the first shift

The three bots play from the start until the first Shift Change. Command: `node sim/night-exchange/run.mjs`. It also writes CSV files and a report in `sim/night-exchange/out/`. Tests: `node --test sim/night-exchange/economy.test.mjs`.

<!-- BEGIN firstShift -->
|  | Active | Optimizer | Idle |
| --- | --- | --- | --- |
| First Shift Change, elapsed | 1 h 21 min | 1 h 12 min | 16 h 00 min |
| Time online until then | 1 h 21 min | 1 h 12 min | 12.0 min |
| Purchases | 219 | 166 | 84 |
| Calls connected | 1.00e8 | 2.80e8 | 1.62e8 |
| Waiting | 9.02e8 | 2.52e9 | 1.46e9 |
| Unattended output at the end, calls/s | 3,901 | 4,464 | 1,430 |
| Address Book entries | 0 | 1 | 2 |
| Texts heard | 9 | 9 | 9 |
| Equipment owned (1 to 6) | 48, 45, 35, 18, 0, 0 | 43, 40, 37, 15, 0, 0 | 23, 23, 13, 6, 0, 0 |
<!-- END firstShift -->

<!-- BEGIN thresholds -->
| ID | Profile | Check | Value | Limits | Result |
| --- | --- | --- | --- | --- | --- |
| T4 | active | headset | 0.35 min online | 0 to 0.5 | pass |
| T4 | active | panel | 1.42 min online | 0.67 to 1.5 | pass, near limit |
| T4 | active | question | 1.72 min online | 1 to 2.25 | pass |
| T4 | active | report | 2.57 min online | 1.75 to 3 | pass |
| T4 | active | lamps | 4 min online | 2.75 to 4.5 | pass |
| T4 | active | desk | 5.35 min online | 3.75 to 6 | pass |
| T4 | active | cord1 | 6.5 min online | 5 to 7 | pass |
| T4 | active | cord2 | 8.17 min online | 7 to 9.5 | pass |
| T4 | active | quotaBar | 9.83 min online | 8.5 to 11 | pass |
| T4 | active | bulk | 13.1 min online | 10 to 20 | pass |
| T4 | active | selector | 18.7 min online | 10 to 20 | pass, near limit |
| T4 | active | caller3 | 18.5 min online | 14 to 28 | pass |
| T4 | active | relay | 41 min online | 25 to 50 | pass |
| T4 | active | caller4 | 35.8 min online | 30 to 55 | pass |
| T4 | active | prize | 68.2 min online | 62 to 85 | pass |
| T4 | active | shiftChange | 81.5 min online | 65 to 120 | pass |
| 3.2 | active | longest time without a new element, opening | 100 s | 0 to 150 | pass |
| P1 | active | longest wait, minutes 0-10 | 28 s | 0 to 30 | pass, near limit |
| P3 | active | purchases per minute, minutes 0-10 | 5.3 /min | 0 to 8 | pass |
| target | active | median wait, minutes 0-10 | 8 s | 8 to 15 | on target |
| P2 | active | longest wait after minute 10 | 60 s | 0 to 600 | pass |
| target | active | median wait, minutes 10-60 | 20 s | 15 to 40 | on target |
| target | active | median wait, minute 60 to the Shift Change | 32 s | 25 to 75 | on target |
| A1 | active | attended / unattended, lowest minute | 2.15 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, highest minute | 2.22 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, average | 2.19 x | 1.9 to 2.3 | pass |
| A2 | active | attended / away, Nights at its cap | 1.62 x | at least 1.5 | pass, near limit |
| A3 | active | by hand / unattended output, minute 60 | 0.00132 x | 0 to 0.1 | pass |
| S1 | active | longest time online without a new text | 20 min | 0 to 45 | pass |
| S3 | active | texts heard by minute 10 | 6 | at least 5 | pass |
| T4 | optimizer | headset | 0.25 min online | 0 to 0.5 | pass |
| T4 | optimizer | panel | 1.02 min online | 0.67 to 1.5 | pass |
| T4 | optimizer | question | 1.28 min online | 1 to 2.25 | pass |
| T4 | optimizer | report | 2.03 min online | 1.75 to 3 | pass |
| T4 | optimizer | lamps | 3.27 min online | 2.75 to 4.5 | pass |
| T4 | optimizer | desk | 4.05 min online | 3.75 to 6 | pass, near limit |
| T4 | optimizer | cord1 | 5.62 min online | 5 to 7 | pass |
| T4 | optimizer | cord2 | 7.12 min online | 7 to 9.5 | pass, near limit |
| T4 | optimizer | quotaBar | 8.62 min online | 8.5 to 11 | pass, near limit |
| T4 | optimizer | bulk | 16.8 min online | 9 to 20 | pass |
| T4 | optimizer | selector | 13.6 min online | 9 to 20 | pass |
| T4 | optimizer | caller3 | 18.8 min online | 12 to 28 | pass |
| T4 | optimizer | relay | 27.7 min online | 20 to 45 | pass |
| T4 | optimizer | caller4 | 35.6 min online | 25 to 55 | pass |
| T4 | optimizer | prize | 67.1 min online | 62 to 85 | pass |
| T4 | optimizer | shiftChange | 72.1 min online | 55 to 110 | pass |
| 3.2 | optimizer | longest time without a new element, opening | 94 s | 0 to 150 | pass |
| P1 | optimizer | longest wait, minutes 0-10 | 26 s | 0 to 30 | pass, near limit |
| P3 | optimizer | purchases per minute, minutes 0-10 | 5.8 /min | 0 to 8 | pass |
| target | optimizer | median wait, minutes 0-10 | 9 s | 8 to 15 | on target |
| P2 | optimizer | longest wait after minute 10 | 226 s | 0 to 600 | pass |
| target | optimizer | median wait, minutes 10-60 | 16 s | 10 to 45 | on target |
| target | optimizer | median wait, minute 60 to the Shift Change | 6 s | 10 to 90 | off target |
| A1 | optimizer | attended / unattended, lowest minute | 2.31 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / unattended, highest minute | 2.44 x | 1.5 to 3 | pass |
| A2 | optimizer | attended / away, Nights at its cap | 1.77 x | at least 1.5 | pass, near limit |
| A3 | optimizer | by hand / unattended output, minute 60 | 0.000236 x | 0 to 0.1 | pass |
| S1 | optimizer | longest time online without a new text | 23.5 min | 0 to 45 | pass |
| S3 | optimizer | texts heard by minute 10 | 7 | at least 5 | pass |
| T4 | idle | headset | 0.35 min online | 0 to 0.5 | pass |
| T4 | idle | panel | 1.42 min online | 0.67 to 1.5 | pass, near limit |
| T4 | idle | question | 1.72 min online | 1 to 2.25 | pass |
| T4 | idle | report | 2.57 min online | 1.75 to 3 | pass |
| T4 | idle | lamps | 4 min online | 2.75 to 4.5 | pass |
| T4 | idle | desk | 5.35 min online | 3.75 to 6 | pass |
| T4 | idle | cord1 | 6.5 min online | 5 to 7 | pass |
| T4 | idle | cord2 | 8.17 min online | 7 to 9.5 | pass |
| T4 | idle | quotaBar | 9.83 min online | 8.5 to 11 | pass |
| T4 | idle | bulk | 8.02 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | selector | 8 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | caller3 | 8 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | prize | 8 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | relay | 8.01 h elapsed | 0 to 16.04 | pass |
| T4 | idle | caller4 | 16 h elapsed | 0 to 16.04 | pass, near limit |
| T4 | idle | shiftChange | 16 h elapsed | 0 to 24.04 | pass |
| 3.2 | idle | longest time without a new element, opening | 100 s | 0 to 150 | pass |
| P1 | idle | longest wait, minutes 0-10 | 28 s | 0 to 30 | pass, near limit |
| P3 | idle | purchases per minute, minutes 0-10 | 5.3 /min | 0 to 8 | pass |
| target | idle | median wait, minutes 0-10 | 8 s | 8 to 15 | on target |
| P4 | idle | checks with a meaningful decision | 1 share | 1 to 1 | pass |
| P5 | idle | slowest first purchase or reset in a check | 0 s | 0 to 10 | pass |
| S2 | idle | checks with a new text | 1 share | at least 0.75 | pass |
| S3 | idle | texts heard by minute 10 | 6 | at least 5 | pass |
| B1 | active / optimizer | different purchases in the first 166 | 0.741 share | 0.2 to 1 | pass |
<!-- END thresholds -->

"Pass, near limit" means that the value is within 20% of a limit. The checks that need the whole game are in 11.10.

**What to read in these results**

- **Idle values on the limit.** Idle acts only every 8 hours, so its times move in steps of 8 hours. A value equal to the limit means that the event happens in the right check. The 0.04 h added to its limits is the length of a check.
- **Optimizer median after minute 60.** This bot waits for the best purchase and then makes many in a row, so its median is short. The approved rule treats this as a warning.
- **Optimizer and the minimum first shift.** Its first Shift Change is set by the 65 minutes, not by the quota.
- **The opening is the fragile part.** In a preview of the sensitivity test, changing the quota, the ceilings or the Address Book by 20% breaks nothing. Changing all prices or outputs by 10%, or connecting by hand by 20%, breaks 3 to 5 checks. Almost all are in the first 10 minutes: windows missed by seconds, and the Optimizer waiting 60–70 s for one better purchase while others are affordable. Phase 5 must widen the margin or document a safe range (X1).
- **Bots answer a share of each lamp** (80% or 95%) as it lights, instead of tapping whole lamps. The average is the same and the result does not depend on when the bot looks at the board.

## 11. Progression and prestige

### 11.1 Overview

| | Shift Change | Transfer | Release |
|---|---|---|---|
| Opens when | The calls connected in this shift reach the quota of the post, and the shift has lasted its minimum time | A signature would bring Seniority to the total of the post (11.2) | The same, in the fourth post |
| Takes | Calls, equipment, upgrades. A share of the cheapest items stays | The same, plus Seniority, Names, Address Book, Lines | Nothing |
| Leaves | Lines with their bonus, Names, Address Book, Seniority, Clearance, story | Clearance, story, and the Names of the prizes that are ready | Everything |
| Pays | Seniority: +5% to all output for each point | Clearance: +100% to all output for each point | Every call held since the start |
| New rule | Third cord the first time. A plan for each shift (11.4) | A post with its own rule (11.5), a cord the first two times, Ten seconds | All twelve Lines at once |
| The choice | Which plan. When to sign | Which post. Whether to stay a little longer for more Clearance | Sign or do not sign |

### 11.2 Formulas

```text
permanent                    (1 + 0.05 * Seniority) * (1 + 1.00 * Clearance)
total Seniority of a post    10 * (X / quota)^0.25                X = calls connected in the post, up to the last signature
Seniority of one signature   floor( ( total(X + this shift) - total(X) ) * (1 + Ledger Lines) * plan )
total Clearance              floor( 10 * (lifetime calls / 1e17)^0.3 )
Clearance of one Transfer    total Clearance - Clearance owned
```

`X` and lifetime calls are 1/9 of the calls held, so the pay slip can print them as "calls held".

<!-- BEGIN ladder -->
| Post | Quota of a shift | Seniority that opens the next step | Next step | Cords | Items bought automatically |
| --- | --- | --- | --- | --- | --- |
| 1 | 1.00e8 | 3,200 | Transfer 1 | 3 | The cheapest 4 |
| 2 | 1.00e11 | 4,600 | Transfer 2 | 4 | The cheapest 7 |
| 3 | 1.00e13 | 6,600 | Transfer 3 | 5 | The cheapest 8 |
| 4 | 1.00e13 | 14,000 | Release | 5 | The cheapest 9 |
<!-- END ladder -->

- **Why Seniority has power 0.25.** Doubling the total takes 16 times the calls. A shift that goes on for too long pays less and less, and this is what makes signing the better choice at some point.
- **Why it counts the whole post.** A first version paid each shift by itself. The Optimizer then signed dozens of shifts of 1 to 5 minutes and finished in 2.7 days. Now ten short shifts pay what one long shift with the same calls pays, so only progress counts.
- **Why Clearance has power 0.3 and counts the whole game.** Each Transfer pays only for what the player has never reached before. Counting only the last post would invite short posts, as short shifts did for Seniority. The power is higher than for Seniority because there are only three Transfers and each must be felt.
- **Why Seniority opens the Transfer, and not calls.** The Ledger family and the Overtime plan pay only Seniority. If a Transfer asked for calls they would be useless in the last shift of a post.

### 11.3 When to sign

The Register always shows three numbers: the points it would pay now, the multiplier `G` they mean, and the time since the shift began. A stamp appears next to the signature when `G` reaches **x3**. It is advice: signing is possible from the quota on.

The advice comes from R1. Suppose output grows like `(calls spent)^a`. After a reset that multiplies everything by `G`, returning to the old peak takes about `G^(-1/a)` of the time it took before. To come back in a third of the time, `G` must be about `3^a`, which is 3 at most, because `a` is below 1 in a slowing shift. In trial runs, late shifts signed at `G = 1.5` often needed between 0.4 and 1.6 times the old time to come back. At x3 every return of the two players at the screen passes. Phase 2 had set 1.5 for all: it stays for Idle, whose returns are not judged (R2).

**A later shift lasts at least 45 minutes**, counted also while the game is closed. Without it the first minutes after a Transfer, when Seniority is near zero, invite a chain of signatures a minute apart. Idle never notices this rule, because its checks are 8 hours apart.

### 11.4 The choice in layer 1: a plan for the shift

The player picks a plan with every signature. It lasts for one shift.

<!-- BEGIN plans -->
| Plan | Effect |
| --- | --- |
| Full Staff | All output x1.4 |
| Long Watch | Lines age x2 as fast. Line ceilings x1.6 |
| Overtime | Seniority from this shift x1.25 |
<!-- END plans -->

The three plans finish within 12% of each other (11.10). Each one was best somewhere in the simulation:

| Plan | Where it won |
|---|---|
| Full Staff | Idle: 16.67 days against 18.00 with either of the others. Active for a whole game, tied with Overtime |
| Long Watch | The Optimizer, which picks Lines for their bonus: 6.69 days against 7.00, and 6.46 in the Listening Room. It is the worst plan for a player who changes Lines often to hear new stories |
| Overtime | Active, when used only in the first shift of each post and followed by Full Staff: 8.04 days against 8.46 |

### 11.5 The choice in layer 2: a post

<!-- BEGIN posts -->
| Post | Effect |
| --- | --- |
| Night Desk (the first post) | None |
| Listening Room | Line ceilings x1.5 |
| Directory | Prizes pay x3 Names |
| Machine Hall | All output x1.25 |
<!-- END posts -->

The first post is the Night Desk. Each Transfer lets the player choose any of the three, also the same one again. Rules of post and plan multiply: Long Watch in the Listening Room gives ceilings x2.4. Nights and Hands still stop at their limits.

| Post | Where it won |
|---|---|
| Listening Room | The Optimizer's mixed play: 6.69 days against 7.00 |
| Directory | Active when it always closes: 8.00 days against 8.69 |
| Machine Hall | The Optimizer when it always holds: 7.46 days against 7.69 and 8.46. Active with its own rules, 8.46 against 8.69 and 9.00 |

**The second choice** is when to go. When the Transfer opens, staying one more shift adds Clearance, but Seniority already pays little at that point.

### 11.6 What becomes automatic

- From the first Shift Change the cheapest items buy themselves while the game is open, with their upgrades. Their number is in the table of 11.2.
- An automatic purchase never costs more than 2% of the calls the player has, so it does not eat what they are saving. The player can still buy the same items by hand, and can switch the automation off.
- After a Shift Change the player finds 75% of the units of the automatic items already in place, and 30% after a Transfer. The first minutes of a shift start from the middle of the shop instead of the first Headset.

### 11.7 Milestones and unlocks

Equipment multipliers (x2 at 25, 50, 100, then every 50 units) and item upgrades are in 10.4 and 10.7. New items need resets as well as units of the previous item: Trunk Route 1 Shift Change, Switch Hall 2, Radio Link 1 Transfer, Automatic Exchange 2 Transfers.

Callers and late instalments open with the **story position**: a point between 0 and 1 inside each post, equal to `(Seniority / Seniority that opens the next step)^0.5`. The square root is there because Seniority comes mostly at the end of a post. Without it the callers arrived all together at the end of the post, and some trial runs had more than two hours online without a new text. The table gives the post and the Seniority earned in it.

<!-- BEGIN arrivals -->
| Caller | Rings at | Instalment 4 from | Instalment 5 from |
| --- | --- | --- | --- |
| Ada | First shift, 15,000 calls | Post 1, 9 | Post 2, 5 |
| Teo | First shift, 34,000 calls | Post 1, 72 | Post 2, 415 |
| Bruna | First shift, 570,000 calls | Post 1, 392 | Post 3, 17 |
| Ivo | First shift, 5.50e6 calls | Post 1, 1,152 | Post 3, 1,056 |
| Marta | Post 1, 0 | Post 2, 30 | Post 3, 149 |
| Nino | Post 1, 21 | Post 2, 184 | Post 3, 2,377 |
| Oto | Post 1, 200 | Post 2, 932 | Post 4, 35 |
| Irma | Post 1, 800 | Post 2, 2,254 | Post 4, 1,260 |
| Lea | Post 2, 0 | Post 3, 0 | Post 4, 0 |
| Vera | Post 2, 564 | Post 3, 0 | Post 4, 141 |
| Elsa | Post 3, 0 | Post 3, 594 | Post 4, 561 |
| The Office | Post 3, 413 | Post 4, 0 | Post 4, 2,836 |
<!-- END arrivals -->

When it happens, in days from the start:

<!-- BEGIN timeline -->
| New thing, day | Active | Optimizer | Idle |
| --- | --- | --- | --- |
| First Shift Change | 0.1 | 0.1 | 0.7 |
| Trunk Route | 0.5 | 0.1 | 2.0 |
| Switch Hall | 0.7 | 0.7 | 2.7 |
| Marta | 0.1 | 0.1 | 0.7 |
| Nino | 0.7 | 0.7 | 1.7 |
| Oto | 1.0 | 1.0 | 3.0 |
| Irma | 1.5 | 1.0 | 4.7 |
| **Transfer 1**: a post, 4 cords, Ten seconds | 3.0 | 2.5 | 7.0 |
| Radio Link | 3.0 | 2.5 | 7.3 |
| Lea | 3.0 | 2.5 | 7.0 |
| Vera | 3.7 | 3.0 | 8.3 |
| **Transfer 2**: 5 cords | 5.7 | 4.5 | 11.7 |
| Automatic Exchange | 5.7 | 4.5 | 12.0 |
| Elsa | 5.7 | 4.5 | 11.7 |
| The Office | 6.0 | 4.7 | 12.3 |
| **Transfer 3** | 7.5 | 5.7 | 14.3 |
| **Release complete** | 8.5 | 7.0 | 16.7 |
<!-- END timeline -->

### 11.8 Constants of the prestige

<!-- BEGIN prestige -->
| Constant | Value | Meaning |
| --- | --- | --- |
| `laterShift` | 45.0 min | Shortest shift after the first, open or closed |
| `seniority.scale`, `power` | 10, 0.25 | Total Seniority of a post = scale * (calls in the post / quota)^power |
| `seniority.perPoint` | +5% | All output, for each point |
| `clearance.scale`, `unit`, `power` | 10, 1.00e17, 0.3 | Total Clearance = scale * (lifetime calls / unit)^power |
| `clearance.perPoint` | +100% | All output, for each point |
| `pace` | 0.5 | Story position inside a post = (Seniority / required)^pace |
| `pairPrize` | x1.5 | Names of a pair closed together, rounded up |
| `opens` | Trunk Route: 1 shift; Switch Hall: 2 shifts; Radio Link: Transfer 1; Automatic Exchange: Transfer 2 | When the later items can go on sale, with their `needs` |
| `automatic.budget` | 2% | Most that one automatic purchase can cost, as a share of the calls |
| `automatic.handover`, `handoverTransfer` | 75%, 30% | Units of the automatic items found after a Shift Change and after a Transfer |
| `release.seconds`, `power` | 240 s, 3 | Calls released after t seconds = Waiting * (t / seconds)^power |
| `text.notes` | 10, 14 | Register notes for act 2 and act 3 |
<!-- END prestige -->

### 11.9 The Release and the end of the game

```text
at the refusal          to release W = 9 * lifetime calls
released after t s      W * (t / 240)^3
Waiting                 W - released
end                     t = 240 s, Waiting = 0, Direct Dialling on sale for every call the player has
```

The cube makes the first minute release 1.6% of the total and the last minute 58%. The clock runs only while the game is open. Released calls are spendable and count as connected, but not as held, so lifetime calls end at 10 times what they were.

**The game is complete** when the player buys Direct Dialling. A player who signs at that moment keeps playing in the fourth post, and the two buttons come back with every later signature.

**Largest numbers.** Lifetime calls end near 1e26 and no price in the shop is above 1e33. A double holds up to 1.8e308, so **no library for large numbers is needed**. Above 9e15 a double no longer holds every whole number, so counters show 3 or 4 digits and a suffix. Waiting is computed from lifetime calls, so the two always agree on screen, and it is set to exactly 0 at the end.

### 11.10 Results

This is a first simulation of the whole game. Phase 5 adds time series, more alternatives and the full sensitivity test. Command: `node sim/night-exchange/run.mjs`, which takes about 25 seconds.

<!-- BEGIN game -->
|  | Active | Optimizer | Idle |
| --- | --- | --- | --- |
| Game complete, days | 8.5 | 7.0 | 16.7 |
| Hours online | 25.8 | 21.1 | 1.9 |
| Shift Changes in posts 1, 2, 3, 4 | 4, 3, 2, 2 | 4, 3, 2, 2 | 7, 7, 4, 4 |
| Clearance at the end | 1,617 | 1,288 | 1,471 |
| Address Book entries at each Transfer | 5, 7, 10 | 5, 5, 5 | 7, 8, 7 |
| Texts heard before the Release | 83 | 67 | 82 |
| Purchases per minute, first 10 min after a reset | 8.3 | 13.2 | 9.8 |
| Purchases per minute, rest of acts 2 and 3 | 0.8 | 1.0 |  |
| Lifetime calls before the Release | 2.94e25 | 2.70e25 | 4.18e25 |
| Lifetime calls at the end | 2.94e26 | 2.70e26 | 4.18e26 |
| Peak output in the Release / before | x3,126 | x2,165 | x1,470 |
<!-- END game -->

Every reset of the Active player. "Online time to the old peak" is what the previous run needed, "to return" is what the next one needed.

<!-- BEGIN resets -->
| Day | Reset | Gain | Multiplier | Online time to the old peak | Online time to return | Ratio |
| --- | --- | --- | --- | --- | --- | --- |
| 0.1 | Shift Change | 10 Seniority | x1.5 | 1 h 21 min | 9.0 min | 0.11 |
| 0.7 | Shift Change | 91 Seniority | x4.0 | 53.5 min | 8.4 min | 0.16 |
| 1.0 | Shift Change | 318 Seniority | x3.6 | 45.0 min | 8.7 min | 0.19 |
| 1.5 | Shift Change | 886 Seniority | x3.0 | 1 h 45 min | 10.9 min | 0.10 |
| 3.0 | **Transfer** | 19 Clearance | x20.0 | 10 h 02 min | 42.9 min | 0.07 |
| 3.5 | Shift Change | 292 Seniority | x15.6 | 41.0 min | 1.1 min | 0.03 |
| 3.7 | Shift Change | 644 Seniority | x3.1 | 30.0 min | 2.5 min | 0.08 |
| 4.7 | Shift Change | 2,145 Seniority | x3.2 | 3 h 00 min | 45.0 min | 0.25 |
| 5.7 | **Transfer** | 229 Clearance | x12.4 | 7 h 11 min | 46.5 min | 0.11 |
| 6.0 | Shift Change | 641 Seniority | x33.1 | 45.0 min | 0.9 min | 0.02 |
| 6.5 | Shift Change | 2,486 Seniority | x4.8 | 1 h 45 min | 1.9 min | 0.02 |
| 7.5 | **Transfer** | 1,369 Clearance | x6.5 | 5 h 30 min | 41.5 min | 0.13 |
| 7.7 | Shift Change | 1,374 Seniority | x69.7 | 30.0 min | 0.5 min | 0.02 |
| 8.0 | Shift Change | 6,284 Seniority | x5.5 | 45.0 min | 1.9 min | 0.04 |
<!-- END resets -->

Each row changes one rule of a bot and leaves the others as they are.

<!-- BEGIN strategies -->
| Strategy, days to finish | Active | Optimizer | Idle |
| --- | --- | --- | --- |
| Own rules | 8.46 | 7.00 | 16.67 |
| Optimizer's Line rule | 7.00 (-17%) | 7.00 (0%) | 14.34 (-14%) |
| Always hold | 8.46 (0%) | 7.46 (+7%) | 15.67 (-6%) |
| Always close | 8.69 (+3%) | 8.00 (+14%) | 16.00 (-4%) |
| Always Full Staff | 8.46 (0%) | 7.00 (0%) | 16.67 (0%) |
| Always Long Watch | 9.46 (+12%) | 6.69 (-4%) | 18.00 (+8%) |
| Always Overtime | 8.46 (0%) | 6.69 (-4%) | 18.00 (+8%) |
| Always Listening Room | 9.00 (+6%) | 6.69 (-4%) | 16.67 (0%) |
| Always Directory | 8.69 (+3%) | 7.00 (0%) | 16.00 (-4%) |
| Always Machine Hall | 8.46 (0%) | 7.00 (0%) | 16.00 (-4%) |
| Listening Room, always hold | 8.00 (-5%) | 7.69 (+10%) | 15.67 (-6%) |
| Directory, always close | 8.00 (-5%) | 8.00 (+14%) | 16.00 (-4%) |
<!-- END strategies -->

<!-- BEGIN gameChecks -->
| ID | Profile | Check | Value | Limits | Result |
| --- | --- | --- | --- | --- | --- |
| T4 | active | Transfer 1 | 3.04 days | 2 to 4.5 | pass |
| T4 | active | Transfer 2 | 5.69 days | 4 to 8 | pass |
| T4 | active | Transfer 3 | 7.46 days | 5.5 to 11 | pass |
| T1 | active | game complete | 8.46 days | 7 to 14 | pass |
| T4 | active | Shift Changes by the end of day 1 | 2 | 2 to 3 | pass, near limit |
| P2 | active | longest wait, no prestige available | 336 s | 0 to 600 | pass |
| target | active | median wait, act 2 | 4 s | 30 to 120 | off target |
| target | active | median wait, act 3 | 4 s | 60 to 180 | off target |
| R1 | active | slowest return to the peak / time it took before | 0.25 x | 0 to 0.33 | pass |
| A1 | active | attended / unattended, lowest minute | 2.1 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, highest minute | 2.58 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, average | 2.26 x | 1.9 to 2.3 | pass, near limit |
| S1 | active | longest time online without a new text | 40 min | 0 to 45 | pass, near limit |
| F1 | active | peak output in the Release / attended output before | 3130 x | at least 100 | pass |
| F2 | active | calls released / Waiting at the start | 1 | 1 to 1 | pass |
| F2 | active | Waiting at the end | 0 | 0 to 0 | pass |
| F3 | active | length of the Release | 4 min | 3 to 6 | pass |
| T4 | optimizer | Transfer 1 | 2.46 days | 1.5 to 4 | pass |
| T4 | optimizer | Transfer 2 | 4.46 days | 3 to 6.5 | pass |
| T4 | optimizer | Transfer 3 | 5.69 days | 4.5 to 9 | pass |
| T2 | optimizer | game complete | 7 days | 5.5 to 11.5 | pass |
| T4 | optimizer | Shift Changes by the end of day 1 | 2 | 2 to 4 | pass, near limit |
| P2 | optimizer | longest wait, no prestige available | 422 s | 0 to 600 | pass |
| target | optimizer | median wait, act 2 | 2 s | 15 to 150 | off target |
| target | optimizer | median wait, act 3 | 2 s | 30 to 240 | off target |
| R1 | optimizer | slowest return to the peak / time it took before | 0.275 x | 0 to 0.33 | pass, near limit |
| A1 | optimizer | attended / unattended, lowest minute | 2.31 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / unattended, highest minute | 2.44 x | 1.5 to 3 | pass |
| S1 | optimizer | longest time online without a new text | 40 min | 0 to 45 | pass, near limit |
| L2 | optimizer | ready prizes left for another hour | 0.296 share | 0.25 to 0.75 | pass, near limit |
| L2 | optimizer | acts 2 and 3 with both choices made | 2 | 2 to 2 | pass |
| L3 | optimizer | largest share of cord time for one caller | 0.249 share | 0 to 0.35 | pass |
| F1 | optimizer | peak output in the Release / attended output before | 2170 x | at least 100 | pass |
| F2 | optimizer | calls released / Waiting at the start | 1 | 1 to 1 | pass |
| F2 | optimizer | Waiting at the end | 0 | 0 to 0 | pass |
| F3 | optimizer | length of the Release | 4 min | 3 to 6 | pass |
| T4 | idle | Transfer 1 | 7 days | 4 to 8.5 | pass |
| T4 | idle | Transfer 2 | 11.7 days | 7 to 14.5 | pass |
| T4 | idle | Transfer 3 | 14.3 days | 10 to 20 | pass |
| T3 | idle | game complete | 16.7 days | 13 to 24 | pass |
| T4 | idle | Shift Changes by the end of day 1 | 1 | 0 to 1 | pass, near limit |
| P4 | idle | checks with a meaningful decision | 1 share | 1 to 1 | pass |
| P5 | idle | slowest first purchase or reset in a check | 0 s | 0 to 10 | pass |
| S2 | idle | checks with a new text | 1 share | at least 0.75 | pass |
| S2 | idle | most checks in a row without one | 0 | 0 to 1 | pass |
| F1 | idle | peak output in the Release / attended output before | 1470 x | at least 100 | pass |
| F2 | idle | calls released / Waiting at the start | 1 | 1 to 1 | pass |
| F2 | idle | Waiting at the end | 0 | 0 to 0 | pass |
| F3 | idle | length of the Release | 4 min | 3 to 6 | pass |
| T2 | optimizer | days sooner than Active | 0.172 share | at least 0.1 | pass |
| L1 | optimizer | always holding, slower than mixed play by | 0.0655 share | 0.03 to 0.15 | pass |
| L1 | optimizer | always closing, slower than mixed play by | 0.143 share | 0.03 to 0.15 | pass, near limit |
| C1 | active | shift plans, slowest / fastest - 1 | 0.118 share | 0 to 0.15 | pass |
| C1 | active | posts, slowest / fastest - 1 | 0.064 share | 0 to 0.15 | pass |
| C1 | optimizer | shift plans, slowest / fastest - 1 | 0.0467 share | 0 to 0.15 | pass |
| C1 | optimizer | posts, slowest / fastest - 1 | 0.0467 share | 0 to 0.15 | pass |
| C1 | idle | shift plans, slowest / fastest - 1 | 0.08 share | 0 to 0.15 | pass |
| C1 | idle | posts, slowest / fastest - 1 | 0.0417 share | 0 to 0.15 | pass |
<!-- END gameChecks -->

**What to read in these results**

- **Sessions make times jump.** Players reset only inside a session, so finishing times move in steps of a quarter or half a day. A difference of 3–5% can be a single session.
- **Returns get very fast.** After most resets the old peak is back in 1 to 11 minutes, and after a Transfer in about 45. Shift Changes in a post keep accelerating the next one until the Transfer opens.
- **Playing for the stories costs time.** Active finishes in 8.46 days. With the Optimizer's Line rule it would take 7.00, which is 17% less, but it would hear 66 texts before the Release instead of 83. Idle would also gain 14%. This is the only pair of rules more than 15% apart. The reason to play for the stories is the stories, not the speed.
- **Many clicks right after a reset.** About 8 purchases a minute for Active and 13 for the Optimizer in the first 10 minutes of a shift, then about 1. The median wait of acts 2 and 3 falls inside these bursts, so it misses its target of 30 to 240 s. The approved rule treats this as a warning. Phase 5 should try a larger purchase size from act 2.
- **Text is the limit on length.** Active hears 83 of the 91 texts that can arrive before the Release. If the game lasts more than about 9 days, Active runs out of new texts and S1 fails.

**Preview of the sensitivity test (X1).** Nine parameters moved by 20% up and down, one at a time: value of a point of Seniority and of Clearance, Seniority required, later quotas, ceilings, Address Book, purchase budget, equipment handed over, minimum of later shifts. The dates of the three profiles stay inside every window in all 18 runs. Six runs pass everything. The other 12 miss one or two checks each for at least one profile: R1 (0.35 to 0.51 against 0.33), S1 (65 to 110 minutes against 45), L2 (23–25% against 25%) or P4 (98% against 100%).

**The powers are not a tuning knob.** Moving the power of Seniority by only 10%, with everything else unchanged, takes Active from 8.5 days to 25 or to 5.5. If it ever changes, the totals in 11.2 must be computed again.

## 12. Sources

"Read" means that the page or file was opened while writing this document. Nothing here is quoted from memory.

| Source | Status | Used for |
|---|---|---|
| Anthony Pecorella, [The Math of Idle Games, Part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) | Read | Geometric prices, bulk price and most affordable units, multipliers at thresholds, income over cost as the measure of a good purchase, r = 1.07 in AdVenture Capitalist |
| [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii) | Read | Keeping old generators relevant, r = 1.1 in Derivative Clicker |
| [Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Read | Prestige currency from the current run or from the whole game: Seniority uses the post, Clearance the whole game |
| Kittens Game, [buildings.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js) | Price ratios read | Range of price growth |

The times, limits and shares in this version are design choices with the reasons given next to them. They do not come from these sources.
