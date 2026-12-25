# Before Dawn: Game Design Document

Working title. Status: **complete, ready to be implemented**. The prompt for that session is in `docs/gdd/prompts/before-dawn-game.md`.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, core loop | Approved |
| 3 | Economy: formulas, constants, tick, offline | Approved, with the changes listed in 9.8 |
| 4 | Progression, prestige, gimmick numbers, ending | Approved, with the changes listed in 10.9 |
| 5 | Full simulation, strategies, sensitivity | Approved |
| 6 | Final review, limits and playtest hypotheses | Approved |

Sections 2 to 4 hold the approved **design targets**. Sections 9 and 10 hold the formulas and constants that produce them, section 11 the results of the simulation, section 12 every constant and section 13 the states and actions to implement. The tables are written by `node sim/before-dawn/run.mjs` from `before-dawn/config.mjs`, so the document and the code cannot disagree. Thresholds change only with the owner's consent.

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
2. Every new thing appears as a dark outline before it can be reached. Upgrades and the Beam are the exception: their panels stay hidden until there is something in them.
3. Each act answers its question and opens the next one.
4. Story never blocks production. A fragment opens in a side card and stays in the Log to be read again. It never opens a window over the game, and it has no timer.
5. A fragment has about 40 words and never more than 60.
6. Story progress is never lost in a reset.

| Fragments | Count |
|---|---|
| Opening, Meter, Dial and Beam | 4 |
| Residents (10 people, 7 fragments each) | 70 |
| Places revealed by the Beam (act 1: 6, act 2: 14, act 3: 16) | 36 |
| Logbook lines, one for each Blackout after the first (about 15 words each) | 24 |
| Act turns and endings: first Blackout, three Changes of Course, the Horizon, the last choice, two endings | 8 |
| **Total** (about 5,100 words per language) | **142** |

Section 10.6 says what each fragment must state. The game ships in Italian and English, with all text in one string table per language.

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
- **Optimizer.** Once buying in bulk is unlocked, it also compares buying 10 units at once. Always goes for the lowest payback (cost / increase in current output) among everything visible, and waits for it if it is not affordable yet. If the best choice is 10 units, it buys them one at a time, because the total price is the same. While it waits, it buys anything that pays for itself before the wait ends. Items that do not raise output are bought when they cost at most 5% of the Light earned in the run.
- **Idle.** Plays its first 10 minutes exactly like Active, because at that point both are new players. In checks it makes the same choice as Active but never saves, and buys the largest quantity it can once buying in bulk is unlocked. It stops when the check ends or when nothing is affordable.

### 2.2 Prestige rules

`M` is the permanent multiplier after the reset divided by the one before it. The same rules apply to both layers, each with its own `M`. The first reset of a layer happens as soon as it is unlocked, if the time left in the session allows it.

- **Active.** Resets when `M ≥ 1.5`, there has been no purchase that raises output by 2% or more for 60 s, and at least 15 min of the session are left.
- **Optimizer.** Resets when `M ≥ 1.2` and `log(M) / elapsed run time` starts to fall, with at least 15 min of the session left.
- **Idle.** Resets at the start of a check when `M ≥ 1.5`, and spends the rest of the check rebuilding.

### 2.3 Beam and Kept Lights rules

Every bot aims at a key place as soon as it can, because that is where the story leads. Otherwise:

- **Active.** Aims at the cheapest place. Keeps the most recently revealed places that raise output or lower prices.
- **Optimizer.** Aims at the place with the best payback (exposure needed / increase in output). Keeps the set with the highest projected output, in which a price cut counts as the 0.2 power of an equal rise in output, and a faster Beam as the 0.8 power.
- **Idle.** Like Active for its first 8 minutes, then aims at the most expensive place that will be done by the next check, or the cheapest if none will. Keeps places that help offline or the Beam first.

**Change of Course.** Every bot makes it as soon as it is available, if its session rule allows it. Active takes the Storm Road, Optimizer and Idle take the Polar Road. All three set the Engine lever to 30%, and the Optimizer lowers it to 10% in the last course, where Headway has no further use. At each Blackout they make the first promise still open in the order of section 10.2.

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
- **Idle:** 22 days are about 66 checks and a little over 2 hours of play in total. Below 14 days, playing actively would not matter. Above 28 days, the fragments would be too few to keep the story moving.

The target for the Active bot was about 18 Blackouts: 8 before the first Change of Course, then about 5, 3 and 2. This is reported, not judged. The final simulation gives 21: 11, 4, 4 and 2 (10.7).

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
| Afterglow | Blackout | Nothing. It is a level that multiplies output | Change of Course |
| Headway | Change of Course | Nothing. It multiplies output | Never |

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
| 8 | Power House | When the Turbine Hall is revealed, in act 2 |
| 9 | Signal Tower | After the first Change of Course |
| 10 | Mirror Array | After the second Change of Course |

The next source is always visible as an outline. It goes on sale when the player owns the previous one and the run has earned enough Light (9.2).

### 5.3 Upgrades

| Kind | What it does | Unlocked by |
|---|---|---|
| Source upgrade | Doubles one source | Owning a number of that source |
| Resident's favour | Links two sources, so that one strengthens the other | Meeting both residents |
| Crank upgrade | Stronger turns | Owning a number of the first sources |
| Lens upgrade | Faster Beam | Places revealed |

The Dial has no upgrade to buy. Its longer time in tune arrives for free when a new act begins.

### 5.4 The Dial (active play)

The grid has a needle that slowly drifts west. While it is inside the band, the city is **in tune** and produces more. One tap brings the needle back. Out of tune, the city runs at its normal rate and nothing is lost.

- A tap is needed about every 20 s in act 1, 40 s in act 2 and 60 s in act 3. That is never more than 3 taps per minute.
- **Attended output is 2.0 times unattended output** for a player who keeps the needle in tune 80% of the time. The Optimizer, at 95%, gets about 2.2.
- **Why 2.0.** Below 1.5 the player does not feel the effect. Close to 3, leaving the game feels like a punishment. At 2.0, 3 hours online add only 3 hours of production to a 24-hour day (+12.5%). The real advantage of active play is buying and resetting more often.
- The Dial is never automated, because an automatic Dial would erase the difference between attended and unattended play.

In the first 10 minutes the crank is most of the output, so the ratio has no useful meaning. A1 therefore starts at minute 10. After the first hour the crank gives at most 10% of unattended output.

### 5.5 The Beam (gimmick)

- The Beam lights **one** place at a time. The player chooses among up to 3 outlines: the key place first, if it is available, then the ones that need the least exposure. Each one shows the exposure it needs, the time left at the current rate, and the kind of rule it hides.
- Exposure grows with output but less than proportionally, so a reset slows the Beam without stopping it.
- Changing target keeps the exposure already given to the old one.
- The Beam works offline exactly as it does online out of tune.
- When a place is done and no other is chosen, the extra exposure goes into a reserve for the next choice, up to the cost of the dearest ordinary place on offer. Key places do not raise this cap, or one long night would end an act on its own. After the first Blackout the player can also set the next target in advance (one place in the queue).
- Every revealed place stays revealed for the rest of the game. Each place after the sixth also raises all output by 8% for good, kept lit or not (10.5).

### 5.6 Kept Lights

If every rule were always active, the Beam would only decide the order of discovery. So from the first Blackout **only a few places can stay lit**, and only lit places apply their rule.

- Before the first Blackout every revealed place is active.
- At each Blackout the player picks the Kept Lights for the next run. There are 3 at first, and up to 6 by the end of the game.
- The set can be changed only at a Blackout or a Change of Course, so it is a commitment.

| Rule family | Favours | Example |
|---|---|---|
| Works | Raw output | A source produces more |
| Thrift | Buying | Sources and upgrades cost less |
| Night Shift | Long absences | Time away counts more for Afterglow |
| Lens | Discovery | Faster Beam |
| Hands | Attended play | Lower prices while in tune |

No set of Kept Lights may break A1: with any choice, attended output stays between 1.5 and 3 times unattended output, both online and offline.

These families are the alternative strategies compared in section 10.7. The full list of places is in sections 9.5 and 10.5.

### 5.7 The Meter

From minute 3 the interface shows a counter with no name that takes a fixed share of all Light. It cannot be touched in act 1 or 2. After the first Change of Course it gets its name, **Engines**, and a lever: a higher share gives more Headway but less Light to spend (10.3).

## 6. Prestige layers

Two layers and a final act. A third layer would add one more multiplier but no new question, so the ending takes its place.

| | Layer 1: Blackout | Layer 2: Change of Course | Final act: Dawn |
|---|---|---|---|
| Role | Rebuild faster, choose what stays lit | Change the rules of the night the city travels through | End the story |
| Unlocked by | The Logbook, last place of act 1 | The Engine Room, last place of act 2 | The Observatory, last place of act 3, after the third Change of Course, then the Horizon |
| Gives | Afterglow | Headway | One of two endings |
| New beyond speed | Kept Lights, promises, Beam queue | Engine lever, a choice of heading with its own rule | A last run with the engines in the player's hands |
| First time, Active (simulated) | Day 1 | Day 4 | Day 8.5 |
| Times, Active (simulated) | 21 | 3 | 1 |

Formulas, currencies and the choice inside each layer are in section 10.

## 7. What the player does, from active to idle

| Stage | Main activity | Attention asked | What becomes automatic |
|---|---|---|---|
| Minutes 0–10 | Turning the crank, buying every 8–15 s | Constant | Nothing |
| Minutes 10–60 | Buying, tuning, aiming the Beam | High | The crank stops mattering |
| Rest of act 1 | Saving for new sources, looking for the Logbook | Medium | Buying ×10 |
| Act 2 | Choosing Kept Lights, planning Blackouts | Medium, in short sessions | With the Neighbours promise, residents buy the cheapest sources |
| Act 3 | Choosing headings, setting the Engine lever | Low, few decisions with large effects | Residents buy every source except the three highest |
| Dawn | The last choice | One decision | Everything |

**How the shift works.** Three things change together: the crank fades within the first hour, the Dial needs a tap less and less often, and residents take over the cheapest purchases. Offline production is meant to equal unattended online production. Being present already pays through the Dial, so a second penalty for being away is not needed. The method and the 24-hour cap are in section 9.6. The shop stays open to frequent buying in acts 2 and 3, but it no longer asks for it: a player who looks every 2 to 5 minutes finishes on day 8.0 (11.5).

## 8. Platform

- **Desktop:** the map in the centre, sources on the right, the Log on the left.
- **Mobile:** the map on top, with sources, upgrades and Log in tabs below. Every action works with one thumb, and holding replaces fast tapping.
- Dark interface until the ending. Text contrast is at least 4.5:1 and movement stops with `prefers-reduced-motion`.
- The economy has no random elements.

## 9. Economy

All formulas are in `before-dawn/economy.mjs`, a pure module: no clock, no random numbers, no files and no page access. The game and the simulation import the same file, together with `config.mjs`.

### 9.1 Symbols

| Symbol | Meaning |
|---|---|
| `b_i`, `p_i` | Price of the first unit and output of each unit of source `i` |
| `n_i` | Units of source `i` owned |
| `r` | Price growth: 1.2 for sources 1 to 6, 1.17 for sources 7 to 10 |
| `L` | Places revealed after the first six |
| `W`, `T`, `V` | Product of the active rules for output, prices and Beam: lit places, plus the heading. 1 at the start. In tune, `T` also includes the Hands discounts |
| `D`, `N` | Sum of the active bonuses for the Dial and for output while away. 0 at the start |
| `P` | Permanent bonus of the prestige layers: `1.08^L * (1 + 0.1 * Afterglow) * (1 + Headway)`. 1 at the start |
| `m` | Share taken by the Meter |

### 9.2 Prices

