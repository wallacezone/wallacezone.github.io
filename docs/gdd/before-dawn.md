# Before Dawn: Game Design Document

Working title. Status: **Phase 3 of 6, economy (awaiting approval)**.

| Phase | Content | Status |
|---|---|---|
| 1 | Concept | Approved |
| 2 | Pacing curve, thresholds, core loop | Approved |
| 3 | Economy: formulas, constants, tick, offline | Awaiting approval |
| 4 | Progression, prestige, gimmick numbers, ending | Not started |
| 5 | Full simulation, strategies, sensitivity | Not started |
| 6 | Final review, limits and playtest hypotheses | Not started |

Sections 2 to 4 hold the approved **design targets**. Section 9 holds the formulas and constants that produce them. Its tables are written by `node sim/before-dawn/run.mjs` from `sim/before-dawn/config.mjs`, so the document and the code cannot disagree. Thresholds change only with the owner's consent.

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
- **Optimizer.** Once buying in bulk is unlocked, it also compares buying 10 units at once. Always goes for the lowest payback (cost / increase in current output) among everything visible, and waits for it if it is not affordable yet. Items that do not raise output are bought when they cost at most 5% of the Light earned in the run.
- **Idle.** Plays its first 10 minutes exactly like Active, because at that point both are new players. In checks it makes the same choice as Active but never saves, and buys the largest quantity it can once buying in bulk is unlocked. It stops when the check ends or when nothing is affordable.

### 2.2 Prestige rules

`M` is the permanent multiplier after the reset divided by the one before it. The same rules apply to both layers, each with its own `M`. The first reset of a layer happens as soon as it is unlocked, if the time left in the session allows it.

- **Active.** Resets when `M ≥ 1.5`, there has been no purchase for 60 s, and at least 15 min of the session are left.
- **Optimizer.** Resets when `log(M) / elapsed run time` starts to fall, with at least 15 min of the session left.
- **Idle.** Resets at the start of a check when `M ≥ 1.5`, and spends the rest of the check rebuilding.

### 2.3 Beam and Kept Lights rules

Every bot aims at a key place as soon as it can, because that is where the story leads. Otherwise:

- **Active.** Aims at the cheapest place. Keeps the most recently revealed places that raise output.
- **Optimizer.** Aims at the place with the best payback (exposure needed / increase in output). Keeps the set with the highest projected output.
- **Idle.** Like Active for its first 8 minutes, then aims at the most expensive place that will be done by the next check, or the cheapest if none will. Keeps places that help offline or the Beam first.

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

- The Beam lights **one** place at a time. The player chooses among 2 or 3 outlines. Each one shows the exposure it needs, the time left at the current rate, and the kind of rule it hides.
- Exposure grows with output but less than proportionally, so a reset slows the Beam without stopping it.
- Changing target keeps the exposure already given to the old one.
- The Beam works offline exactly as it does online out of tune.
- When a place is done and no other is chosen, the extra exposure goes into a reserve for the next choice, up to the cost of the dearest ordinary place on offer. Key places do not raise this cap, or one long night would end an act on its own. After the first Blackout the player can also set the next target in advance.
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

**How the shift works.** Three things change together: the crank fades within the first hour, the Dial needs a tap less and less often, and residents take over the cheapest purchases. Offline production is meant to equal unattended online production. Being present already pays through the Dial, so a second penalty for being away is not needed. The method and the 24-hour cap are in section 9.6.

## 8. Platform

- **Desktop:** the map in the centre, sources on the right, the Log on the left.
- **Mobile:** the map on top, with sources, upgrades and Log in tabs below. Every action works with one thumb, and holding replaces fast tapping.
- Dark interface until the ending. Text contrast is at least 4.5:1 and movement stops with `prefers-reduced-motion`.
- The economy has no random elements.

## 9. Economy

All formulas are in `sim/before-dawn/economy.mjs`, a pure module: no clock, no random numbers, no files and no page access. The game can import it unchanged, together with `config.mjs`.

### 9.1 Symbols

| Symbol | Meaning |
|---|---|
| `b_i`, `p_i` | Price of the first unit and output of each unit of source `i` |
| `n_i` | Units of source `i` owned |
| `r` | Price growth, the same for every source |
| `W`, `T`, `D`, `N`, `V` | Sum of the active place rules for output, price, Dial, output while away, Beam. All are 0 at the start. A discount is negative |
| `m` | Share taken by the Meter |

