# Strategies

| Choice | Strategy | Active, days | Optimizer, days | Idle, days | Texts heard |
| --- | --- | --- | --- | --- | --- |
|  | Own rules | 9.04 | 7.00 | 16.67 | 93, 66, 81 |
| Lines | Follow the stories | 9.04 (0%) | 8.00 (+14%) | 17.00 (+2%) | 93, 82, 82 |
| Lines | Compare the two values | 7.69 (-15%) | 7.00 (0%) | 15.00 (-10%) | 70, 66, 66 |
| Lines | Always hold | 8.46 (-6%) | 7.69 (+10%) | 16.34 (-2%) | 72, 69, 66 |
| Lines | Always close | 8.46 (-6%) | 8.02 (+14%) | 16.34 (-2%) | 76, 72, 72 |
| Plan | Always Full Staff | 9.04 (0%) | 7.00 (0%) | 16.67 (0%) | 93, 66, 81 |
| Plan | Always Long Watch | 9.69 (+7%) | 6.46 (-8%) | 17.67 (+6%) | 93, 63, 82 |
| Plan | Always Overtime | 9.01 (0%) | 6.69 (-4%) | 16.67 (0%) | 87, 66, 80 |
| Plan | Overtime first in each post, then Full Staff | 9.03 (0%) | 6.69 (-4%) | 16.67 (0%) | 91, 65, 81 |
| Plan | Long Watch first in each post, then Full Staff | 9.03 (0%) | 7.00 (0%) | 16.67 (0%) | 93, 65, 82 |
| Plan | Full Staff first in each post, then Overtime | 9.00 (0%) | 7.00 (0%) | 17.34 (+4%) | 87, 67, 82 |
| Post | Always Listening Room | 9.46 (+5%) | 7.00 (0%) | 16.67 (0%) | 94, 63, 81 |
| Post | Always Directory | 9.02 (0%) | 7.00 (0%) | 16.34 (-2%) | 91, 66, 80 |
| Post | Always Machine Hall | 8.70 (-4%) | 7.00 (0%) | 16.34 (-2%) | 89, 66, 80 |
| Sign at | G of at least 2 | 8.05 (-11%) | 6.46 (-8%) | 15.34 (-8%) | 86, 60, 78 |
| Sign at | G of at least 3 | 8.69 (-4%) | 6.69 (-4%) | 15.00 (-10%) | 87, 63, 76 |
| Sign at | G of at least 4 | 9.04 (0%) | 7.00 (0%) | 15.67 (-6%) | 93, 66, 78 |
| Sign at | G of at least 5 | 9.05 (0%) | 7.00 (0%) | 15.67 (-6%) | 91, 66, 78 |
| Sign at | G of at least 6 | 9.01 (0%) | 7.46 (+7%) | 15.67 (-6%) | 87, 69, 77 |
| Transfer at | 1.25 times the Seniority needed | 10.69 (+18%) | 8.00 (+14%) | 17.67 (+6%) | 100, 72, 84 |
| Transfer at | 1.5 times the Seniority needed | 11.00 (+22%) | 8.69 (+24%) | 19.00 (+14%) | 98, 75, 90 |
| Purchases | Best payback | 8.69 (-4%) | 7.00 (0%) | 16.00 (-4%) | 89, 66, 80 |
| Purchases | Dearest affordable | 9.04 (0%) | 7.46 (+7%) | 16.67 (0%) | 93, 68, 81 |
| Purchases | Cheapest first | 10.00 (+11%) | 8.00 (+14%) | 19.67 (+18%) | 93, 68, 89 |
| Lamps | Never answered | 10.46 (+16%) | 8.46 (+21%) | 17.00 (+2%) | 97, 74, 80 |