```text
price of the next unit     b_i * T * r^n_i
price of k units           b_i * T * r^n_i * (r^k - 1) / (r - 1)
most units for Light L     floor( log_r( L * (r - 1) / (b_i * T * r^n_i) + 1 ) )
source i goes on sale      when n_(i-1) > 0 and Light earned in this run >= openAt * b_i
```

After the logarithm the code moves the result up or down by one unit if rounding made it wrong.

**Why r = 1.2 at the start.** Every purchase is a press, and presses must not become mechanical. For the same thousandfold rise in price, `r = 1.15` asks for about 49 units and `r = 1.2` for about 38, which is 23% fewer. This is above the most common value in the genre: 1.07 for the first business of AdVenture Capitalist, 1.1 in Derivative Clicker, and 1.15 for 29 of the 44 ratios declared in the building file of Kittens Game, where the rest go from 1.10 to 2.5.

**Why 1.17 for the last four sources.** They are bought in long runs, where the Optimizer waits for one unit after another. With 1.2 each wait is 20% longer than the one before, and small changes to other constants were enough to push one of them over 10 minutes (10.9).

**Why sources open late.** If a source is on sale long before it is affordable, a careful player waits for it and buys nothing else. Kittens Game shows a building at 30% of its price for a similar reason.

### 9.3 Output

```text
source i            O_i = n_i * p_i * 2^M(n_i) * 2^U_i * (1 + f * n_(i-2))
unattended output   O   = (1 - m) * P * W * sum(O_i)
in tune             O * (1 + dialBonus + D)
while away          O * (1 + min(N, awayCap))
one crank turn      (1 - m) * P * crankBase * 2^C
```

- `M(n)` is the number of milestones reached and `U_i` the number of upgrades bought for that source. `C` is the number of crank upgrades.
- The last factor of `O_i` applies only after the favour between sources `i-2` and `i` is bought. It keeps old sources useful, because a cheap one strengthens a dear one.
- The crank has no share of output, so it fades by itself as the city grows.
- The Meter takes its share from the first second. Minute 3 only makes it visible.
- Prices grow exponentially while output grows in a straight line between doublings. Each run therefore slows down on its own, which gives the Blackout its reason.

### 9.4 Sources and upgrades

Sources 7 to 10, the Second Lens and the Great Lens belong to later acts and follow the same rules as the others.

<!-- BEGIN sources -->
| # | Source | Price of the first | Price growth | Output each, Light/s | On sale when the run has earned |
|---|---|---|---|---|---|
| 1 | Candle | 60 | 1.2 | 1.1 | Start |
| 2 | Oil Lamp | 140 | 1.2 | 2 | 308 |
| 3 | Gas Lantern | 1,600 | 1.2 | 4.5 | 3,520 |
| 4 | Arc Lamp | 39,000 | 1.2 | 23 | 85,800 |
| 5 | Neon Sign | 310,000 | 1.2 | 120 | 682,000 |
| 6 | Floodlight | 4.00e6 | 1.2 | 620 | 8.80e6 |
| 7 | Tram Line | 5.80e7 | 1.17 | 4,900 | 1.28e8 |
| 8 | Power House | 8.40e8 | 1.17 | 39,000 | 1.85e9 |
| 9 | Signal Tower | 1.20e10 | 1.17 | 310,000 | 2.64e10 |
| 10 | Mirror Array | 1.80e11 | 1.17 | 2.50e6 | 3.96e11 |
<!-- END sources -->

Prices of the source upgrades, by units owned. Each one doubles its source.

<!-- BEGIN sourceUpgrades -->
| Source | At 10 | At 25 | At 50 | At 100 | At 150 | At 200 |
|---|---|---|---|---|---|---|
| Candle | 929 | 14,309 | 1.37e6 | 1.24e10 | 1.13e14 | 1.03e18 |
| Oil Lamp | 2,167 | 33,389 | 3.19e6 | 2.90e10 | 2.64e14 | 2.40e18 |
| Gas Lantern | 24,767 | 381,585 | 3.64e7 | 3.31e11 | 3.01e15 | 2.74e19 |
| Arc Lamp | 603,694 | 9.30e6 | 8.87e8 | 8.07e12 | 7.35e16 | 6.69e20 |
| Neon Sign | 4.80e6 | 7.39e7 | 7.05e9 | 6.42e13 | 5.84e17 | 5.32e21 |
| Floodlight | 6.19e7 | 9.54e8 | 9.10e10 | 8.28e14 | 7.54e18 | 6.86e22 |
| Tram Line | 6.97e8 | 7.35e9 | 3.72e11 | 9.55e14 | 2.45e18 | 6.29e21 |
| Power House | 1.01e10 | 1.06e11 | 5.39e12 | 1.38e16 | 3.55e19 | 9.11e22 |
| Signal Tower | 1.44e11 | 1.52e12 | 7.70e13 | 1.98e17 | 5.07e20 | 1.30e24 |
| Mirror Array | 2.16e12 | 2.28e13 | 1.15e15 | 2.96e18 | 7.60e21 | 1.95e25 |
<!-- END sourceUpgrades -->

```text
source upgrade   priceUnits * b_i * r^need * T
favour           favourUnits * b_i * r^5 * T
```

The tables show prices without discounts. Discounts apply to every upgrade, crank and lens included.

<!-- BEGIN otherUpgrades -->
| Upgrade | Price | Effect | Appears when |
|---|---|---|---|
| Favour: Candle to Gas Lantern | 47,776 | Gas Lantern +2.5% for each Candle | 5 of both |
| Favour: Oil Lamp to Arc Lamp | 1.16e6 | Arc Lamp +2.5% for each Oil Lamp | 5 of both |
| Favour: Gas Lantern to Neon Sign | 9.26e6 | Neon Sign +2.5% for each Gas Lantern | 5 of both |
| Favour: Arc Lamp to Floodlight | 1.19e8 | Floodlight +2.5% for each Arc Lamp | 5 of both |
| Favour: Neon Sign to Tram Line | 1.53e9 | Tram Line +2.5% for each Neon Sign | 5 of both |
| Favour: Floodlight to Power House | 2.21e10 | Power House +2.5% for each Floodlight | 5 of both |
| Favour: Tram Line to Signal Tower | 3.16e11 | Signal Tower +2.5% for each Tram Line | 5 of both |
| Favour: Power House to Mirror Array | 4.74e12 | Mirror Array +2.5% for each Power House | 5 of both |
| Oiled Bearings | 86 | Crank x2 | 5 Candles |
| Longer Handle | 2,000 | Crank x2 | 10 Oil Lamps |
| Polished Lens | 51,000 | Beam x1.5 | 2 places revealed |
| Second Lens | 1.00e9 | Beam x1.5 | 10 places revealed |
| Great Lens | 1.00e13 | Beam x1.5 | 22 places revealed |
<!-- END otherUpgrades -->

### 9.5 The Beam in act 1

```text
exposure per second = scale * (current output, Dial included, crank excluded)^0.5 * V * lens
```

With an exponent of 0.5, doubling the output makes the Beam 41% faster. A reset that cuts output to 1% slows it to 10%, so the story keeps moving. While the player is away the Beam uses unattended output, without the Night Shift bonus.

<!-- BEGIN places -->
| Place | Family | Exposure | Rule | Can be aimed at |
|---|---|---|---|---|
| Clock Tower | Works | 2,000 | All sources +25% | When the Beam turns on |
| Bakery | Thrift | 26,000 | Prices -10% | When the Beam turns on |
| Glassworks | Lens | 700,000 | Beam +25% | After 1 place |
| Radio Shop | Hands | 300,000 | Dial bonus +0.2 | After 2 places |
| Wind Stairs | Night Shift | 110,000 | Output while away +20% | After 2 places |
| Logbook | Key place | 1.60e6 | Ends act 1, unlocks the Blackout | After 4 places |
<!-- END places -->

Night Shift bonuses never add up to more than +30% (`awayCap`). Above that, attended output could fall below 1.5 times output while away and break A1.

### 9.6 Time

**While the game is open** the module moves in fixed steps of 0.1 s. In each step it adds Light from sources and crank, moves the needle, adds exposure, checks unlocks and lets residents buy, in this order. The game collects real time and runs as many whole steps as fit, so results do not depend on the frame rate. If a gap is longer than 60 s, for example because the device was asleep, the game uses the offline calculation.

**While the player is away** output is constant between events, so there is no loop over steps:

```text
repeat until the absence is over:
  residents buy what they can (from act 2)
  t = min(time left, time until the target place is revealed, time until the next automatic purchase)
  Light    += O * (1 + min(N, awayCap)) * efficiency * t
  exposure += beam rate * t
  if the place is revealed, move the Beam to the next target in the queue
  compute O again
```

In act 1 a reveal is the only event, and the new rule applies at once. From act 2 a new place applies its rule only if it is kept lit in a later run, and an automatic purchase is an event too. It happens when the Light held reaches 20 times the price (10.2), so at time `(20 * price - Light) / output`.

- **Efficiency: 100%.** Unattended output is already half of attended output. A further cut would punish players for closing the page.
- **Cap: 24 hours.** It covers the longest gap of the three profiles (10 h 30 min) and a player who opens the game once a day. It also stops a week away from skipping an act. Kittens Game caps recovery at 10 game years, about 2 h 13 min, and 40 years later in the game, about 8 h 53 min.
- Antimatter Dimensions simulates time away with a limited number of steps. Here the exact calculation is possible because output does not change between events.

### 9.7 Check of the first run

The three bots play from the start until the first Blackout. Command: `node sim/before-dawn/run.mjs`. Tests: `node --test sim/before-dawn/economy.test.mjs`.

<!-- BEGIN firstRun -->
|  | Active | Optimizer | Idle |
|---|---|---|---|
| Logbook revealed (elapsed) | 5 h 39 min | 5 h 31 min | 24 h 00 min |
| Time online until the first Blackout | 1 h 39 min | 1 h 31 min | 14.0 min |
| Purchases | 236 | 233 | 116 |
| Light earned in the run | 3.18e8 | 3.78e8 | 3.23e8 |
| Unattended output at the end, Light/s | 44,827 | 61,278 | 10,569 |
| Places revealed | 5 | 5 | 6 |
| Sources owned (1 to 6) | 64, 60, 46, 29, 18, 11 | 57, 58, 46, 31, 25, 8 | 39, 35, 23, 14, 13, 6 |
<!-- END firstRun -->