### 9.2 Prices

```text
price of the next unit     b_i * (1 + T) * r^n_i
price of k units           b_i * (1 + T) * r^n_i * (r^k - 1) / (r - 1)
most units for Light L     floor( log_r( L * (r - 1) / (b_i * (1 + T) * r^n_i) + 1 ) )
source i goes on sale      when n_(i-1) > 0 and Light earned in this run >= openAt * b_i
```

After the logarithm the code moves the result up or down by one unit if rounding made it wrong.

**Why r = 1.2.** Every purchase is a press, and presses must not become mechanical. For the same thousandfold rise in price, `r = 1.15` asks for about 49 units and `r = 1.2` for about 38, which is 23% fewer. This is above the most common value in the genre: 1.07 for the first business of AdVenture Capitalist, 1.1 in Derivative Clicker, and 1.15 for 29 of the 44 ratios declared in the building file of Kittens Game, where the rest go from 1.10 to 2.5.

**Why sources open late.** If a source is on sale long before it is affordable, a careful player waits for it and buys nothing else. Kittens Game shows a building at 30% of its price for a similar reason.

### 9.3 Output

```text
source i            O_i = n_i * p_i * 2^M(n_i) * 2^U_i * (1 + f * n_(i-2))
unattended output   O   = (1 - m) * (1 + W) * sum(O_i)
in tune             O * (1 + dialBonus + D)
while away          O * (1 + min(N, awayCap))
one crank turn      (1 - m) * crankBase * 2^C
```

- `M(n)` is the number of milestones reached and `U_i` the number of upgrades bought for that source. `C` is the number of crank upgrades.
- The last factor of `O_i` applies only after the favour between sources `i-2` and `i` is bought. It keeps old sources useful, because a cheap one strengthens a dear one.
- The crank has no share of output, so it fades by itself as the city grows.
- The Meter takes its share from the first second. Minute 3 only makes it visible.
- Prices grow exponentially while output grows in a straight line between doublings. Each run therefore slows down on its own, which gives the Blackout its reason.

### 9.4 Sources and upgrades

Sources 7 to 10 and Lens II and III belong to later acts. They follow the same rules as the others, and the full simulation of phase 5 checks them.

<!-- BEGIN sources -->
| # | Source | Price of the first | Output each, Light/s | On sale when the run has earned |
|---|---|---|---|---|
| 1 | Candle | 60 | 1.1 | Start |
| 2 | Oil Lamp | 140 | 2 | 308 |
| 3 | Gas Lantern | 1,600 | 4.5 | 3,520 |
| 4 | Arc Lamp | 39,000 | 23 | 85,800 |
| 5 | Neon Sign | 270,000 | 120 | 594,000 |
| 6 | Floodlight | 4.00e6 | 620 | 8.80e6 |
| 7 | Tram Line | 5.80e7 | 4,900 | 1.28e8 |
| 8 | Power House | 8.40e8 | 39,000 | 1.85e9 |
| 9 | Signal Tower | 1.20e10 | 310,000 | 2.64e10 |
| 10 | Mirror Array | 1.80e11 | 2.50e6 | 3.96e11 |
<!-- END sources -->

Prices of the source upgrades, by units owned. Each one doubles its source.

<!-- BEGIN sourceUpgrades -->
| Source | At 10 | At 25 | At 50 | At 100 | At 150 | At 200 |
|---|---|---|---|---|---|---|
| Candle | 929 | 14,309 | 1.37e6 | 1.24e10 | 1.13e14 | 1.03e18 |
| Oil Lamp | 2,167 | 33,389 | 3.19e6 | 2.90e10 | 2.64e14 | 2.40e18 |
| Gas Lantern | 24,767 | 381,585 | 3.64e7 | 3.31e11 | 3.01e15 | 2.74e19 |
| Arc Lamp | 603,694 | 9.30e6 | 8.87e8 | 8.07e12 | 7.35e16 | 6.69e20 |
| Neon Sign | 4.18e6 | 6.44e7 | 6.14e9 | 5.59e13 | 5.09e17 | 4.63e21 |
| Floodlight | 6.19e7 | 9.54e8 | 9.10e10 | 8.28e14 | 7.54e18 | 6.86e22 |
| Tram Line | 8.98e8 | 1.38e10 | 1.32e12 | 1.20e16 | 1.09e20 | 9.95e23 |
| Power House | 1.30e10 | 2.00e11 | 1.91e13 | 1.74e17 | 1.58e21 | 1.44e25 |
| Signal Tower | 1.86e11 | 2.86e12 | 2.73e14 | 2.48e18 | 2.26e22 | 2.06e26 |
| Mirror Array | 2.79e12 | 4.29e13 | 4.10e15 | 3.73e19 | 3.39e23 | 3.09e27 |
<!-- END sourceUpgrades -->

