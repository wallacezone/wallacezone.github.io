# Before Dawn: Game Design Document

Working title. Status: **Phase 2 of 6, pacing curve and core loop (awaiting approval)**.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, core loop | Awaiting approval |
| 3 | Economy: formulas, constants, tick, offline | Not started |
| 4 | Progression, prestige, gimmick numbers, ending | Not started |
| 5 | Full simulation, strategies, sensitivity | Not started |
| 6 | Final review, limits and playtest hypotheses | Not started |

Every number in this file is a **design target** set before any formula exists. The constants that must produce these targets are defined in phases 3 and 4. Once this phase is approved, thresholds change only with the owner's consent.

## 1. Concept

The city has been dark for years and dawn never comes. The player is the last technician at the power station. They light the city one window at a time, and there is someone behind every window.

- **Main resource:** Light.
- **Gimmick:** the Beam, one searchlight aimed at one dark place on the map. The more Light the city produces, the sooner the place is revealed, also while the player is away.
- **Core promise:** the story is in the numbers. Things the player sees from the first minutes get their meaning hours or days later.

### 1.1 The truth (spoilers)

The city moves. Its engines carry it west at the speed of night, so dawn never catches it. The engines run on the Light the player produces.

| Act | Question the player holds | Answer at the end of the act |
|---|---|---|
| 1 | Why did the lights go out? | It was no fault. The station's Logbook shows that technicians have cut the power at regular intervals for years. |
| 2 | Why does this office cause blackouts? | During a Blackout all the power goes to the engines. The city is running, and the player has been driving it. |
| 3 | What is it running from, and is it still there? | One dawn, long ago, did great harm. The engines were set to run for a fixed number of nights. The count ran out long ago, and nobody was left who knew how to stop them. |

**Ending.** The player chooses to cut the engines or keep running. Cutting them brings dawn, and the interface turns from dark to light. Keeping them running leaves the city in the night, but now everyone knows why. Both choices complete the game, and the other ending can be seen afterwards.

### 1.2 Clue ledger

Each clue is visible long before it is explained, and it is true from the first second of play.

| Clue | First seen | Explained |
|---|---|---|
| The Meter: an unnamed counter that takes a fixed share of all Light | Minute 3 | End of act 2: it feeds the engines |
| The Dial's needle always drifts west | Minute 4 | End of act 2: the pull of the engines |
| The wind always blows from the west | Act 1 places | End of act 2: the city is moving west |
| The stars never move | Act 1 places | End of act 2: the city keeps pace with the turning of the Earth |
| Blackouts come at regular intervals | End of act 1 | End of act 2, then act 3: the log counts nights |

### 1.3 Story rules

1. A question is open within the first 3 minutes.
2. Every new thing appears as a dark outline before it can be reached.
3. Each act answers its question and opens the next one.
4. Story never blocks production. A fragment opens in a side card and stays in the Log to be read again. It never opens a window over the game, and it has no timer.
5. A fragment has about 40 words and never more than 60.
6. Story progress is never lost in a reset.

| Fragments | Count |
|---|---|
| Opening and Meter beats | 4 |
| Residents (10 people, 2 fragments each) | 20 |
| Places revealed by the Beam (act 1: 6, act 2: 14, act 3: 16) | 36 |
| Act turns and endings | 8 |
| **Total** (about 2,700 words per language) | **68** |

The game ships in Italian and English, with all text in one string table per language.

## 2. Players and bots

Game clock: `t = 0` is 08:00 on day 1. "Day N" is a 24-hour block counted from `t = 0`. A **purchase** is one button press that spends a currency, whatever the quantity. Automatic purchases do not count.

| | Active | Optimizer | Idle |
|---|---|---|---|
| Online | 08:00–09:00, 13:00–14:00, 20:30–21:30 | Same as Active | First 10 min at 08:00, then 2 min at 16:00, 00:00, 08:00, and so on every 8 h |
| Longest gap | 10 h 30 min | 10 h 30 min | 8 h |
| Looks at the shop | Every 5 s | Every 2 s | Every 3 s |
| Crank, first 10 min | 4 turns/s | 6 turns/s | 4 turns/s |
| Crank, minutes 10–60 online | 2 turns/s | 3 turns/s | None |
| Crank, first 2 min after a reset | 4 turns/s | 6 turns/s | 4 turns/s |
| Crank, otherwise | None | None | None |
| Dial in tune while online | 80% of the time | 95% of the time | 80% in the first 10 min, then never |

Holding the crank gives 4 turns/s, so no fast clicking is needed. The game accepts at most 8 turns/s.