<!-- BEGIN thresholds -->
| ID | Profile | Check | Value | Limits | Result |
|---|---|---|---|---|---|
| T4 | active | candle | 0.335 min online | 0 to 0.5 | pass |
| T4 | active | oilLamp | 1.25 min online | 0.67 to 1.5 | pass |
| T4 | active | resident:candle:1 | 1.67 min online | 1.5 to 2.75 | pass, near limit |
| T4 | active | meter | 3.17 min online | 2.25 to 4 | pass |
| T4 | active | dial | 3.82 min online | 3 to 5 | pass |
| T4 | active | gasLantern | 4.5 min online | 4 to 6.5 | pass |
| T4 | active | beam | 6.19 min online | 5 to 7.5 | pass |
| T4 | active | places1 | 8.59 min online | 7 to 9.5 | pass |
| T4 | active | bulk | 14.3 min online | 10 to 20 | pass |
| T4 | active | arcLamp | 13.7 min online | 10 to 20 | pass |
| T4 | active | places2 | 20.4 min online | 15 to 30 | pass |
| T4 | active | neonSign | 31 min online | 25 to 50 | pass |
| T4 | active | places3 | 37.8 min online | 30 to 60 | pass |
| T4 | active | blackout | 99.2 min online | 75 to 150 | pass |
| P1 | active | longest wait, minutes 0-10 | 25 s | 0 to 30 | pass, near limit |
| P3 | active | purchases per minute, minutes 0-10 | 5.4 /min | 0 to 10 | pass |
| P2 | active | longest wait after minute 10 | 110 s | 0 to 600 | pass |
| target | active | median wait, minutes 0-10 | 10 s | 8 to 15 | on target |
| target | active | median wait, minutes 10-60 | 25 s | 20 to 45 | on target |
| target | active | median wait, minute 60 to Blackout | 30 s | 30 to 90 | on target |
| A1 | active | attended / unattended, lowest minute | 1.9 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, highest minute | 2.17 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, average | 2.03 x | 1.8 to 2.2 | pass |
| A1 | active | attended / away (Night Shift included) | 1.63 x | 1.5 to 3 | pass, near limit |
| S1 | active | longest time online without a fragment | 14.3 min | 0 to 45 | pass |
| 5.4 | active | crank at 4 turns/s / unattended output, minute 60 | 0.00166 x | 0 to 0.1 | pass |
| S3 | active | fragments read by minute 10 | 8 | at least 4 | pass |
| T4 | optimizer | candle | 0.202 min online | 0 to 0.5 | pass |
| T4 | optimizer | oilLamp | 0.868 min online | 0.67 to 1.5 | pass |
| T4 | optimizer | resident:candle:1 | 1.7 min online | 1.5 to 2.75 | pass, near limit |
| T4 | optimizer | meter | 2.59 min online | 2.25 to 4 | pass, near limit |
| T4 | optimizer | dial | 3.15 min online | 3 to 5 | pass, near limit |
| T4 | optimizer | gasLantern | 4.47 min online | 4 to 6.5 | pass, near limit |
| T4 | optimizer | beam | 5.28 min online | 5 to 7.5 | pass, near limit |
| T4 | optimizer | places1 | 7.53 min online | 7 to 9.5 | pass |
| T4 | optimizer | bulk | 13.7 min online | 10 to 20 | pass |
| T4 | optimizer | arcLamp | 10.9 min online | 10 to 20 | pass, near limit |
| T4 | optimizer | places2 | 19.7 min online | 12 to 30 | pass |
| T4 | optimizer | neonSign | 21.2 min online | 20 to 45 | pass, near limit |
| T4 | optimizer | places3 | 54 min online | 25 to 60 | pass, near limit |
| T4 | optimizer | blackout | 90.9 min online | 65 to 150 | pass |
| P1 | optimizer | longest wait, minutes 0-10 | 18 s | 0 to 30 | pass |
| P3 | optimizer | purchases per minute, minutes 0-10 | 5.8 /min | 0 to 10 | pass |
| P2 | optimizer | longest wait after minute 10 | 342 s | 0 to 600 | pass |
| target | optimizer | median wait, minutes 0-10 | 10 s | 8 to 15 | on target |
| target | optimizer | median wait, minutes 10-60 | 16 s | 15 to 45 | on target |
| target | optimizer | median wait, minute 60 to Blackout | 2 s | 30 to 90 | off target |
| A1 | optimizer | attended / unattended, lowest minute | 2.14 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / unattended, highest minute | 2.35 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / away (Night Shift included) | 1.78 x | 1.5 to 3 | pass, near limit |
| S1 | optimizer | longest time online without a fragment | 29.5 min | 0 to 45 | pass |
| 5.4 | optimizer | crank at 4 turns/s / unattended output, minute 60 | 0.0016 x | 0 to 0.1 | pass |
| S3 | optimizer | fragments read by minute 10 | 8 | at least 4 | pass |
| T4 | idle | candle | 0.302 min online | 0 to 0.5 | pass |
| T4 | idle | oilLamp | 1.2 min online | 0.67 to 1.5 | pass |
| T4 | idle | resident:candle:1 | 1.65 min online | 1.5 to 2.75 | pass, near limit |
| T4 | idle | meter | 3.13 min online | 2.25 to 4 | pass |
| T4 | idle | dial | 3.78 min online | 3 to 5 | pass |
| T4 | idle | gasLantern | 4.45 min online | 4 to 6.5 | pass, near limit |
| T4 | idle | beam | 6.19 min online | 5 to 7.5 | pass |
| T4 | idle | places1 | 8.6 min online | 7 to 9.5 | pass |
| T4 | idle | bulk | 8.01 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | arcLamp | 8 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | places2 | 8 h elapsed | 0 to 8.04 | pass, near limit |
| T4 | idle | neonSign | 8 h elapsed | 0 to 16 | pass |
| T4 | idle | places3 | 16 h elapsed | 0 to 16 | pass, near limit |
| T4 | idle | blackout | 24 h elapsed | 0 to 24 | pass, near limit |
| P1 | idle | longest wait, minutes 0-10 | 24 s | 0 to 30 | pass, near limit |
| P3 | idle | purchases per minute, minutes 0-10 | 5.5 /min | 0 to 10 | pass |
| P4 | idle | checks with a meaningful decision | 1 share | 1 to 1 | pass |
| S2 | idle | checks with a new fragment | 1 share | at least 0.6 | pass |
| P5 | idle | slowest first purchase or reset in a check | 0 s | 0 to 10 | pass |
| S3 | idle | fragments read by minute 10 | 8 | at least 4 | pass |
| B1 | active / optimizer | different purchases in the first 200 | 0.74 share | 0.2 to 1 | pass |
| T1 | active | game complete | 8.52 days | 7 to 14 | pass |
| T4 | active | Change of Course 1 | 4 days | 2.5 to 5 | pass |
| T4 | active | Change of Course 2 | 5.52 days | 5 to 9 | pass, near limit |
| T4 | active | Change of Course 3 | 7.52 days | 6 to 12 | pass |
| T4 | active | Blackouts by the end of day 1 | 2 | 2 to 3 | pass, near limit |
| R1 | active | slowest return to the peak after a Blackout, share of the previous time | 0.063 | 0 to 0.333 | pass |
| R1 | active | slowest return to the peak after a Change of Course, share of the previous time | 0.315 | 0 to 0.333 | pass, near limit |
| P2 | active | longest wait after minute 10 | 175 s | 0 to 600 | pass |
| S1 | active | longest time online without a fragment | 30 min | 0 to 45 | pass |
| target | active | median wait, act 2 | 5 s | 30 to 120 | off target |
| target | active | median wait, act 3 | 5 s | 60 to 180 | off target |
| A1 | active | attended / unattended, lowest minute | 1.79 x | 1.5 to 3 | pass, near limit |
| A1 | active | attended / unattended, highest minute | 2.2 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, average | 2.01 x | 1.8 to 2.2 | pass |
| T2 | optimizer | game complete | 7.52 days | 6 to 12 | pass |
| T4 | optimizer | Change of Course 1 | 3.21 days | 2 to 4.5 | pass |
| T4 | optimizer | Change of Course 2 | 5 days | 3.5 to 7.5 | pass |
| T4 | optimizer | Change of Course 3 | 6.21 days | 4.5 to 9.5 | pass |
| T4 | optimizer | Blackouts by the end of day 1 | 3 | 2 to 4 | pass |
| R1 | optimizer | slowest return to the peak after a Blackout, share of the previous time | 0.124 | 0 to 0.333 | pass |
| R1 | optimizer | slowest return to the peak after a Change of Course, share of the previous time | 0.124 | 0 to 0.333 | pass |
| P2 | optimizer | longest wait after minute 10 | 396 s | 0 to 600 | pass |
| S1 | optimizer | longest time online without a fragment | 30 min | 0 to 45 | pass |
| target | optimizer | median wait, act 2 | 2 s | 30 to 120 | off target |
| target | optimizer | median wait, act 3 | 2 s | 60 to 180 | off target |
| A1 | optimizer | attended / unattended, lowest minute | 2.09 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / unattended, highest minute | 2.35 x | 1.5 to 3 | pass |
| T3 | idle | game complete | 19 days | 14 to 28 | pass |
| T4 | idle | Change of Course 1 | 8.33 days | 5 to 11 | pass |
| T4 | idle | Change of Course 2 | 13 days | 9 to 18 | pass |
| T4 | idle | Change of Course 3 | 16.7 days | 12 to 23 | pass |
| T4 | idle | Blackouts by the end of day 1 | 1 | 0 to 1 | pass, near limit |
| R2 | idle | slowest return to the peak after a Blackout, share of the previous time | none | at least 0 | pass |
| R2 | idle | slowest return to the peak after a Change of Course, share of the previous time | 0.215 | at least 0 | pass |
| P4 | idle | checks with a meaningful decision | 1 share | 1 to 1 | pass |
| S2 | idle | checks with a new fragment | 1 share | at least 0.6 | pass |
| S2 | idle | most checks in a row without a fragment | 0 | 0 to 2 | pass |
| P5 | idle | slowest first purchase or reset in a check | 0 s | 0 to 10 | pass |
| T2 | active / optimizer | Optimizer finishes sooner by | 0.117 share | 0.1 to 1 | pass, near limit |
| C1 | active | Kept Lights: slowest alternative against the fastest | 0.0663 share | 0 to 0.15 | pass |
| C1 | idle | Kept Lights: slowest alternative against the fastest | 0.0667 share | 0 to 0.15 | pass |
| C1 | active | First promise: slowest alternative against the fastest | 0 share | 0 to 0.15 | pass |
| C1 | idle | First promise: slowest alternative against the fastest | 0.0175 share | 0 to 0.15 | pass |
| C1 | active | Heading: slowest alternative against the fastest | 0.0597 share | 0 to 0.15 | pass |
| C1 | idle | Heading: slowest alternative against the fastest | 0.0176 share | 0 to 0.15 | pass |
| C1 | active | Engine lever: slowest alternative against the fastest | 0.0381 share | 0 to 0.15 | pass |
| C1 | idle | Engine lever: slowest alternative against the fastest | 0.0702 share | 0 to 0.15 | pass |
<!-- END thresholds -->

"Off target" is a warning about a median and not a failure. "Pass, near limit" means that the value is within 20% of a limit. Rows from T1 on cover the whole game (sections 10 and 11). X1 is in section 11.4.

**What to read in these results**

- **Idle values on the limit.** Idle only acts every 8 hours, so its times move in steps of 8 hours. A value equal to the limit means that the event happens in the right check. The 0.04 h added to its limits is the length of a check.
- **Optimizer medians below target.** This bot waits a few minutes for the best purchase and then makes several in a row, so the median is short while the longest wait stays within P2.
- **Medians of acts 2 and 3 below target.** Both bots buy almost every time they look at the shop: every 5 s for Active, every 2 s for the Optimizer. Section 11.5 shows that this is a habit of the bots and that the game does not need it.
- **Unlocks close to their window.** The Optimizer turns the crank 50% faster than Active, so its opening is always the earliest.

### 9.8 Changes to phase 3 made in phase 4

Playing the whole game showed problems that the first run could not show.

| Change | Before | Now | Why |
|---|---|---|---|
| Discounts | Sources only | Sources and upgrades | With several discounts lit, upgrades became many times dearer than sources, and the Optimizer waited more than 20 minutes |
| Neon Sign, price | 240,000 | 270,000 (310,000 after phase 5, see 10.9) | The Optimizer, now buying better, reached it before the 20-minute limit |
| Sources 7 to 10 | Provisional | Set by the whole game | First check beyond act 1 |
| Night Shift from act 2 | More output while away | Time away counts more for Afterglow | The +30% cap on output leaves no room for more places |
| Residents' stories | 2 parts, 68 fragments in all | 7 parts, 118 in all | With 2 parts, Active went 2 h 24 min online without a new fragment. With 6 parts, 2 h |

## 10. Progression and prestige

The numbers in this section come from bots that play the whole game, from the first turn of the crank to Dawn. The tables are generated like those of section 9.

### 10.1 Overview