```text
source upgrade   priceUnits * b_i * r^need
favour           favourUnits * b_i * r^5
```

An upgrade price depends only on the source, so place discounts do not change it.

<!-- BEGIN otherUpgrades -->
| Upgrade | Price | Effect | Appears when |
|---|---|---|---|
| Favour: Candle to Gas Lantern | 47,776 | Gas Lantern +2.5% for each Candle | 5 of both |
| Favour: Oil Lamp to Arc Lamp | 1.16e6 | Arc Lamp +2.5% for each Oil Lamp | 5 of both |
| Favour: Gas Lantern to Neon Sign | 8.06e6 | Neon Sign +2.5% for each Gas Lantern | 5 of both |
| Favour: Arc Lamp to Floodlight | 1.19e8 | Floodlight +2.5% for each Arc Lamp | 5 of both |
| Favour: Neon Sign to Tram Line | 1.73e9 | Tram Line +2.5% for each Neon Sign | 5 of both |
| Favour: Floodlight to Power House | 2.51e10 | Power House +2.5% for each Floodlight | 5 of both |
| Favour: Tram Line to Signal Tower | 3.58e11 | Signal Tower +2.5% for each Tram Line | 5 of both |
| Favour: Power House to Mirror Array | 5.37e12 | Mirror Array +2.5% for each Power House | 5 of both |
| Oiled Bearings | 86 | Crank x2 | 5 Candles |
| Longer Handle | 2,000 | Crank x2 | 10 Oil Lamps |
| Polished Lens | 51,000 | Beam x1.5 | 2 places revealed |
| Second Lens | 1.00e9 | Beam x1.5 | 10 places revealed |
| Great Lens | 1.00e13 | Beam x1.5 | 22 places revealed |
<!-- END otherUpgrades -->

### 9.5 The Beam in act 1

```text
exposure per second = scale * (current output, Dial included, crank excluded)^0.5 * (1 + V) * lens
```

With an exponent of 0.5, doubling the output makes the Beam 41% faster. A reset that cuts output to 1% slows it to 10%, so the story keeps moving. While the player is away the Beam uses unattended output, without the Night Shift bonus.

<!-- BEGIN places -->
| Place | Family | Exposure | Rule | Can be aimed at |
|---|---|---|---|---|
| Clock Tower | works | 2,000 | All sources +25% | When the Beam turns on |
| Bakery | thrift | 26,000 | Sources cost -10% | When the Beam turns on |
| Glassworks | lens | 700,000 | Beam +25% | After 1 place |
| Radio Shop | hands | 300,000 | Dial bonus +0.2 | After 2 places |
| Wind Stairs | nightShift | 110,000 | Output while away +20% | After 2 places |
| Logbook | key | 1.60e6 | Ends act 1, unlocks the Blackout | After 4 places |
<!-- END places -->

Night Shift bonuses never add up to more than +30% (`awayCap`). Above that, attended output could fall below 1.5 times output while away and break A1.

### 9.6 Time

**While the game is open** the module moves in fixed steps of 0.1 s. In each step it adds Light from sources and crank, moves the needle, adds exposure and checks unlocks, in this order. The game collects real time and runs as many whole steps as fit, so results do not depend on the frame rate. If a gap is longer than 60 s, for example because the device was asleep, the game uses the offline calculation.

**While the player is away** output is constant between events, so there is no loop over steps:

```text
repeat until the absence is over:
  t = min(time left, time until the target place is revealed)
  Light    += O * (1 + min(N, awayCap)) * efficiency * t
  exposure += beam rate * t
  if the place is revealed, apply its rule and compute O again
```

In act 1 a reveal is the only event. In later acts an automatic purchase is one too, at time `(price - Light) / output`.