### 2.1 Purchase rules

- **Active.** Buys an affordable upgrade first, then the most expensive source it can afford. It saves only when the next new source or upgrade is less than 30 s away at the current rate.
- **Optimizer.** Always goes for the lowest payback (cost / increase in current output) among everything visible, and waits for it if it is not affordable yet. Items that do not raise output are bought when they cost at most 5% of the Light earned in the run.
- **Idle.** Same choice as Active but never saves, and buys the largest quantity it can once buying in bulk is unlocked. It stops when the check ends or when nothing is affordable.

### 2.2 Prestige rules

`M` is the permanent multiplier after the reset divided by the one before it. The same rules apply to both layers, each with its own `M`. The first reset of a layer happens as soon as it is unlocked, if the time left in the session allows it.

- **Active.** Resets when `M ≥ 1.5`, there has been no purchase for 60 s, and at least 15 min of the session are left.
- **Optimizer.** Resets when `log(M) / elapsed run time` starts to fall, with at least 15 min of the session left.
- **Idle.** Resets at the start of a check when `M ≥ 1.5`, and spends the rest of the check rebuilding.

### 2.3 Beam and Kept Lights rules

- **Active.** Aims at the cheapest place. Keeps the most recently revealed places that raise output.
- **Optimizer.** Aims at the place with the best payback (exposure needed / increase in output). Keeps the set with the highest projected output.
- **Idle.** Aims at the most expensive place that will be done by the next check, or the cheapest if none will. Keeps places that help offline or the Beam first.

### 2.4 The bots must differ

At least 20% of the first 200 purchases must differ between Active and Optimizer, position by position, and their completion times must differ by at least 10%. If not, the rules are corrected before any balancing.

## 3. Pacing curve

### 3.1 Time to next purchase

"Target" is the median the economy aims for: missing it raises a warning. "Limit" is pass/fail.

| Stage | Active target | Optimizer target | Limit (both) |
|---|---|---|---|
| Minutes 0–10 | 8–15 s | 8–15 s | 30 s |
| Minutes 10–60 | 20–45 s | 15–45 s | 10 min |
| Minute 60 to first Blackout | 30–90 s | 30–90 s | 10 min |
| Act 2 | 30–120 s | 30–120 s | 10 min |
| Act 3 | 60–180 s | 60–180 s | 10 min |

The 10-minute limit does not apply while a prestige is available. Idle follows the Active values in its first 10 minutes. In a check, its first purchase or reset comes within 10 s of arrival (P5).

**Opening workload.** The opening asks for 4 to 7.5 purchases per minute, with a limit of 10 per minute over the 10 minutes. Buying ×10 unlocks around minute 15. If the simulation goes over the limit, ×10 moves earlier or early costs go up.

### 3.2 First 10 minutes (all profiles)

| Time | New element | Accepted window |
|---|---|---|
| 0:00 | Crank, first line of text, outline of the dark city | Fixed |
| 0:20 | First Candle | ≤ 0:30 |
| 1:00 | Oil Lamp | 0:40–1:30 |
| 2:00 | First resident appears in a window | 1:30–2:45 |
| 3:00 | The Meter starts to count | 2:15–4:00 |
| 4:00 | Tuning Dial | 3:00–5:00 |
| 5:00 | Gas Lantern | 4:00–6:30 |
| 6:00 | The Beam, with 2 places to choose from | 5:00–7:30 |
| 8:00 | First place revealed | 7:00–9:30 |

Two new things are never more than 2 minutes apart, and the player has read at least 4 fragments by minute 10.

### 3.3 First hour and first day

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| Buy ×10, Arc Lamp | 15 min (10–20) | 15 min (10–20) | First check (8 h) |
| Second place revealed | 20 min (15–30) | 20 min (12–30) | First check (8 h) |
| Neon Sign | 35 min (25–50) | 30 min (20–45) | By the second check (16 h) |
| Third place revealed | 45 min (30–60) | 40 min (25–60) | By the second check (16 h) |
| First Blackout | 1 h 35 min online, about 5 h 35 min elapsed (1 h 15 min–2 h 30 min online) | 1 h 25 min online (1 h 05 min–2 h 30 min online) | Third check (24 h) at the latest |
| Blackouts by the end of day 1 | 2–3 | 2–4 | 0–1 |

### 3.4 Prestige and ending

Days elapsed from the start. The window in brackets is pass/fail.