| | Blackout | Change of Course | Dawn |
|---|---|---|---|
| Unlocked by | The Logbook, available after 4 places | The Engine Room, available after 17 places, then 25 and 31 places revealed | The Horizon, after all 36 places |
| Resets | Light, sources, upgrades bought with Light | The same, plus Afterglow and promises | Nothing: it ends the game |
| Keeps | Places, exposure, reserve, Afterglow, promises, Headway, story, everything already unlocked | Places, exposure, reserve, Headway, story, everything already unlocked | Everything, in the Log |
| Currency | Afterglow | Headway | None |
| New beyond speed | Kept Lights, promises, Beam queue, residents who buy | Engine lever, a heading with its own rule, one more Kept Light (first two times), sources 9 and 10 | One of two endings |
| The choice | Which places stay lit, which promise to make first | Which heading, how much Light to feed the engines | Stop or keep running |

### 10.2 Layer 1: Blackout

```text
G     = floor( 70 * (C / R_c)^0.39 )      Afterglow of this course, never lower than before
bonus = 1 + 0.1 * G                       multiplies all Light, crank included
C     = Light earned in this run, where Light earned while away counts as many times as the active places say
R_c   = reference of course c (section 12)
```

- **Afterglow is a level, not a sum.** After a Blackout, `G` becomes the value for this run or stays as it was if that is higher. Many short runs therefore give nothing: a longer run is the only way up.
- **Why 0.39.** Light must grow about 6 times to double Afterglow. The games studied go from 4 times (square root: Realm Grinder, AdVenture Capitalist) to 8 times (cube root: Cookie Clicker), up to 128 times in Egg, Inc. With a flatter curve the middle of act 2 stalls. With a steeper one the last courses run away.
- **Why the reference changes.** Each course begins again from a small Afterglow, so the first Blackout of a course matters. The references do not grow in order, because each one follows the bonus the player holds at that point.
- **At least half as much again.** After the first one, a Blackout is possible only when it multiplies the permanent bonus by 1.5 or more. The button shows the current value. A Blackout can therefore never be wasted.
- **Interval.** After the first one, a Blackout needs a run of at least 4 hours, time away included. This is the regular interval written in the Logbook, and it fits the 4-hour gap between two sessions of the Active player. Without it the best strategy was a Blackout every few minutes.
- **Kept Lights** are chosen when a run begins. During a run only an empty slot can be filled.

**Promises.** At each Blackout the player makes **one** promise to the residents. It costs nothing, can wait, and holds until the next Change of Course, when the player starts again. The choice is the order.

<!-- BEGIN promises -->
| Promise | Effect until the next Change of Course |
|---|---|
| Neighbours | Residents buy the 4 cheapest sources. Offered in act 2 only: in act 3 residents buy anyway |
| Open Door | +1 Kept Light |
| Spare Keys | Each run starts with 25 Candles, 25 Oil Lamps, 25 Gas Lanterns, 10 Arc Lamps, 10 Neon Signs |
<!-- END promises -->

**Residents who buy.** With the Neighbours promise in act 2, and always in act 3, residents buy one unit of the cheapest source on their list each time the Light held reaches 20 times its price. The player's savings are therefore hardly touched. In act 3 the list holds every open source except the three dearest. This also works offline.

### 10.3 Layer 2: Change of Course

```text
gain  = floor( 4900 * e * (F / 1.1e10)^0.4 )  added to Headway, which is never lost
e     = 1, 6, 200                         for the 1st, 2nd and 3rd Change of Course
bonus = 1 + Headway                       multiplies all Light, crank included
F     = Light the engines took during the whole course
```

- **Why 0.4 and why a sum.** Light must grow 5.7 times to double the gain. It adds up because there are only three, and none of them should feel cancelled by the next.
- **Why `e` grows.** A Change of Course takes away all the Afterglow of the course. With the same gain each time, the third one left the player with 40% of the bonus, and the return to the peak depended on a few minutes at the end of a session.
- **Only three.** They need the Engine Room, 25 places and 31 places. The gate is the story, so Headway cannot be farmed.
- **Kept Lights:** one more slot after the first and one after the second. With Open Door that makes 6.
- **Sources:** the Signal Tower opens after the first, the Mirror Array after the second.

**Choice 1, the heading.** It lasts for the whole course and applies on top of the Kept Lights. The same heading can be chosen again.

<!-- BEGIN headings -->
| Heading | Rule for the whole course |
|---|---|
| Polar Road | Light earned while away counts x3 for Afterglow |
| Coast Road | Prices divided by 20 |
| Storm Road | Output x1.4 |
<!-- END headings -->

**Choice 2, the Engine lever.** After the first Change of Course the Meter shows its name, and its share can be set to 10%, 30% or 50% at any time. Against 10%, 50% leaves 44% less Light to spend now and gives up to 1.9 times the Headway from the same output. In the last course Headway has no further use, so 10% is best there: the player sees that the city no longer needs to run. The lever is a light choice, worth less than half a day for Active (10.7).

### 10.4 Dawn

1. The Observatory can be aimed at after 33 places and three Changes of Course.
2. When all 36 places are lit, the only target left is **the Horizon**. The gimmick of the whole game performs its last act: the Beam points east for the first time.
3. When the Horizon is lit, the player chooses. **Cut the engines:** dawn comes and the interface turns from dark to light. **Keep running:** the city stays in the night, and every resident now knows why.
4. Both endings complete the game. Letters still waiting are delivered in the epilogue, and the other ending can then be seen from the Log.

There is no prestige after Dawn. The price of Dawn is exposure and not Light: with a price in Light, a player who had chosen the Lens family reached the end early and could not pay.

### 10.5 The 36 places

Families in short: **Works** raises output, **Thrift** lowers prices, **Lens** speeds up the Beam, **Night Shift** makes time away count more for Afterglow, **Hands** lowers prices while the city is in tune.

- Rules of several lit places multiply. Discounts apply to sources and upgrades alike.
- Within an act, places of one family have the same strength. The choice is about how to play, not about finding the best number.
- Raw output while away is not raised further, because that would break A1. Night Shift works on Afterglow instead.
- The six places of act 1 are in section 9.5. They can also be kept lit.
- **Every place revealed after the first six multiplies all output by 1.08 for good**, kept lit or not: people come back to live there. Without it a new place changed nothing until the next Blackout, and growth stopped at the end of each course.

<!-- BEGIN laterPlaces -->
| # | Place | Act | Family | Exposure | Rule while kept lit | Can be aimed at |
|---|---|---|---|---|---|---|
| 7 | Tram Depot | 2 | Works | 1.70e10 | Output x1.3 | After 6 places |
| 8 | Night Market | 2 | Thrift | 2.70e10 | Prices divided by 10 | After 6 places |
| 9 | Telegraph Office | 2 | Lens | 4.20e10 | Beam x1.7 | After 6 places |
| 10 | Hospital Ward | 2 | Night Shift | 6.70e10 | Light earned while away counts x3 for Afterglow | After 7 places |
| 11 | Roof Garden | 2 | Hands | 1.00e11 | Prices divided by 10 while in tune | After 8 places |
| 12 | Turbine Hall | 2 | Works | 1.60e11 | Output x1.3 | After 9 places |
| 13 | Pawnshop | 2 | Thrift | 2.50e11 | Prices divided by 10 | After 10 places |
| 14 | Planetarium | 2 | Lens | 3.80e11 | Beam x1.7 | After 11 places |
| 15 | Water Tower | 2 | Night Shift | 6.00e11 | Light earned while away counts x3 for Afterglow | After 12 places |
| 16 | Weather Station | 2 | Hands | 9.10e11 | Prices divided by 10 while in tune | After 13 places |
| 17 | Printworks | 2 | Works | 1.50e12 | Output x1.3 | After 14 places |
| 18 | School Room | 2 | Thrift | 2.30e12 | Prices divided by 10 | After 15 places |
| 19 | Bell Tower | 2 | Lens | 3.50e12 | Beam x1.7 | After 16 places |
| 20 | Engine Room | 2 | Key place | 5.40e12 | Ends act 2, unlocks the Change of Course | After 17 places |
| 21 | Sleeper Car | 3 | Night Shift | 1.00e18 | Light earned while away counts x5 for Afterglow | After 20 places |
| 22 | Radio Mast | 3 | Hands | 1.70e18 | Prices divided by 25 while in tune | After 20 places |
| 23 | Ash Garden | 3 | Works | 2.80e18 | Output x1.4 | After 20 places |
| 24 | Old Shelter | 3 | Thrift | 5.00e18 | Prices divided by 20 | After 21 places |
| 25 | Pilot House | 3 | Lens | 8.20e18 | Beam x2.1 | After 22 places |
| 26 | Shutter Works | 3 | Night Shift | 2.20e19 | Light earned while away counts x5 for Afterglow | After 23 places |
| 27 | Lamp Factory | 3 | Hands | 4.50e19 | Prices divided by 25 while in tune | After 24 places |
| 28 | Foundry | 3 | Works | 9.20e19 | Output x1.4 | After 25 places |
| 29 | Cold Store | 3 | Thrift | 1.80e20 | Prices divided by 20 | After 26 places |
| 30 | Lighthouse | 3 | Lens | 3.60e20 | Beam x2.1 | After 27 places |
| 31 | Archive | 3 | Night Shift | 7.50e20 | Light earned while away counts x5 for Afterglow | After 28 places |
| 32 | Cinema | 3 | Hands | 1.60e21 | Prices divided by 25 while in tune | After 29 places |
| 33 | Burnt Chapel | 3 | Works | 3.10e21 | Output x1.4 | After 30 places |
| 34 | Customs House | 3 | Thrift | 6.20e21 | Prices divided by 20 | After 31 places |
| 35 | Calendar Room | 3 | Lens | 1.20e22 | Beam x2.1 | After 32 places |
| 36 | Observatory | 3 | Key place | 2.50e22 | Shows the horizon | After 33 places and 3 Changes of Course |
| End | The Horizon | 3 | Key place | 3.60e22 | Dawn: the last choice | After 36 places |
<!-- END laterPlaces -->

The Turbine Hall also opens the Power House.

**Prices look much stronger than output, and they are not.** An output bonus raises Light, Beam and Afterglow together, while a discount raises only what a run can buy. These strengths were set by playing whole games with each family (10.7).

### 10.6 The story, place by place

One fragment for each place. These are the facts that each fragment must state. The final wording follows the rules of section 1.3.

| # | Place | What the player learns |
|---|---|---|
| 1 | Clock Tower | The clock stopped years ago. The keeper's old drawing shows the stars exactly where they are tonight |
| 2 | Bakery | The baker opens by the bell, never by the sun, and says that power cuts come "like the rent" |
| 3 | Glassworks | The order book has a standing order from the power station: a stronger lens every time |
| 4 | Radio Shop | Every station is silent except one, which sends a slow, regular beat |
| 5 | Wind Stairs | The steps are worn on one side only. The wind has always come from the west |
| 6 | **Logbook** | There was no fault. Your predecessors cut the power at regular intervals and signed each time. The next line is empty |
| 7 | Tram Depot | The old timetable lists a stop called Dawn, crossed out |
| 8 | Night Market | The sellers pack up just before each Blackout. They have always known the date |
| 9 | Telegraph Office | Messages from the east always begin with "Good morning" |
| 10 | Hospital Ward | Patients hear a hum in the floor. It is loudest during a Blackout |
| 11 | Roof Garden | Every plant leans east |
| 12 | Turbine Hall | The thickest cables do not go to the city. They go down |
| 13 | Pawnshop | A shelf of dark glasses and parasols that nobody can explain to the children |
| 14 | Planetarium | In the projector the stars turn. Outside they do not |
| 15 | Water Tower | The water never lies flat. After each Blackout it leans a little more |
| 16 | Weather Station | The wind grows stronger after every Blackout, always by the same amount |
| 17 | Printworks | The last newspaper asks everyone to be indoors "before the light" |
| 18 | School Room | A child drew the city on wheels. The teacher marked it wrong |
| 19 | Bell Tower | From the top, behind the city, a straight furrow runs to the horizon |
| 20 | **Engine Room** | During a Blackout all the power comes here. The city is moving west at the speed of night, and you have been driving it |
| 21 | Sleeper Car | The bunks were built for a journey with a fixed number of nights |
| 22 | Radio Mast | The regular beat is a countdown. It passed zero long ago |
| 23 | Ash Garden | A flower bed of ash, kept since the last morning. Someone still waters it |
| 24 | Old Shelter | A wall of names: those who did not come indoors in time |
| 25 | Pilot House | The wheel is locked to the west. The lock carries the mark of your station |
| 26 | Shutter Works | Shutters made to keep light out. The orders stop in the year the engines started |
| 27 | Lamp Factory | The first lamp ever made here is labelled "until morning" |
| 28 | Foundry | The engine plates are guaranteed for a number of nights. The city has gone far beyond it |
| 29 | Cold Store | Seeds, sorted by month, for the fields the city meant to stop at |
| 30 | Lighthouse | Its lamp faces backwards. It was built to see whether the dawn was gaining |
| 31 | Archive | The report on that dawn: one hour of fire. Last line: "We do not know whether it will happen again" |
| 32 | Cinema | The only film left was shot in daylight. The hall is full every night |
| 33 | Burnt Chapel | Burnt on its eastern side only |
| 34 | Customs House | Letters from other cities that ran, then stopped, and wrote back |
| 35 | Calendar Room | Two tallies on the wall: the nights planned, and the nights gone by. The people who knew how to stop died between the two |
| 36 | **Observatory** | The dawn behind the city looks like any other. The instruments cannot promise more. The lock in the Pilot House opens with your key |