- **Efficiency: 100%.** Unattended output is already half of attended output. A further cut would punish players for closing the page.
- **Cap: 24 hours.** It covers the longest gap of the three profiles (10 h 30 min) and a player who opens the game once a day. It also stops a week away from skipping an act. Kittens Game caps recovery at 10 game years, about 2 h 13 min, and 40 years later in the game, about 8 h 53 min.
- Antimatter Dimensions simulates time away with a limited number of steps. Here the exact calculation is possible because output does not change between events.

### 9.7 All constants

<!-- BEGIN constants -->
| Constant | Value | Meaning |
|---|---|---|
| `tick` | 0.1 s | Fixed step while the game is open |
| `meterShare` (m) | 0.1 | Share of all Light taken by the Meter |
| `growth` (r) | 1.2 | Price growth for each unit owned |
| `openAt` | 2.2 | A source goes on sale at this multiple of its price, in Light earned |
| `milestones` | x2 at 25, 50, 100, 150, 200, 250, 300, 350, 400 | Automatic multiplier of a source |
| `sourceUpgrades.priceUnits` | 2.5 | Price of an upgrade, in units of that source at that point |
| `sourceUpgrades.mult` | x2 | Effect of a source upgrade |
| `favour.perUnit` (f) | 0.025 | Bonus for each unit of the linked source |
| `favour.priceUnits` (favourUnits) | 12 | Price of a favour, in units of the source it strengthens |
| `favour.residentAt` | 5 | Units of both sources needed |
| `crank.perTurn` | 1 | Light for each turn, before the Meter |
| `crank.holdRate`, `maxRate` | 4, 8 | Turns per second when held, and at most |
| `dial.bonus` | 1.2 | Extra output in tune: x(1 + bonus) |
| `dial.hold` | 20, 40, 60 s | Time in tune after a tap, in acts 1, 2, 3 |
| `bulk.totalSources` | 64 | Sources owned that unlock x10 and Max |
| `offline.efficiency` | 1 | Output while away / unattended output |
| `offline.awayCap` | 0.3 | Most output that all Night Shift bonuses can add |
| `offline.capSeconds` | 24 h | Longest absence that counts |
| `beam.exponent` | 0.5 | Exposure per second = scale x output^exponent |
| `beam.scale` | 1 | As above |
| `beam.choices` | 3 | Most outlines shown at once |
| `unlocks.meter`, `dial`, `beam` | 2,200; 3,200; 17,000 | Light earned that shows each one, first run only |
| `resident.at` | 5, 27, 60, 100, 150, 200, 250 | Units of a source that bring the next part of its resident's story |
<!-- END constants -->

### 9.8 Check of the first run

The three bots play from the start until the first Blackout. Command: `node sim/before-dawn/run.mjs`. Tests: `node --test sim/before-dawn/economy.test.mjs`.

