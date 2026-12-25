// Before Dawn: every economy constant lives here. No logic, no I/O.
// The GDD table is generated from this file: change numbers here, never in the document.

export const CONFIG = {
  tick: 0.1, // seconds per fixed step while the game is open

  meterShare: 0.1, // taken from all Light, from the first second (the counter only becomes visible later)
  growth: 1.2, // r: price growth of a source, unless the source has its own

  openAt: 2.2, // a source goes on sale when the run has earned openAt * baseCost

  // baseCost b, base output p per unit per second (before the Meter)
  sources: [
    { id: 'candle', name: 'Candle', baseCost: 60, output: 1.1 },
    { id: 'oilLamp', name: 'Oil Lamp', baseCost: 140, output: 2 },
    { id: 'gasLantern', name: 'Gas Lantern', baseCost: 1600, output: 4.5 },
    { id: 'arcLamp', name: 'Arc Lamp', baseCost: 39000, output: 23 },
    { id: 'neonSign', name: 'Neon Sign', baseCost: 310000, output: 120 },
    { id: 'floodlight', name: 'Floodlight', baseCost: 4e6, output: 620 },
    { id: 'tramLine', name: 'Tram Line', baseCost: 5.8e7, output: 4900, growth: 1.17 },
    { id: 'powerHouse', name: 'Power House', baseCost: 8.4e8, output: 39000, growth: 1.17 },
    { id: 'signalTower', name: 'Signal Tower', baseCost: 1.2e10, output: 310000, growth: 1.17 },
    { id: 'mirrorArray', name: 'Mirror Array', baseCost: 1.8e11, output: 2500000, growth: 1.17 },
  ],
  sourcesOpen: 6, // sources the story has unlocked at the start; 7 to 10 belong to later acts

  milestones: { at: [25, 50, 100, 150, 200, 250, 300, 350, 400], mult: 2 },
  sourceUpgrades: { needs: [10, 25, 50, 100, 150, 200], priceUnits: 2.5, mult: 2 },
  favour: { gap: 2, perUnit: 0.025, residentAt: 5, priceUnits: 12 },

  crank: { perTurn: 1, holdRate: 4, maxRate: 8, upgrades: [
    { id: 'crank1', name: 'Oiled Bearings', cost: 86, mult: 2, needs: { source: 0, owned: 5 } },
    { id: 'crank2', name: 'Longer Handle', cost: 2000, mult: 2, needs: { source: 1, owned: 10 } },
  ] },

  dial: { bonus: 1.2, hold: [20, 40, 60], cap: 0.8 }, // output x(1 + bonus) in tune; seconds in tune after a tap, by act
  bulk: { totalSources: 64, size: 10 },
  offline: { efficiency: 1, awayCap: 0.3, capSeconds: 24 * 3600 },

  beam: { exponent: 0.5, scale: 1, choices: 3, lensUpgrades: [
    { id: 'lens1', name: 'Polished Lens', cost: 51000, mult: 1.5, needsPlaces: 2 },
    { id: 'lens2', name: 'Second Lens', cost: 1e9, mult: 1.5, needsPlaces: 10 },
    { id: 'lens3', name: 'Great Lens', cost: 1e13, mult: 1.5, needsPlaces: 22 },
  ] },

  // Interface unlocks, by Light earned in the first run
  unlocks: { meter: 2200, dial: 3200, beam: 17000 },

  // Places. rule: multipliers (dial and away are added). needsPlaces: how many must be revealed first.
  places: [
    { id: 'clockTower', name: 'Clock Tower', act: 1, family: 'works', exposure: 2000, rule: { output: 1.25 }, needsPlaces: 0 },
    { id: 'bakery', name: 'Bakery', act: 1, family: 'thrift', exposure: 26000, rule: { cost: 0.9 }, needsPlaces: 0 },
    { id: 'glassworks', name: 'Glassworks', act: 1, family: 'lens', exposure: 700000, rule: { beam: 1.25 }, needsPlaces: 1 },
    { id: 'radioShop', name: 'Radio Shop', act: 1, family: 'hands', exposure: 300000, rule: { dial: 0.2 }, needsPlaces: 2 },
    { id: 'windStairs', name: 'Wind Stairs', act: 1, family: 'nightShift', exposure: 110000, rule: { away: 0.2 }, needsPlaces: 2 },
    { id: 'logbook', name: 'Logbook', act: 1, family: 'key', exposure: 1.6e6, rule: {}, needsPlaces: 4, key: true },
    { id: 'tramDepot', name: 'Tram Depot', act: 2, family: 'works', exposure: 1.7e10, rule: { output: 1.3 }, needsPlaces: 6 },
    { id: 'nightMarket', name: 'Night Market', act: 2, family: 'thrift', exposure: 2.7e10, rule: { cost: 0.1 }, needsPlaces: 6 },
    { id: 'telegraph', name: 'Telegraph Office', act: 2, family: 'lens', exposure: 4.2e10, rule: { beam: 1.7 }, needsPlaces: 6 },
    { id: 'hospital', name: 'Hospital Ward', act: 2, family: 'nightShift', exposure: 6.7e10, rule: { awayGlow: 3 }, needsPlaces: 7 },
    { id: 'roofGarden', name: 'Roof Garden', act: 2, family: 'hands', exposure: 1e11, rule: { tuneCost: 0.1 }, needsPlaces: 8 },
    { id: 'turbineHall', name: 'Turbine Hall', act: 2, family: 'works', exposure: 1.6e11, rule: { output: 1.3 }, needsPlaces: 9, opensSource: 8 },
    { id: 'pawnshop', name: 'Pawnshop', act: 2, family: 'thrift', exposure: 2.5e11, rule: { cost: 0.1 }, needsPlaces: 10 },
    { id: 'planetarium', name: 'Planetarium', act: 2, family: 'lens', exposure: 3.8e11, rule: { beam: 1.7 }, needsPlaces: 11 },
    { id: 'waterTower', name: 'Water Tower', act: 2, family: 'nightShift', exposure: 6e11, rule: { awayGlow: 3 }, needsPlaces: 12 },
    { id: 'weatherStation', name: 'Weather Station', act: 2, family: 'hands', exposure: 9.1e11, rule: { tuneCost: 0.1 }, needsPlaces: 13 },
    { id: 'printworks', name: 'Printworks', act: 2, family: 'works', exposure: 1.5e12, rule: { output: 1.3 }, needsPlaces: 14 },
    { id: 'schoolRoom', name: 'School Room', act: 2, family: 'thrift', exposure: 2.3e12, rule: { cost: 0.1 }, needsPlaces: 15 },
    { id: 'bellTower', name: 'Bell Tower', act: 2, family: 'lens', exposure: 3.5e12, rule: { beam: 1.7 }, needsPlaces: 16 },
    { id: 'engineRoom', name: 'Engine Room', act: 2, family: 'key', exposure: 5.4e12, rule: {}, needsPlaces: 17, key: true },
    { id: 'sleeperCar', name: 'Sleeper Car', act: 3, family: 'nightShift', exposure: 1e18, rule: { awayGlow: 5 }, needsPlaces: 20 },
    { id: 'radioMast', name: 'Radio Mast', act: 3, family: 'hands', exposure: 1.7e18, rule: { tuneCost: 0.04 }, needsPlaces: 20 },
    { id: 'ashGarden', name: 'Ash Garden', act: 3, family: 'works', exposure: 2.8e18, rule: { output: 1.4 }, needsPlaces: 20 },
    { id: 'oldShelter', name: 'Old Shelter', act: 3, family: 'thrift', exposure: 5e18, rule: { cost: 0.05 }, needsPlaces: 21 },
    { id: 'pilotHouse', name: 'Pilot House', act: 3, family: 'lens', exposure: 8.2e18, rule: { beam: 2.1 }, needsPlaces: 22 },
    { id: 'shutterWorks', name: 'Shutter Works', act: 3, family: 'nightShift', exposure: 2.2e19, rule: { awayGlow: 5 }, needsPlaces: 23 },
    { id: 'lampFactory', name: 'Lamp Factory', act: 3, family: 'hands', exposure: 4.5e19, rule: { tuneCost: 0.04 }, needsPlaces: 24 },
    { id: 'foundry', name: 'Foundry', act: 3, family: 'works', exposure: 9.2e19, rule: { output: 1.4 }, needsPlaces: 25 },
    { id: 'coldStore', name: 'Cold Store', act: 3, family: 'thrift', exposure: 1.8e20, rule: { cost: 0.05 }, needsPlaces: 26 },
    { id: 'lighthouse', name: 'Lighthouse', act: 3, family: 'lens', exposure: 3.6e20, rule: { beam: 2.1 }, needsPlaces: 27 },
    { id: 'archive', name: 'Archive', act: 3, family: 'nightShift', exposure: 7.5e20, rule: { awayGlow: 5 }, needsPlaces: 28 },
    { id: 'cinema', name: 'Cinema', act: 3, family: 'hands', exposure: 1.6e21, rule: { tuneCost: 0.04 }, needsPlaces: 29 },
    { id: 'burntChapel', name: 'Burnt Chapel', act: 3, family: 'works', exposure: 3.1e21, rule: { output: 1.4 }, needsPlaces: 30 },
    { id: 'customsHouse', name: 'Customs House', act: 3, family: 'thrift', exposure: 6.2e21, rule: { cost: 0.05 }, needsPlaces: 31 },
    { id: 'calendarRoom', name: 'Calendar Room', act: 3, family: 'lens', exposure: 1.2e22, rule: { beam: 2.1 }, needsPlaces: 32 },
    { id: 'observatory', name: 'Observatory', act: 3, family: 'key', exposure: 2.5e22, rule: {}, needsPlaces: 33, key: true, needsCourses: 3 },
    { id: 'horizon', name: 'The Horizon', act: 3, family: 'key', exposure: 3.6e22, rule: {}, needsPlaces: 36, key: true, ending: true }, // the last target, not one of the 36 places
  ],
  placeBonus: 1.08, placeBonusAfter: 6, // output multiplier of every place revealed after the first six, for good
  resident: { at: [5, 27, 60, 100, 150, 200, 250] }, // units of a source that bring the next part of its resident's story

  // ---------- layer 1: Blackout ----------
  blackout: {
    glow: { base: 70, reference: [3e8, 2e17, 3e31, 5e30], exponent: 0.39 }, // Afterglow of a course = base * (best run / reference)^exponent; one reference before each Change of Course and one after the last
    perGlow: 0.1, // output x(1 + perGlow * Afterglow earned in this course)
    interval: 4 * 3600, // seconds a run must last before the next Blackout; the very first one does not wait
    minGain: 1.5, // after the first one, the permanent bonus must grow at least this much
    keptLights: 3, // slots after the first Blackout
    promises: [ // one at each Blackout, kept until the next Change of Course
      { id: 'neighbours', name: 'Neighbours', autoSources: 4, untilAct: 2 },
      { id: 'openDoor', name: 'Open Door', slots: 1 },
      { id: 'spareKeys', name: 'Spare Keys', start: [25, 25, 25, 10, 10] },
    ],
  },
  auto: { factor: 20, exceptLast: 3 }, // residents buy a unit when Light held is factor * its price

  // ---------- layer 2: Change of Course ----------
  course: {
    needsPlace: 'engineRoom', // the first one
    needsPlaces: [0, 25, 31], // places revealed for the second and third
    headway: { base: 4900, reference: 1.1e10, exponent: 0.4, each: [1, 6, 200] }, // Headway gained = base * each * (Light fed to the engines in the course / reference)^exponent
    perHeadway: 1, // output x(1 + perHeadway * Headway)
    slots: [1, 1, 0], // Kept Lights slots added by each Change of Course
    opens: [9, 10, 10], // sources open after each one
    lever: [0.1, 0.3, 0.5], // shares the Engines can take after the first one
    headings: [
      { id: 'polar', name: 'Polar Road', rule: { awayGlow: 3 } },
      { id: 'coast', name: 'Coast Road', rule: { cost: 0.05 } },
      { id: 'storm', name: 'Storm Road', rule: { output: 1.4 } },
    ],
  },

  logLines: 24, // lines of the Logbook, one for each Blackout after the first
  letters: { quiet: 30 * 60, away: 3600 }, // from act 2 a waiting letter arrives after this long online without a fragment, or on return from an absence this long

  bots: { rich: 0.2, beam: 0.8, heading: { active: 'storm', optimizer: 'polar', idle: 'polar' } }, // used only by the Optimizer bot: a price cut (rich) or a faster Beam (beam) counts as much as this power of an equal rise in output
};