**The twelve other beats.**

| When | What it says |
|---|---|
| Start | The switchboard is dead and the city is dark. There is a crank. A note in Sante's hand: "Start with one window" |
| Meter | A counter nobody mentioned starts to move. It takes a tenth of everything and has no label |
| Dial | The grid has a needle, and it slips west. The label says only "Bring it back" |
| Beam | The old searchlight still turns. It turns every way but east |
| First Blackout | You sign the line below the others. The lights go out, and for a moment the floor hums |
| First Change of Course | The counter gets its name: Engines. The wheel in front of you has always had three settings |
| Second Change of Course | From here you can see the furrow the city leaves. Nobody asked where it leads, so you did |
| Third Change of Course | The planned nights are over, and have been for years. Only the Observatory can still answer |
| Horizon | The Beam points east for the first time. The line of the ground is there, and it is grey, not black |
| Last choice | Your key fits the lock of the wheel. Cut the engines, or keep running |
| Ending: cut the engines | The hum stops. The light comes slowly, and Nives finds her shadow |
| Ending: keep running | The night goes on. This time everyone knows why, and signs the Logbook with you |

**Residents.** Each of the 10 residents has 7 parts, reached at 5, 27, 60, 100, 150, 200 and 250 units of their source.

| Source | Resident | Arc over the 7 parts |
|---|---|---|
| Candle | Nives, 8 | Collects words for things she has never seen. The last word is "shadow" |
| Oil Lamp | Bruno, night porter | Writes down who comes home. One name has been missing for years, and it is in the Old Shelter |
| Gas Lantern | Ines, lamplighter | Follows her grandfather's route and finds out that it was drawn to look west |
| Arc Lamp | Tobia, welder | Repairs a floor that keeps cracking, and learns what is under it |
| Neon Sign | Mara, bar owner | Her sign says OPEN TILL DAWN. At first it is a joke |
| Floodlight | Olmo, goalkeeper | Plays a match that never ends, because the rules say it stops at sunrise |
| Tram Line | Dora, driver | Drives the line east and always arrives a little later than she should |
| Power House | Sante, your predecessor | Taught you the switches and not the reason. Admits it slowly |
| Signal Tower | Livia, signaller | Answers a city that stopped running |
| Mirror Array | Elio, astronomer | Has the numbers for a safe dawn and is afraid of being wrong |

**Letters.** Residents' parts tend to become ready together, just after a reset. In act 1 they appear at once. From act 2 the first meeting with a resident still appears at once, and the other parts wait as letters. One letter arrives after 30 minutes online without any fragment, or when the player returns after at least 1 hour away.

**The Logbook lines.** From the second Blackout on, each Blackout adds one short line (about 15 words) to the Log: the note left by one of your predecessors. The player signs, and reads the line above. They go backwards, from the last operator to the first night. Lines 1 to 14 raise questions and explain nothing, because the Engine Room may still be dark when they are read.

| # | What the line says |
|---|---|
| 1 | "On time." Signed by Sante, in the same hand as the note taped to your switch |
| 2 | "On time. They asked me why again. I said maintenance." |
| 3 | "One minute late. Felt it in the floor all night." |
| 4 | "On time. My son lights candles before I even reach the lever." |
| 5 | "On time. The bell rang first. Who tells them?" |
| 6 | "Wind stronger after. I have stopped writing down how much." |
| 7 | "Skipped nothing. Slept nothing." |
| 8 | "New operator. Was told three things: the lever, the hour, do not ask." |
| 9 | "On time. Dreamt of a colour I have no word for." |
| 10 | "Four minutes late. Water stood crooked in the glass until noon." The word "noon" is underlined |
| 11 | "On time. Someone chalked a sun on the station door. I left it there." |
| 12 | "The old operator would not hand over the key to the lower stairs." |
| 13 | "On time. The planned number is behind us now. Nobody has said so aloud." |
| 14 | "Asked the Observatory. They answered with a question." |
| 15 | "All power below, as ordered. The city is lighter tonight. It moves better in the dark." |
| 16 | "Passed the fields we were meant to stop at. Did not stop." |
| 17 | "Vote in the Customs House: run, 212; stop, 209." |
| 18 | "The one who knew the stopping order died today. She said it was simple." |
| 19 | "Children born this year have never asked about morning." |
| 20 | "First winter we did not wait for spring." |
| 21 | "The glow behind us was only a glow. Nobody would look at it twice." |
| 22 | "Engines steady. We have outrun it by nine hours." |
| 23 | "They put my name on the lever so that someone would be ashamed to let go." |
| 24 | "First night. Everyone is inside. Tomorrow we decide when to stop." |

### 10.7 What the bots did

<!-- BEGIN journey -->
|  | Active | Optimizer | Idle |
|---|---|---|---|
| Change of Course 1, day | 4.0 | 3.2 | 8.3 |
| Change of Course 2, day | 5.5 | 5.0 | 13.0 |
| Change of Course 3, day | 7.5 | 6.2 | 16.7 |
| **Dawn, day** | **8.5** | **7.5** | **19.0** |
| Time online until Dawn | 26 h 00 min | 23 h 00 min | 2 h 02 min |
| Blackouts | 21 | 17 | 29 |
| Purchases | 9,270 | 18,287 | 2,099 |
| Fragments read by Dawn | 115 | 107 | 112 |
| Headway at Dawn | 2.90e16 | 1.56e16 | 6.74e15 |
| Largest number reached | 2.85e41 | 2.47e41 | 3.04e39 |
<!-- END journey -->

**How much each reset speeds up the next run.** Active profile, every reset:

<!-- BEGIN resets -->
| Reset | Day | Places | Permanent multiplier after / before | Previous peak, Light/s | Time it took | Time to be back there |
|---|---|---|---|---|---|---|
| Blackout 1 | 0.24 | 5 | x8.1 | 45,054 | 5 h 39 min | 7.0 min |
| Blackout 2 | 0.52 | 6 | x4.19 | 4.47e6 | 6 h 53 min | 8.0 min |
| Blackout 3 | 1.00 | 6 | x11.5 | 1.10e9 | 11 h 29 min | 5.2 min |
| Blackout 4 | 1.21 | 6 | x4.29 | 2.23e10 | 4 h 59 min | 5.4 min |
| Blackout 5 | 1.52 | 7 | x2.27 | 1.27e11 | 7 h 30 min | 7.3 min |
| Blackout 6 | 2.00 | 8 | x2.02 | 1.72e12 | 11 h 30 min | 18.4 min |
| Blackout 7 | 2.21 | 9 | x1.77 | 4.65e12 | 4 h 59 min | 9.3 min |
| Blackout 8 | 2.52 | 10 | x1.56 | 9.82e12 | 7 h 30 min | 10.7 min |
| Blackout 9 | 3.00 | 12 | x1.51 | 1.20e14 | 11 h 31 min | 9.8 min |
| Blackout 10 | 3.21 | 14 | x2.81 | 1.59e15 | 4 h 59 min | 12.3 min |
| Blackout 11 | 3.52 | 17 | x2.83 | 5.89e15 | 7 h 30 min | 13.4 min |
| **Change of Course** 1 | 4.00 | 20 | x199 | 2.19e16 | 96 h 00 min | 1.7 min |
| Blackout 12 | 4.21 | 20 | x5,185 | 2.48e20 | 5 h 01 min | 2.0 min |
| Blackout 13 | 4.52 | 20 | x58.2 | 1.01e25 | 7 h 30 min | 6.4 min |
| Blackout 14 | 5.00 | 21 | x7.9 | 7.72e26 | 11 h 30 min | 11.7 min |
| Blackout 15 | 5.21 | 23 | x1.86 | 1.51e28 | 5 h 00 min | 18.9 min |
| **Change of Course** 2 | 5.52 | 25 | x0.125 | 2.00e28 | 36 h 30 min | 11 h 30 min |
| Blackout 16 | 6.00 | 25 | x26.5 | 3.62e28 | 11 h 31 min | 7.9 min |
| Blackout 17 | 6.21 | 27 | x3.64 | 1.38e30 | 5 h 00 min | 16.0 min |
| Blackout 18 | 6.52 | 28 | x2.14 | 1.16e31 | 7 h 30 min | 19.2 min |
| Blackout 19 | 7.00 | 30 | x1.72 | 3.22e31 | 11 h 30 min | 22.5 min |
| **Change of Course** 3 | 7.52 | 31 | x2.95 | 6.38e31 | 41 h 28 min | 19.2 min |
| Blackout 20 | 8.00 | 32 | x1,417 | 1.87e32 | 11 h 31 min | 2.2 min |
| Blackout 21 | 8.21 | 35 | x18.8 | 4.48e35 | 5 h 00 min | 8.7 min |
<!-- END resets -->

- A Blackout multiplies the permanent bonus by 1.5 to 60, and far more just after a Change of Course, when Afterglow starts again from zero. The previous peak returns within 25 minutes, against the hours it had taken.
- The first Change of Course is worth about 200 times. **The second is the hard one:** it leaves about an eighth of the bonus, and the peak returns only in the next session, just inside the limit. The third gives about 3 times.

**The alternatives.** Each row is a whole game in which the player always makes the same choice. For Kept Lights, that family comes first and the newest places fill the other slots.

<!-- BEGIN strategies -->
| Choice | Alternative | Active: Horizon lit on day | Active: finishes on day | Idle: Horizon lit on day | Idle: finishes on day |
|---|---|---|---|---|---|
| Kept Lights | Works | 8.56 | 8.6 | 19.69 | 20.0 |
| Kept Lights | Thrift | 8.56 | 8.6 | 20.70 | 21.0 |
| Kept Lights | Lens | 8.03 | 8.0 | 21.01 | 21.3 |
| Kept Lights | Night Shift | 8.54 | 8.5 | 20.61 | 20.7 |
| Kept Lights | Hands | 8.56 | 8.6 | 25.46 | 25.7 |
| First promise | Neighbours | 8.26 | 8.5 | 19.29 | 19.3 |
| First promise | Open Door | 8.26 | 8.5 | 19.00 | 19.3 |
| First promise | Spare Keys | 8.27 | 8.5 | 18.92 | 19.0 |
| Heading | Polar Road | 8.04 | 8.0 | 19.29 | 19.3 |
| Heading | Coast Road | 8.04 | 8.2 | 19.00 | 19.0 |
| Heading | Storm Road | 8.26 | 8.5 | 19.33 | 19.3 |
| Engine lever | 10% | 8.04 | 8.2 | 18.67 | 19.0 |
| Engine lever | 30% | 8.26 | 8.5 | 19.29 | 19.3 |
| Engine lever | 50% | 8.25 | 8.2 | 20.00 | 20.3 |
<!-- END strategies -->