| Choice | Option | First, also tied | Only best | of which Active, Optimizer, Idle | Worst delay |
| --- | --- | --- | --- | --- | --- |
| Plan | Full Staff | 17 of 36 | 8 | 5, 0, 3 | +13% |
| Plan | Long Watch | 12 of 36 | 5 | 2, 3, 0 | +15% |
| Plan | Overtime | 21 of 36 | 10 | 3, 4, 3 | +9% |
| Post | Listening Room | 19 of 36 | 3 | 1, 0, 2 | +12% |
| Post | Directory | 24 of 36 | 5 | 1, 1, 3 | +10% |
| Post | Machine Hall | 26 of 36 | 3 | 1, 2, 0 | +4% |
| Lines | Follow the stories | 0 of 27 | 0 | 0, 0, 0 | +43% |
| Lines | Compare the two values | 26 of 27 | 26 | 9, 9, 8 | +2% |
| Lines | Always hold | 1 of 27 | 1 | 0, 0, 1 | +24% |
| Lines | Always close | 0 of 27 | 0 | 0, 0, 0 | +24% |

| Profile | Own rules | Best of 36 combinations | Worst | Best order of posts | Worst order |
| --- | --- | --- | --- | --- | --- |
| Active | 9.04 | Long Watch, Listening Room, compare the two values: 7.00 | Long Watch, Directory, follow the stories: 10.00 | Machine Hall, Machine Hall, Machine Hall: 8.70 | Listening Room, Machine Hall, Machine Hall: 9.46 |
| Optimizer | 7.00 | Long Watch, Listening Room, compare the two values: 6.46 | Long Watch, Machine Hall, follow the stories: 8.69 | Directory, Listening Room, Listening Room: 6.69 | Listening Room, Machine Hall, Directory: 7.03 |
| Idle | 16.67 | Full Staff, Directory, compare the two values: 14.67 | Long Watch, Machine Hall, follow the stories: 17.67 | Directory, Listening Room, Listening Room: 16.34 | Listening Room, Machine Hall, Machine Hall: 16.67 |

| ID | Profile | Check | Value | Limits | Result |
| --- | --- | --- | --- | --- | --- |
| L1 | optimizer | always holding, slower than mixed play by | 0.0982 share | 0.03 to 0.15 | pass |
| L1 | optimizer | always closing, slower than mixed play by | 0.145 share | 0.03 to 0.15 | pass, near limit |
| C1 | active | shift plans, six ways to use them, slowest / fastest - 1 | 0.0764 share | 0 to 0.15 | pass |
| C1 | active | posts, the same one three times, slowest / fastest - 1 | 0.0876 share | 0 to 0.15 | pass |
| C1 | active | posts, all 27 orders, slowest / fastest - 1 | 0.0876 share | 0 to 0.15 | pass |
| C1 | optimizer | shift plans, six ways to use them, slowest / fastest - 1 | 0.0838 share | 0 to 0.15 | pass |
| C1 | optimizer | posts, the same one three times, slowest / fastest - 1 | 0 share | 0 to 0.15 | pass |
| C1 | optimizer | posts, all 27 orders, slowest / fastest - 1 | 0.0503 share | 0 to 0.15 | pass |
| C1 | idle | shift plans, six ways to use them, slowest / fastest - 1 | 0.06 share | 0 to 0.15 | pass |
| C1 | idle | posts, the same one three times, slowest / fastest - 1 | 0.0204 share | 0 to 0.15 | pass |
| C1 | idle | posts, all 27 orders, slowest / fastest - 1 | 0.0204 share | 0 to 0.15 | pass |
| C1 | all | Full Staff: contexts where it is the only best choice | 8 | 1 to 27 | pass |
| C1 | all | Long Watch: contexts where it is the only best choice | 5 | 1 to 27 | pass |
| C1 | all | Overtime: contexts where it is the only best choice | 10 | 1 to 27 | pass |
| C1 | all | Listening Room: contexts where it is the only best choice | 3 | 1 to 27 | pass |
| C1 | all | Directory: contexts where it is the only best choice | 5 | 1 to 27 | pass |
| C1 | all | Machine Hall: contexts where it is the only best choice | 3 | 1 to 27 | pass |