| Event | Active | Optimizer | Idle |
|---|---|---|---|
| First Change of Course (end of act 2) | 4 (2.5–5) | 3.2 (2–4.5) | 8 (5–11) |
| Second Change of Course | 6.5 (5–9) | 5.2 (3.5–7.5) | 13.5 (9–18) |
| Third Change of Course | 8.5 (6–12) | 6.8 (4.5–9.5) | 18 (12–23) |
| **Dawn (game complete)** | **10 (7–14)** | **8 (6–12)** | **22 (14–28)** |

- **Active:** 10 days are 30 hours online, inside the 1–2 weeks requested.
- **Optimizer:** 20% faster than Active. A larger gap would mean that playing by instinct is punished.
- **Idle:** 22 days are about 66 checks and a little over 2 hours of play in total. Below 14 days, playing actively would not matter. Above 28 days, 68 fragments would be too few to keep the story moving.

The Active bot should perform about 18 Blackouts: 8 before the first Change of Course, then about 5, 3 and 2. This is reported, not judged.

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
| R1 | After each reset, Active and Optimizer return to the previous peak | ≤ 1/3 of the time the previous run took to reach it |
| R2 | The same for Idle | Reported only |
| A1 | Output of an attended city / unattended city, same state, from minute 10 | 1.5–3 at all times, 1.8–2.2 on average for Active |
| S1 | Longest time online without a new fragment, Active and Optimizer | ≤ 45 min |
| S2 | Idle checks with at least one new fragment | ≥ 60%, and never 3 checks in a row without |
| S3 | Fragments read in the first 10 min, all profiles | ≥ 4 |
| C1 | Alternative strategies for each main choice | Finish within 15% of each other, or each wins in a documented context |
| B1 | Bots differ | As in 2.4 |
| X1 | ±20% on key parameters | T, P, R, A and S still pass, or the safe range is documented |

A **meaningful decision** is a worthwhile prestige (`M ≥ 1.5`), a newly unlocked choice, or purchases in that check that raise output by at least 10% in total. A newly revealed place counts, because a new target must be chosen.

**How the peak is measured (R1).** The peak is the highest output of the previous run: for a Blackout, the previous Blackout run; for a Change of Course, the whole previous course. Time is elapsed time, nights included. The script also reports time online and flags any reset where the two measures disagree.

## 5. Core loop

1. Light comes from sources (Candle, Oil Lamp and so on) and, at the start, from the crank.
2. Light buys more sources and upgrades.
3. The Meter takes its share of everything that is produced.
4. Total output drives the Beam, which reveals places.
5. A place gives a story fragment and a rule. A key place ends the act and unlocks a prestige.
6. A Blackout turns off the city. What was discovered stays, and the next run is faster and plays differently.

### 5.1 Resources

| Resource | Source | Spent on | Lost in |
|---|---|---|---|
| Light | Crank and sources, minus the Meter | Sources and upgrades | Blackout, Change of Course |
| Exposure | Rises with output. It costs no Light | Fills the place the Beam is aimed at | Never |
| Afterglow | Blackout | Permanent upgrades of layer 1 | Change of Course |
| Headway | Change of Course | Permanent upgrades of layer 2 | Never |

### 5.2 Sources

There are 10 sources. Each one has a resident, the first person to live by that light.

| # | Source | Available from |
|---|---|---|
| 1 | Candle | Start |
| 2 | Oil Lamp | Act 1 |
| 3 | Gas Lantern | Act 1 |
| 4 | Arc Lamp | Act 1 |
| 5 | Neon Sign | Act 1 |
| 6 | Floodlight | Act 1, shortly before the first Blackout |
| 7 | Tram Line | After the first Blackout |
| 8 | Power House | Later in act 2 |
| 9 | Signal Tower | After the first Change of Course |
| 10 | Mirror Array | After the second Change of Course |

The next source is always visible as an outline.

### 5.3 Upgrades

| Kind | What it does | Unlocked by |
|---|---|---|
| Source upgrade | Multiplies one source | Owning a number of that source |
| Resident's favour | Links two sources, so that one strengthens the other | Meeting both residents |
| Crank upgrade | Stronger turns, act 1 only | Number of turns and sources |
| Dial upgrade | Longer time in tune | Places and acts |
| Lens upgrade | Faster Beam | Places and acts |

### 5.4 The Dial (active play)

The grid has a needle that slowly drifts west. While it is inside the band, the city is **in tune** and produces more. One tap brings the needle back. Out of tune, the city runs at its normal rate and nothing is lost.