- **Kept Lights:** for Active the five families finish within half a day of each other. For Idle, Hands is much slower, because a player who never uses the Dial gets nothing from it. This is its documented context: Hands is for attended play, and the game says so on the place.
- **Heading:** no road wins for everybody. Polar is the best for Active and Coast for Idle, by half a day at most.
- **Engine lever and promises:** these are light choices. All the alternatives finish within one session of each other for Active and within four checks for Idle.

### 10.8 Largest number

Light reaches about 3e41 at Dawn. The Optimizer, left to play for 60 days without reaching the Horizon, gets to about 6e44. JavaScript numbers go up to 1.8e308, so **no big-number library is needed**. Whole numbers are exact up to 9e15, and beyond that the error is about one part in 1e16, too small to see. The interface shows numbers up to 999,999 in full, then with three digits and a suffix (M, B, T), then in scientific notation from 1e15.

### 10.9 Changes to phases 3 and 4 made in phase 5

With the constants approved in phase 4, eight parameters were changed by ±20%, one at a time. In 11 of the 16 variants the Optimizer waited more than 10 minutes for a purchase, up to 44 minutes. Most of these changes come from that analysis.

| Change | Before | Now | Why |
|---|---|---|---|
| Price growth, sources 7 to 10 | 1.2 | 1.17 | The waits just described: on these sources the Optimizer buys one unit after another |
| Places after the first six | No effect until kept lit | Output x1.08 for good, at once | Growth stopped at the end of each course |
| Blackout | Always allowed after 4 hours | Also needs a gain of at least x1.5 | Resets that did not pay for themselves |
| Afterglow | Exponent 0.36, references 3e8; 4.8e18; 1e28; 1e29 | Exponent 0.39, references in section 12 | Follow from the changes above |
| Headway | Same base each time | Base x1, x6, x200 | The third Change of Course took power away |
| Promises | Four, bought with Afterglow | Three, one free at each Blackout | Afterglow grew far beyond their prices, so all were bought together |
| Rules of Thrift, Night Shift and Hands | Prices divided by 5 and 8.3; x2.5 and x4; prices divided by 5.6 and 10 | Prices divided by 10 and 20; x3 and x5; prices divided by 10 and 25 | The five families stay close with the new growth |
| Headings | Polar x4, Coast 8.3 | Polar x3, Coast 20 | Polar was the best for every profile |
| Logbook lines | None | 24, one for each Blackout | Every reset now adds to the story. For the pace they are only a reserve: without them one of the 36 variants at ±20% fails S1 |
| Neon Sign, price | 270,000 | 310,000 | The Optimizer reached it 18 seconds after the earliest time allowed. Now the margin is 80 seconds |
| Exposure of the places of acts 2 and 3 | Set in phase 4 | Raised (9.5 and 10.5) | Growth is faster, so the same pace needs dearer places |
| Optimizer | Storm Road, lever always at 30%, Beam not counted | Polar Road, lever at 10% in the last course, Beam counted | It has to play as an informed player. Counting the Beam is what matters: without it Dawn comes on day 8.0 instead of 7.5. The road does not change the day |
| R1, how it is measured | A Blackout interrupted by a Change of Course before the return to the peak counted as a failure | It counts only if a third of the previous time had already passed | The old measure judged runs that had no time to return. With the final constants no reset is interrupted, so both measures give the same result. The difference is only in the sensitivity analysis |

## 11. Simulation

### 11.1 How it works

- `node sim/before-dawn/run.mjs` plays everything again and rewrites the tables, the CSV files, the charts and the report. It takes about 2 minutes on 4 cores. With `--fast` it skips the sensitivity analysis and takes about 20 seconds.
- The step is fixed at 0.1 s and there are no random numbers, so every run gives the same result. Alternatives and sensitivity use a step of 0.5 s to save time. The Active player reaches Dawn in the same session with both steps.
- Time away is computed exactly from one event to the next (9.6).

| File in `sim/before-dawn/` | Content |
|---|---|
| `../../before-dawn/config.mjs` | Every constant, shared with the game |
| `../../before-dawn/economy.mjs` | The rules, as a pure module shared with the game |
| `bots.mjs` | The three profiles and the alternative strategies |
| `thresholds.mjs` | The checks of sections 3 and 4 |
| `sensitivity.mjs`, `charts.mjs`, `run.mjs` | Sensitivity in parallel, charts, the single command |
| `economy.test.mjs` | Tests: `node --test sim/before-dawn/economy.test.mjs` |
| `out/report.md` | Results in one page, with the charts |
| `out/game-*-series.csv` | Resources, output, time to the next purchase and units owned, every 5 minutes online (30 s for Idle) |
| `out/game-*-events.csv`, `out/game-*-resets.csv` | Unlocks, story fragments and resets |
| `out/first-run-*.csv` | The same for the first run, with every purchase |
| `out/sensitivity.csv` | Every variant with the checks it fails |

**Tests.** They compare the price of k units and the most affordable units with a loop, and time away with the same time played step by step, automatic purchases and Afterglow rules included. The others cover what each reset keeps and loses, promises, Kept Lights, the ending, saving and loading, and determinism.

### 11.2 Output during the game

![Output of the three profiles, logarithmic scale](../../sim/before-dawn/out/output.svg)

### 11.3 Waiting time

![Longest wait for each hour online, logarithmic scale](../../sim/before-dawn/out/waits.svg)

### 11.4 Sensitivity (X1)

One parameter changes at a time, and the three bots play the first run and the whole game again. The safe range is the widest one in which every T, P, R, A and S check passes, apart from the 10% lead in T2, which is counted below the table. A number in brackets counts the failures.

<!-- BEGIN sensitivity -->
| Parameter | Dawn at -20% (Active / Optimizer / Idle) | Checks failed | Dawn at +20% | Checks failed | Safe range |
|---|---|---|---|---|---|
| Price of every source | 8.0 / 8.0 / 19.3 | T4 (12), P1 | 8.5 / 8.5 / 19.7 | T4 (2), P1 (2) | -5% to +10% |
| Output of every source | 9.0 / 9.2 / 20.7 | T4 (3), P1 (2), R1 | 7.6 / 7.2 / 17.7 | T4 (7), P1 | -5% to +5% |
| Price growth, r - 1, sources 1 to 6 | 7.5 / 7.0 / 19.0 | T4 (8) | 8.5 / 8.5 / 21.0 | T4 (4), P1 (2), S1 (2) | under ±5% |
| Price growth, r - 1, sources 7 to 10 | 5.6 / 6.0 / 16.0 | T1, T4 (2) | 12.2 / 10.2 / 24.3 | R1 (2), S1, P2 | under ±5% |
| Price of source upgrades | 8.5 / 7.5 / 18.7 | none | 8.5 / 7.5 / 19.0 | none | -20% to +20% |
| Dial bonus | 8.5 / 8.0 / 19.0 | A1 | 7.6 / 8.0 / 19.0 | A1 (2), T4 (2) | -15% to +10% |
| Exposure of every place | 7.6 / 7.2 / 18.7 | T4 (2), R1, P2 | 8.5 / 8.2 / 19.7 | T4, R1 | -5% to +15% |
| Exponent of the Beam | not in 40 days / not in 40 days / not in 40 days | T4 (12), T1, R1, P2 (2), S1 (2), T2, T3, P4, S2 | 3.5 / 3.2 / 11.3 | T4 (12), T1, T2, P2, T3 | under ±5% |
| Strength of output rules | 8.5 / 7.5 / 19.7 | none | 7.6 / 8.0 / 19.0 | none | -20% to +20% |
| Strength of discounts | 8.5 / 8.5 / 19.0 | R1, P2 | 7.6 / 7.2 / 18.7 | none | -5% to +20% |
| Bonus of every place revealed | 8.5 / 8.2 / 20.3 | none | 7.5 / 7.2 / 18.3 | none | -20% to +20% |
| Afterglow, base | 8.5 / 9.2 / 21.3 | none | 7.6 / 7.2 / 17.7 | none | -20% to +20% |
| Afterglow, exponent | 18.0 / 16.0 / 33.7 | T1, T4 (9), R1, S1 (2), T2, P2, T3, P4, S2 | 5.5 / 5.2 / 14.3 | T1, T4 (2), R1 (2), T2 | 0% to +5% |
| Interval between Blackouts | 8.5 / 7.5 / 19.3 | none | 8.5 / 7.5 / 19.3 | none | -20% to +20% |
| Least gain of a Blackout | 8.5 / 7.5 / 19.3 | none | 8.5 / 7.5 / 18.7 | P2 | -20% to +15% |
| Reserve kept by residents | 8.5 / 7.5 / 19.0 | none | 8.5 / 7.5 / 19.0 | none | -20% to +20% |
| Headway, base | 8.5 / 8.2 / 20.7 | none | 7.6 / 7.5 / 19.0 | none | -20% to +20% |
| Headway, exponent | 32.0 / 29.2 / not in 40 days | T1, T4 (3), R1 (4), P2 (2), S1 (2), T2, T3, P4, S2 | 6.0 / 5.5 / 15.0 | T1, T4, T2 | 0% to +5% |

144 variants: 18 parameters, each at ±5%, ±10%, ±15% and ±20%. 85 pass every check, and 7 parameters pass at every step up to ±20%. These counts leave out one half of T2, the 10% lead of the Optimizer over Active, because it moves in steps of one session. **With the lead included, 44 variants pass.** In 143 variants that both finish, it is at least 10% in 53, between 0 and 10% in 80, and negative in 10.
<!-- END sensitivity -->

![Day of Dawn with each parameter 20% lower and higher](../../sim/before-dawn/out/sensitivity.svg)

**How to read it**

- **X1 is met through the documented ranges**, not because everything holds at ±20%.
- **Exponents and price growth are the constants to leave alone.** The three exponents and the two values of `r` have safe ranges of 5% or less. To make the game longer or shorter, change the exposures or the bases, never these.
- **Prices, output and exposures** fail mostly on the windows of the first hour, which are a few minutes wide. The rest of the game holds much better.
- **The lead of the Optimizer is fragile.** Sessions are hours apart, so finishing a few minutes earlier or later moves Dawn by a whole session. The 10% of T2 holds with the current constants, but not in most variants. The last exposures were also chosen among 120 combinations because they gave this lead, so the 11.7% is not independent evidence.

### 11.5 Other habits

The Active player again, with one habit changed at a time. The limits of section 4 were written for three sessions a day, so these rows are reported and not judged. T4 is only the calendar of the unlocks.

<!-- BEGIN habits -->
| Habits | Time online | Dawn, day | Purchases per minute, act 2 | Purchases per minute, act 3 | Checks outside the limits of the Active profile |
|---|---|---|---|---|---|
| Active, as in section 2 | 26 h 00 min | 8.5 | 5.4 | 6.7 | none |
| The same, buying Max instead of x10 from act 2 | 23 h 55 min | 7.6 | 4.5 | 4.8 | none |
| Relaxed: looks at the shop every 2 min in act 2 and every 5 min in act 3, buys Max | 24 h 00 min | 8.0 | 1.9 | 1.6 | none |
| Six sessions of 30 min | 24 h 00 min | 8.0 | 5.0 | 6.3 | R1 (0.416) |
| Two sessions of 90 min | 30 h 45 min | 10.0 | 3.8 | 5.3 | T4 |
| One session of 3 h | 42 h 43 min | 14.5 | 2.4 | 3.2 | T1, T4 (4), S1 (180 min) |
| One session of 1 h | 17 h 34 min | 17.5 | 5.6 | 7.4 | T1, T4 (4) |
| Two days off every week | 23 h 58 min | 9.6 | 5.4 | 7.2 | T4 |
<!-- END habits -->