<!-- BEGIN firstRun -->
|  | Active | Optimizer | Idle |
|---|---|---|---|
| Logbook revealed (elapsed) | 5 h 36 min | 5 h 26 min | 24 h 00 min |
| Time online until the first Blackout | 1 h 36 min | 1 h 26 min | 14.0 min |
| Purchases | 238 | 228 | 116 |
| Light earned in the run | 3.53e8 | 4.25e8 | 3.05e8 |
| Unattended output at the end, Light/s | 51,919 | 108,101 | 9,849 |
| Places revealed | 5 | 5 | 6 |
| Sources owned (1 to 6) | 64, 60, 47, 29, 19, 10 | 60, 50, 51, 25, 27, 5 | 39, 35, 22, 11, 9, 7 |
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
| T4 | active | neonSign | 29.7 min online | 25 to 50 | pass, near limit |
| T4 | active | places3 | 37.6 min online | 30 to 60 | pass |
| T4 | active | blackout | 96.1 min online | 75 to 150 | pass |
| P1 | active | longest wait, minutes 0-10 | 25 s | 0 to 30 | pass, near limit |
| P3 | active | purchases per minute, minutes 0-10 | 5.4 /min | 0 to 10 | pass |
| P2 | active | longest wait after minute 10 | 95 s | 0 to 600 | pass |
| target | active | median wait, minutes 0-10 | 10 s | 8 to 15 | on target |
| target | active | median wait, minutes 10-60 | 20 s | 20 to 45 | off target |
| target | active | median wait, minute 60 to Blackout | 30 s | 30 to 90 | on target |
| A1 | active | attended / unattended, lowest minute | 1.9 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, highest minute | 2.17 x | 1.5 to 3 | pass |
| A1 | active | attended / unattended, average | 2.03 x | 1.8 to 2.2 | pass |
| A1 | active | attended / away (Night Shift included) | 1.63 x | 1.5 to 3 | pass, near limit |
| S1 | active | longest time online without a fragment | 15.2 min | 0 to 45 | pass |
| 5.4 | active | crank at 4 turns/s / unattended output, minute 60 | 0.00144 x | 0 to 0.1 | pass |
| S3 | active | fragments read by minute 10 | 6 | at least 4 | pass |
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
| T4 | optimizer | neonSign | 20.1 min online | 20 to 45 | pass, near limit |
| T4 | optimizer | places3 | 54.1 min online | 25 to 60 | pass, near limit |
| T4 | optimizer | blackout | 85.8 min online | 65 to 150 | pass |
| P1 | optimizer | longest wait, minutes 0-10 | 18 s | 0 to 30 | pass |
| P3 | optimizer | purchases per minute, minutes 0-10 | 5.8 /min | 0 to 10 | pass |
| P2 | optimizer | longest wait after minute 10 | 394 s | 0 to 600 | pass |
| target | optimizer | median wait, minutes 0-10 | 10 s | 8 to 15 | on target |
| target | optimizer | median wait, minutes 10-60 | 16 s | 15 to 45 | on target |
| target | optimizer | median wait, minute 60 to Blackout | 8 s | 30 to 90 | off target |
| A1 | optimizer | attended / unattended, lowest minute | 2.14 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / unattended, highest minute | 2.35 x | 1.5 to 3 | pass |
| A1 | optimizer | attended / away (Night Shift included) | 1.78 x | 1.5 to 3 | pass, near limit |
| S1 | optimizer | longest time online without a fragment | 21 min | 0 to 45 | pass |
| 5.4 | optimizer | crank at 4 turns/s / unattended output, minute 60 | 0.00149 x | 0 to 0.1 | pass |
| S3 | optimizer | fragments read by minute 10 | 6 | at least 4 | pass |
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
| S3 | idle | fragments read by minute 10 | 6 | at least 4 | pass |
| B1 | active / optimizer | different purchases in the first 200 | 0.725 share | 0.2 to 1 | pass |
<!-- END thresholds -->

"Pass, near limit" means that the value is within 20% of a limit. T1, T2, T3, R1, R2, C1 and X1 need the whole game and are checked in phase 5.

**What to read in these results**

- **Idle values on the limit.** Idle only acts every 8 hours, so its times move in steps of 8 hours. A value equal to the limit means that the event happens in the right check. The 0.04 h added to its limits is the length of a check.
- **Optimizer medians below target.** This bot waits a few minutes for the best purchase and then makes several in a row, so the median is short while the longest wait stays within P2. The approved rule treats this as a warning.
- **Unlocks close to their window.** The Optimizer turns the crank 50% faster than Active, so its opening is always the earliest.

## 10. Sources

Read in this session means that the page or file was opened while writing this document.

| Source | Status | Used for |
|---|---|---|
| Anthony Pecorella, [The Math of Idle Games, Part I](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i) | Read | Geometric prices, bulk price and most affordable units, multipliers at thresholds, cost / income as the measure of a good purchase, r = 1.07 in AdVenture Capitalist |
| [Part II](https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii) | Read | Keeping old generators relevant, r = 1.1 in Derivative Clicker |
| [Part III](https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii) | Read | Prestige formulas, to be used in phase 4 |
| Kittens Game, [buildings.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js), [time.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/time.js) and [calendar.js](https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/calendar.js) | Relevant parts read | Range of price growth, showing buildings before they are affordable, cap on time away |
| Antimatter Dimensions, [antimatter-dimension.js](https://raw.githubusercontent.com/IvarK/AntimatterDimensionsSourceCode/master/src/core/dimensions/antimatter-dimension.js) and [game.js](https://raw.githubusercontent.com/IvarK/AntimatterDimensionsSourceCode/master/src/game.js) | Relevant parts read | A x2 multiplier every 10 purchases, time away simulated in a limited number of steps |

Nothing in this document is quoted from memory.