- A tap is needed about every 20 s in act 1, 40 s in act 2 and 60 s in act 3. That is never more than 3 taps per minute.
- **Attended output is 2.0 times unattended output** for a player who keeps the needle in tune 80% of the time. The Optimizer, at 95%, gets about 2.2.
- **Why 2.0.** Below 1.5 the player does not feel the effect. Close to 3, leaving the game feels like a punishment. At 2.0, 3 hours online add only 3 hours of production to a 24-hour day (+12.5%). The real advantage of active play is buying and resetting more often.
- The Dial is never automated, because an automatic Dial would erase the difference between attended and unattended play.

In the first 10 minutes the crank is most of the output, so the ratio has no useful meaning. A1 therefore starts at minute 10. After the first hour the crank gives at most 10% of unattended output.

### 5.5 The Beam (gimmick)

- The Beam lights **one** place at a time. The player chooses among 2 or 3 outlines. Each one shows the exposure it needs, the time left at the current rate, and the kind of rule it hides.
- Exposure grows with output but less than proportionally, so a reset slows the Beam without stopping it.
- Changing target keeps the exposure already given to the old one.
- The Beam works offline exactly as it does online out of tune.
- When a place is done and no other is chosen, the extra exposure goes into a reserve for the next choice, up to the cost of one place. After the first Blackout the player can also set the next target in advance.
- Every revealed place stays revealed for the rest of the game.

### 5.6 Kept Lights

If every rule were always active, the Beam would only decide the order of discovery. So from the first Blackout **only a few places can stay lit**, and only lit places apply their rule.

- Before the first Blackout every revealed place is active.
- At each Blackout the player picks the Kept Lights for the next run. There are 3 at first, and up to 6 by the end of the game.
- The set can be changed only at a Blackout, so it is a commitment.

| Rule family | Favours | Example |
|---|---|---|
| Works | Raw output | A source produces more |
| Thrift | Buying | Sources cost less |
| Night Shift | Long absences | More output while away |
| Lens | Discovery | Faster Beam |
| Hands | Attended play | Better Dial and crank |

No set of Kept Lights may break A1: with any choice, attended output stays between 1.5 and 3 times unattended output, both online and offline.

These families are the alternative strategies tested in phase 5. The full list of 36 places and their numbers comes in phase 4.

### 5.7 The Meter

From minute 3 the interface shows a counter with no name that takes a fixed share of all Light. It cannot be touched in act 1 or 2. After the first Change of Course it gets its name, **Engines**, and a lever: a higher share gives more Headway but less Light to spend.

## 6. Prestige layers

Two layers and a final act. A third layer would add one more set of permanent upgrades but no new question, so the ending takes its place.

| | Layer 1: Blackout | Layer 2: Change of Course | Final act: Dawn |
|---|---|---|---|
| Role | Rebuild faster, choose what stays lit | Change the rules of the night the city travels through | End the story |
| Unlocked by | The Logbook, last place of act 1 | The Engine Room, last place of act 2 | The Observatory, last place of act 3, after the third Change of Course |
| Gives | Afterglow | Headway | One of two endings |
| New beyond speed | Kept Lights, Beam queue | Engine lever, a choice of heading with its own rule | A last run with the engines in the player's hands |
| First time, Active | Day 1 | Day 4 | Day 10 |
| Times, Active | About 18 | 3 | 1 |

Formulas, currencies and the choice inside each layer are defined in phase 4.

## 7. What the player does, from active to idle

| Stage | Main activity | Attention asked | What becomes automatic |
|---|---|---|---|
| Minutes 0–10 | Turning the crank, buying every 8–15 s | Constant | Nothing |
| Minutes 10–60 | Buying, tuning, aiming the Beam | High | The crank stops mattering |
| Rest of act 1 | Saving for new sources, looking for the Logbook | Medium | Buying ×10 |
| Act 2 | Choosing Kept Lights, planning Blackouts | Medium, in short sessions | Residents buy the cheapest sources |
| Act 3 | Choosing headings, setting the Engine lever | Low, few decisions with large effects | Residents buy every source except the three highest |
| Dawn | The last choice | One decision | Everything |

**How the shift works.** Three things change together: the crank fades within the first hour, the Dial needs a tap less and less often, and residents take over the cheapest purchases. Offline production is meant to equal unattended online production. Being present already pays through the Dial, so a second penalty for being away is not needed. The method and the cap are defined in phase 3, and the cap must be longer than the 10 h 30 min gap of the Active player.

## 8. Platform

- **Desktop:** the map in the centre, sources on the right, the Log on the left.
- **Mobile:** the map on top, with sources, upgrades and Log in tabs below. Every action works with one thumb, and holding replaces fast tapping.
- Dark interface until the ending. Text contrast is at least 4.5:1 and movement stops with `prefers-reduced-motion`.
- The economy has no random elements.