- **Frequent buying is optional.** Opening the shop every 2 minutes in act 2 and every 5 in act 3 costs nothing: Dawn comes on day 8.0, with about a third of the purchases per minute in act 2 and a quarter in act 3.
- **Buying Max is stronger than buying ten.** It takes away almost a day and brings Active level with the Optimizer. The 10% lead of T2 therefore exists only against a player who buys ten at a time.
- **Several short sessions suit the game, one long session does not.** A Blackout needs a run of 4 hours, so in a single session of 3 hours nothing new may happen until the next day. The longest time without a fragment then reaches 3 hours.
- **One hour a day** is enough to finish in two and a half weeks.

## 12. All constants

This is the only table of constants. It is written from `config.mjs`, which the game imports as it is. The tables in sections 9 and 10 show the same values next to the rules that use them. In a rule, `output`, `cost`, `beam`, `tuneCost` (prices while in tune) and `awayGlow` (weight of Light earned while away, for Afterglow) are multipliers, while `dial` and `away` are added.

<!-- BEGIN constants -->
| Constant | Value | Meaning |
|---|---|---|
| `tick` | 0.1 s | Fixed step while the game is open |
| `meterShare` (m) | 0.1 | Share of all Light taken by the Meter |
| `growth` (r) | 1.2 | Price growth for each unit owned, sources 1 to 6 |
| `sources[7..10].growth` | 1.17 | The same, sources 7 to 10 |
| `openAt` | 2.2 | A source goes on sale at this multiple of its price, in Light earned |
| `milestones` | x2 at 25, 50, 100, 150, 200, 250, 300, 350, 400 | Automatic multiplier of a source |
| `sourceUpgrades.needs` | 10, 25, 50, 100, 150, 200 | Units of a source that make its upgrades appear |
| `sourceUpgrades.priceUnits` | 2.5 | Price of an upgrade, in units of that source at that point |
| `sourceUpgrades.mult` | x2 | Effect of a source upgrade |
| `favour.perUnit` (f) | 0.025 | Bonus for each unit of the linked source |
| `favour.gap` | 2 | A favour strengthens source i with the units of source i - gap |
| `favour.priceUnits` (favourUnits) | 12 | Price of a favour, in units of the source it strengthens |
| `favour.residentAt` | 5 | Units of both sources needed |
| `crank.perTurn` | 1 | Light for each turn, before the Meter |
| `crank.holdRate`, `maxRate` | 4, 8 | Turns per second when held, and at most |
| `dial.bonus` | 1.2 | Extra output in tune: x(1 + bonus) |
| `dial.hold` | 20, 40, 60 s | Time in tune after a tap, in acts 1, 2, 3 |
| `dial.cap` | 0.8 | Most that places can add to the Dial bonus, so that A1 holds |
| `bulk.totalSources` | 64 | Units owned, all sources together, that unlock the bulk button and Max for good |
| `bulk.size` | 10 | Units bought by the bulk button |
| `sourcesOpen` | 6 | Sources that exist in act 1. The Tram Line opens with the first Blackout |
| `offline.efficiency` | 1 | Output while away / unattended output |
| `offline.awayCap` | 0.3 | Most output that all Night Shift bonuses can add |
| `offline.capSeconds` | 24 h | Longest absence that counts |
| `beam.exponent` | 0.5 | Exposure per second = scale x output^exponent |
| `beam.scale` | 1 | As above |
| `beam.choices` | 3 | Most outlines shown at once |
| `unlocks.meter`, `dial`, `beam` | 2,200; 3,200; 17,000 | Light earned that shows each one, first run only |
| `resident.at` | 5, 27, 60, 100, 150, 200, 250 | Units of a source that bring the next part of its resident's story |
| `blackout.glow.base` | 70 | Afterglow of a run that counts exactly the reference |
| `blackout.glow.reference` | 3.00e8; 2.00e17; 3.00e31; 5.00e30 | Light that gives the base, before the first Change of Course and after the 1st, 2nd and 3rd |
| `blackout.glow.exponent` | 0.39 | Sublinear exponent of Afterglow |
| `blackout.perGlow` | 0.1 | Output bonus for each Afterglow earned in the course |
| `blackout.interval` | 4 h | Shortest run before another Blackout. The very first one does not wait |
| `blackout.minGain` | 1.5 | Smallest growth of the permanent bonus that allows another Blackout |
| `blackout.keptLights` | 3 | Kept Lights after the first Blackout |
| `course.slots` | 1, 1, 0 | Kept Lights added by the 1st, 2nd and 3rd Change of Course |
| `course.needsPlaces` | Engine Room; 25; 31 | Place or places revealed that unlock the 1st, 2nd and 3rd Change of Course |
| `course.opens` | 9, 10, 10 | Sources available after each one |
| `course.headway.base` | 4,900 | Headway of a course that feeds exactly the reference |
| `course.headway.each` | 1, 6, 200 | What the base is multiplied by, for the 1st, 2nd and 3rd Change of Course |
| `course.headway.reference` | 1.10e10 | Light fed to the engines that gives the base |
| `course.headway.exponent` | 0.4 | Sublinear exponent of Headway |
| `course.perHeadway` | 1 | Output bonus for each Headway |
| `course.lever` | 10%, 30%, 50% | Shares of Light the engines can take |
| `auto.factor` | 20 | Residents buy a unit when the Light held is this many times its price |
| `auto.exceptLast` | 3 | Dearest sources that residents never buy in act 3 |
| `placeBonus` | 1.08 | Output multiplier of every place revealed after the first 6, for good |
| `placeBonusAfter` | 6 | Places revealed before the bonus above begins |
| `logLines` | 24 | Lines of the Logbook, one for each Blackout after the first |
| `letters.quiet` | 30 min | Time online without a fragment before a waiting letter arrives |
| `letters.away` | 1 h | Absence after which a waiting letter arrives at once |
| `sources[1]` | price 60; output 1.1 | Candle |
| `sources[2]` | price 140; output 2 | Oil Lamp |
| `sources[3]` | price 1,600; output 4.5 | Gas Lantern |
| `sources[4]` | price 39,000; output 23 | Arc Lamp |
| `sources[5]` | price 310,000; output 120 | Neon Sign |
| `sources[6]` | price 4.00e6; output 620 | Floodlight |
| `sources[7]` | price 5.80e7; output 4,900 | Tram Line |
| `sources[8]` | price 8.40e8; output 39,000 | Power House |
| `sources[9]` | price 1.20e10; output 310,000 | Signal Tower |
| `sources[10]` | price 1.80e11; output 2.50e6 | Mirror Array |
| `crank.upgrades[1]` | price 86; crank x2; needs 5 Candles | Oiled Bearings |
| `crank.upgrades[2]` | price 2,000; crank x2; needs 10 Oil Lamps | Longer Handle |
| `beam.lensUpgrades[1]` | price 51,000; Beam x1.5; needs 2 places | Polished Lens |
| `beam.lensUpgrades[2]` | price 1.00e9; Beam x1.5; needs 10 places | Second Lens |
| `beam.lensUpgrades[3]` | price 1.00e13; Beam x1.5; needs 22 places | Great Lens |
| `places[1]` | exposure 2,000; output 1.25; needs 0 places | Clock Tower, act 1, Works |
| `places[2]` | exposure 26,000; cost 0.9; needs 0 places | Bakery, act 1, Thrift |
| `places[3]` | exposure 700,000; beam 1.25; needs 1 places | Glassworks, act 1, Lens |
| `places[4]` | exposure 300,000; dial 0.2; needs 2 places | Radio Shop, act 1, Hands |
| `places[5]` | exposure 110,000; away 0.2; needs 2 places | Wind Stairs, act 1, Night Shift |
| `places[6]` | exposure 1.60e6; needs 4 places | Logbook, act 1, Key place |
| `places[7]` | exposure 1.70e10; output 1.3; needs 6 places | Tram Depot, act 2, Works |
| `places[8]` | exposure 2.70e10; cost 0.1; needs 6 places | Night Market, act 2, Thrift |
| `places[9]` | exposure 4.20e10; beam 1.7; needs 6 places | Telegraph Office, act 2, Lens |
| `places[10]` | exposure 6.70e10; awayGlow 3; needs 7 places | Hospital Ward, act 2, Night Shift |
| `places[11]` | exposure 1.00e11; tuneCost 0.1; needs 8 places | Roof Garden, act 2, Hands |
| `places[12]` | exposure 1.60e11; output 1.3; needs 9 places; opens source 8 | Turbine Hall, act 2, Works |
| `places[13]` | exposure 2.50e11; cost 0.1; needs 10 places | Pawnshop, act 2, Thrift |
| `places[14]` | exposure 3.80e11; beam 1.7; needs 11 places | Planetarium, act 2, Lens |
| `places[15]` | exposure 6.00e11; awayGlow 3; needs 12 places | Water Tower, act 2, Night Shift |
| `places[16]` | exposure 9.10e11; tuneCost 0.1; needs 13 places | Weather Station, act 2, Hands |
| `places[17]` | exposure 1.50e12; output 1.3; needs 14 places | Printworks, act 2, Works |
| `places[18]` | exposure 2.30e12; cost 0.1; needs 15 places | School Room, act 2, Thrift |
| `places[19]` | exposure 3.50e12; beam 1.7; needs 16 places | Bell Tower, act 2, Lens |
| `places[20]` | exposure 5.40e12; needs 17 places | Engine Room, act 2, Key place |
| `places[21]` | exposure 1.00e18; awayGlow 5; needs 20 places | Sleeper Car, act 3, Night Shift |
| `places[22]` | exposure 1.70e18; tuneCost 0.04; needs 20 places | Radio Mast, act 3, Hands |
| `places[23]` | exposure 2.80e18; output 1.4; needs 20 places | Ash Garden, act 3, Works |
| `places[24]` | exposure 5.00e18; cost 0.05; needs 21 places | Old Shelter, act 3, Thrift |
| `places[25]` | exposure 8.20e18; beam 2.1; needs 22 places | Pilot House, act 3, Lens |
| `places[26]` | exposure 2.20e19; awayGlow 5; needs 23 places | Shutter Works, act 3, Night Shift |
| `places[27]` | exposure 4.50e19; tuneCost 0.04; needs 24 places | Lamp Factory, act 3, Hands |
| `places[28]` | exposure 9.20e19; output 1.4; needs 25 places | Foundry, act 3, Works |
| `places[29]` | exposure 1.80e20; cost 0.05; needs 26 places | Cold Store, act 3, Thrift |
| `places[30]` | exposure 3.60e20; beam 2.1; needs 27 places | Lighthouse, act 3, Lens |
| `places[31]` | exposure 7.50e20; awayGlow 5; needs 28 places | Archive, act 3, Night Shift |
| `places[32]` | exposure 1.60e21; tuneCost 0.04; needs 29 places | Cinema, act 3, Hands |
| `places[33]` | exposure 3.10e21; output 1.4; needs 30 places | Burnt Chapel, act 3, Works |
| `places[34]` | exposure 6.20e21; cost 0.05; needs 31 places | Customs House, act 3, Thrift |
| `places[35]` | exposure 1.20e22; beam 2.1; needs 32 places | Calendar Room, act 3, Lens |
| `places[36]` | exposure 2.50e22; needs 33 places; 3 Changes of Course | Observatory, act 3, Key place |
| `places[37]` | exposure 3.60e22; needs 36 places | The Horizon, act 3, Key place |
| `blackout.promises[1]` | autoSources 4; untilAct 2 | Neighbours |
| `blackout.promises[2]` | slots 1 | Open Door |
| `blackout.promises[3]` | start 25, 25, 25, 10, 10 | Spare Keys |
| `course.headings[1]` | awayGlow 3 | Polar Road |
| `course.headings[2]` | cost 0.05 | Coast Road |
| `course.headings[3]` | output 1.4 | Storm Road |
<!-- END constants -->

