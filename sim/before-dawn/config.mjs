// Before Dawn: every economy constant lives here. No logic, no I/O.
// The GDD table is generated from this file: change numbers here, never in the document.

export const CONFIG = {
  tick: 0.1, // seconds per fixed step while the game is open

  meterShare: 0.1, // taken from all Light, from the first second (the counter only becomes visible later)
  growth: 1.2, // r: price growth of every source

  openAt: 2.2, // a source goes on sale when the run has earned openAt * baseCost

  // baseCost b, base output p per unit per second (before the Meter)
  sources: [
    { id: 'candle', name: 'Candle', baseCost: 60, output: 1.1 },
    { id: 'oilLamp', name: 'Oil Lamp', baseCost: 140, output: 2 },
    { id: 'gasLantern', name: 'Gas Lantern', baseCost: 1600, output: 4.5 },
    { id: 'arcLamp', name: 'Arc Lamp', baseCost: 39000, output: 23 },
    { id: 'neonSign', name: 'Neon Sign', baseCost: 240000, output: 120 },
    { id: 'floodlight', name: 'Floodlight', baseCost: 4e6, output: 620 },
    { id: 'tramLine', name: 'Tram Line', baseCost: 1.5e8, output: 2200 },
    { id: 'powerHouse', name: 'Power House', baseCost: 5e9, output: 12000 },
    { id: 'signalTower', name: 'Signal Tower', baseCost: 2e11, output: 70000 },
    { id: 'mirrorArray', name: 'Mirror Array', baseCost: 1e13, output: 450000 },
  ],
  sourcesOpen: 6, // sources the story has unlocked at the start; 7 to 10 belong to later acts

  milestones: { at: [25, 50, 100, 150, 200, 250, 300, 350, 400], mult: 2 },
  sourceUpgrades: { needs: [10, 25, 50, 100, 150, 200], priceUnits: 2.5, mult: 2 },
  favour: { gap: 2, perUnit: 0.025, residentAt: 5, priceUnits: 12 },

  crank: { perTurn: 1, holdRate: 4, maxRate: 8, upgrades: [
    { id: 'crank1', name: 'Oiled Bearings', cost: 86, mult: 2, needs: { source: 0, owned: 5 } },
    { id: 'crank2', name: 'Longer Handle', cost: 2000, mult: 2, needs: { source: 1, owned: 10 } },
  ] },

  dial: { bonus: 1.2, hold: [20, 40, 60] }, // output x(1 + bonus) in tune; seconds in tune after a tap, by act
  bulk: { totalSources: 64, size: 10 },
  offline: { efficiency: 1, awayCap: 0.3, capSeconds: 24 * 3600 },

  beam: { exponent: 0.5, scale: 1, choices: 3, lensUpgrades: [
    { id: 'lens1', name: 'Polished Lens', cost: 51000, mult: 1.5, needsPlaces: 2 },
    { id: 'lens2', name: 'Second Lens', cost: 1e9, mult: 1.5, needsPlaces: 10 },
    { id: 'lens3', name: 'Great Lens', cost: 1e13, mult: 1.5, needsPlaces: 22 },
  ] },

  // Interface unlocks, by Light earned in the first run
  unlocks: { meter: 2200, dial: 3200, beam: 17000 },

  // Act 1 places. key: ends the act; needsPlaces: how many others must be revealed first
  places: [
    { id: 'clockTower', name: 'Clock Tower', family: 'works', exposure: 2000, rule: { output: 0.25 }, needsPlaces: 0 },
    { id: 'bakery', name: 'Bakery', family: 'thrift', exposure: 26000, rule: { cost: -0.1 }, needsPlaces: 0 },
    { id: 'glassworks', name: 'Glassworks', family: 'lens', exposure: 700000, rule: { beam: 0.25 }, needsPlaces: 1 },
    { id: 'radioShop', name: 'Radio Shop', family: 'hands', exposure: 300000, rule: { dial: 0.2 }, needsPlaces: 2 },
    { id: 'windStairs', name: 'Wind Stairs', family: 'nightShift', exposure: 110000, rule: { away: 0.2 }, needsPlaces: 2 },
    { id: 'logbook', name: 'Logbook', family: 'key', exposure: 1600000, rule: {}, needsPlaces: 4, key: true },
  ],
  resident: { first: 5, second: 27 }, // units of a source for its resident's two fragments
};