## 13. States and actions to implement

The module `economy.mjs` already holds every rule below. The page only draws the state, calls the actions and keeps the time.

### 13.1 State

| Field | Meaning | Start | Goes back to the start at |
|---|---|---|---|
| `light`, `earned` | Light held, Light earned in this run | 0 | Blackout, Change of Course |
| `credit` | Light that counts for Afterglow (10.2) | 0 | Blackout, Change of Course |
| `owned` | Units of each source | 0 | Blackout, Change of Course. Then Spare Keys gives its units |
| `upgrades` | Upgrades bought with Light | None | Blackout, Change of Course |
| `runTime` | Seconds since the run began, absences included | 0 | Blackout, Change of Course |
| `needle` | Seconds since the last tap on the Dial. In tune while it is below `dial.hold` | Out of tune | Every run starts in tune. After an absence the city is out of tune until a tap |
| `glow`, `promises`, `vows` | Afterglow, promises made, promises still to make | 0, none, 0 | Change of Course |
| `fed` | Light taken by the engines in this course | 0 | Change of Course |
| `kept` | Kept Lights. Before the first Blackout every revealed place is active | None | Chosen again at every reset |
| `heading` | Heading of this course | None | Chosen again at every Change of Course |
| `act` | 1, then 2 at the first Blackout, 3 at the first Change of Course | 1 | Never |
| `blackouts`, `courses`, `headway` | Counters and Headway | 0 | Never |
| `share` | Share taken by the engines | 10% | Never. It stays where the player left it |
| `sourcesOpen` | Sources that exist so far | 6 | Never |
| `revealed`, `exposure`, `target`, `queue`, `reserve` | The Beam: places done, exposure given to each place, current and next target, reserve | Empty | Never |
| `meterSeen`, `dialOn`, `beamOn`, `bulkOn` | Interface already unlocked | No | Never |
| `told`, `letters`, `quiet` | Fragments read, letters waiting (oldest first), time online since the last fragment | Empty | Never |
| `dawn` | Ending chosen: `stop` or `run` | None | Never |

### 13.2 Actions

| Action | Function | Allowed when |
|---|---|---|
| Turn the crank | `step(turns)` | Always, up to 8 turns/s |
| Tap the Dial | `tapDial` | The Dial is unlocked. A tap while in tune starts the time again |
| Buy 1, 10 or Max of a source | `buySource` | It is on sale and there is enough Light. 10 and Max after 64 units in all |
| Buy an upgrade | `buyUpgrade` | It has appeared and there is enough Light |
| Aim the Beam, set the next target | `aim`, `setQueue` | The place is among the outlines. The next target only after the first Blackout |
| Blackout | `blackout`, then `makePromise`, then `keep` | The Logbook is revealed. After the first one, also a run of 4 hours and a gain of at least x1.5 |
| Make a promise | `makePromise` | One for each Blackout in this course. It can wait |
| Choose the Kept Lights | `keep` | When a run begins. Later only empty slots can be filled. Key places cannot be kept |
| Change of Course | `changeCourse`, then `keep` | 10.3. A heading must be chosen |
| Move the Engine lever | `setLever` | After the first Change of Course, at any time |
| End the game | `endGame` | The Horizon is lit |

Blackout, Change of Course and the last choice ask for a confirmation that shows what is lost, what is kept and the new multiplier. Every other action is immediate.

### 13.3 Time, story and saving

1. **On loading, or when the page is shown again:** find the seconds since it was last saved or visible. Up to 60 s they are played in steps, so a quick reload loses nothing. Beyond that call `offline`. If the device clock has gone back, the absence counts as 0. A hidden page does not play.
2. **While open:** whole steps of `tick`, as in 9.6. Holding the crank gives 4 turns/s, and each press gives one turn at once, up to 8 turns/s in all. Call `tell` after every action and at least once a second. It returns the fragments that have just arrived, in order.
3. **After an absence of 60 s or more:** a card in the Log, not a window, lists the Light earned, the places revealed and the units bought by residents.
4. **Saving:** the state is a plain object. Write it as JSON to `localStorage` together with a format version and the time, every 30 s, after every reset and when the page is hidden. The settings have export and import as text, and a full reset with a confirmation.
5. **After the ending:** the city stays as it is and output goes on. The Log offers the other ending and the letters not yet read.

The 60 s, 30 s and 1 s in this section belong to the page. They do not touch the balance, so they are not in `config.mjs`.

## 14. Sources

Read in this session means that the page or file was opened while writing this document.

| Source | Status | Used for |
|---|---|---|
| Anthony Pecorella, [The Math of Idle Games, Part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) | Read | Geometric prices, bulk price and most affordable units, multipliers at thresholds, cost / income as the measure of a good purchase, r = 1.07 in AdVenture Capitalist |
| [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii) | Read | Keeping old generators relevant, r = 1.1 in Derivative Clicker |
| [Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Read | Prestige formulas (10.2, 10.3) |
| Kittens Game, [buildings.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js), [time.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/time.js) and [calendar.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/calendar.js) | Relevant parts read | Range of price growth, showing buildings before they are affordable, cap on time away |
| Antimatter Dimensions, [antimatter-dimension.js](https://raw.githubusercontent.com/IvarK/AntimatterDimensionsSourceCode/master/src/core/dimensions/antimatter-dimension.js) and [game.js](https://raw.githubusercontent.com/IvarK/AntimatterDimensionsSourceCode/master/src/game.js) | Relevant parts read | A x2 multiplier every 10 purchases, time away simulated in a limited number of steps |

Nothing in this document is quoted from memory.

## 15. Review against the criteria

<!-- BEGIN review -->
| Criterion | Result | Evidence |
|---|---|---|
| Time: Active in 7 to 14 days | Met | Day 8.5, 7.5, 19.0 for Active, Optimizer and Idle |
| No wall: 30 s in the first 10 min, 10 min after that | Met | Longest waits 25 s and 396 s |
| Idle: a meaningful decision at every check | Met | 100.0% of the checks |
| No empty clicks | Met | At most 5.8 purchases per minute in the first 10 min. In acts 2 and 3 the bots buy more often than planned: see 15.1 |
| Prestige: back to the peak in 1/3 of the time | Met | Slowest return 0.315 of the previous time |
| Attended output 1.5 to 3 times unattended | Met | 1.79 to 2.35 |
| The story keeps moving | Met | Longest time online without a fragment 30 min |
| Choices within 15% | Met, with one documented context | Largest gap 7.0%. Hands is only for attended play (10.7) |
| Concrete values | Met | Every constant is in section 12, written from the code |
| Robustness at ±20% | Met through safe ranges | Not every parameter holds at ±20%. Ranges in 11.4 |
<!-- END review -->

### 15.1 What the review found

- **Acts 2 and 3 ask for less attention than the bots give.** The medians of section 3.1 for these acts had never been checked. They are far below target, at 5 s and 2 s. The economy was left as it is, because the relaxed player of section 11.5 passes every check. The interface has to make this clear (H4 below).
- **Five beats of the story had no trigger.** Sections 1.3 and 10.6 now match the module, and a test counts 142 fragments.
- **Constants** were in several tables. They are now in one.
- **Old text** about Afterglow bought with upgrades, the number of Blackouts and the day of Dawn has been corrected.

## 16. Limits and playtest hypotheses

The simulation checks the mathematics. It cannot say whether the game is fun, whether the story makes people come back, or whether a choice feels like one.

### 16.1 What the simulation does not cover

- **Bots are not people.** They never forget the Dial, never get bored and always choose a sensible target. Active was tested with other hours (11.5), Optimizer and Idle were not.
- **The constants were searched for.** Many variants were tried against the thresholds, so passing them is weaker evidence than it looks. In particular, the lead of the Optimizer (11.7%, limit 10%) was one of the reasons for choosing the last exposures.
- **One parameter at a time.** The sensitivity analysis never changes two together.
- **The clock matters.** Progress moves in steps of one session. A peak missed by minutes comes back hours later: this is why the second Change of Course passes R1 at 0.315 against a limit of 0.333, and why six short sessions a day exceed it (0.416).
- **The texts are not written.** Section 10.6 says what each fragment must state. For the residents it gives the arc of the 7 parts and not each single part. The final text is about 5,100 words per language.

### 16.2 Where the constants leave the usual ranges

"Usual" refers only to the games and articles in section 14.

| Constant | Here | Usual | Risk |
|---|---|---|---|
| Price growth, sources 1 to 6 | 1.2 | 1.07 to 1.15 | Fewer units, so each purchase must feel larger. Safe range under ±5% |
| Price growth, sources 7 to 10 | 1.17 | 1.07 to 1.15 | As above |
| Exponent of Afterglow | 0.39 | 0.33 to 0.5, and 0.14 in Egg, Inc. | Inside the range, but critical: safe from 0% to +5% |
| Afterglow as a level with changing references | 4 references | One formula for the whole game | Players may not understand why the same Light is worth less after a Change of Course |
| Headway multipliers | x1, x6, x200 | One formula for the whole game | As above. The game must show the gain before the reset |
| Discounts | Divided by up to 25 for one place | Not found in the sources | Numbers that look absurd next to "output x1.4" |
| Interval between Blackouts | 4 h | Not found in the sources | A long session has little to do |
| Efficiency while away | 100%, for up to 24 h | Kittens Game caps recovery at about 2 h, then 9 h | Little reason to stay, apart from the Dial |

### 16.3 Hypotheses to test with real players

Order: first the hour that decides whether people stay, then the story, then the long game. Five to eight people are enough for H1 to H4, and about ten who play for two weeks for the others.

| # | Hypothesis | How to test it | It is wrong if | Then change |
|---|---|---|---|---|
| H1 | The first 10 minutes hold attention without instructions | Watch, without helping | Anyone waits more than 30 s without knowing what to do, or stops before the Beam | Order of the unlocks, texts of the first beats |
| H2 | Players ask what the Meter is before act 2 ends | Ask "What do you want to find out?" after the first Blackout | Fewer than half name a mystery of the story | The clues of section 1.2 |
| H3 | The first Blackout feels like a discovery and not a loss | Ask right after it | More than a quarter call it a punishment | The text of the Logbook, what the confirmation shows |
| H4 | In acts 2 and 3 people feel free to look away | Count purchases per minute, ask if the shop felt like work | More than 5 purchases per minute, or "work" in the answers | Show Max as the default button, lower `auto.factor`, let residents buy more sources |
| H5 | The Dial is pleasant and not a chore | Measure the time in tune, by act | Less than 50% of the time while online | `dial.hold`, the size of the target |
| H6 | Kept Lights are a real choice | Record the sets chosen | More than 70% keep the same family, or nobody can explain the choice | Texts of the rules, then their strength |
| H7 | The Engine lever and the order of the promises are worth having | Ask people to explain their setting | Most never touch the lever | Remove it, or link it to a consequence in the story. In the simulation both change little |
| H8 | The second Change of Course is not discouraging | Watch who stops within a day of it | People stop here more than at the other two resets | Raise the second value of `course.headway.each` |
| H9 | People who play in one long session still enjoy it | Include at least two of them | They run out of things to do in an hour | Shorten `blackout.interval`, which passes every check down to -20%. Below that it needs a new simulation |
| H10 | The ending is worth the road | Ask which ending they chose and why | One ending takes more than 80% of the choices | The three last places and the text of the choice |

### 16.4 Two choices that can be revisited

Neither blocks the implementation.

- **The lead of the Optimizer (T2) stays at 10%.** It passes, but it does not hold in most variants, nor against an Active player who buys Max. If playtests show that nobody minds, it can be lowered.
- **The medians of acts 2 and 3 (3.1) stay as they are,** as a description of the pace the game should allow. The relaxed player comes closest to it, while the bots buy more often because nothing stops them.
