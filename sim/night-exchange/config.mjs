// Night Exchange: every constant of the economy. The GDD tables are generated from this file.
const MIN = 60; const HOUR = 3600;

export const CONFIG = {
  tick: 0.1, // s, fixed step while the game is open
  growth: 1.18, // r: price growth for each unit owned
  bulk: { pieces: 64, size: 10 }, // total equipment that unlocks x10 and Max
  milestones: { at: [25, 50, 100, 150, 200, 250, 300, 350, 400], mult: 2 },

  hand: { value: 1, hold: 4, max: 8 }, // calls per connection; connections per second when held, and at most
  lamps: { share: 1.375, board: 6, every: [10, 20, 30] }, // extra output when all are answered; board size; s in acts 1, 2, 3
  waitingRatio: 9, // calls held for each call connected
  offline: { efficiency: 1, capSeconds: 36 * HOUR, panel: 15 * MIN },

  // `needs`: units of the previous item that put this one on sale.
  equipment: [
    { id: 'headset', name: 'Headset', price: 75, output: 0.85, needs: 0 },
    { id: 'panel', name: 'Jack Panel', price: 160, output: 1.7, needs: 3 },
    { id: 'desk', name: 'Desk', price: 1500, output: 6.3, needs: 8 },
    { id: 'selector', name: 'Selector', price: 60e3, output: 55, needs: 6 },
    { id: 'relay', name: 'Relay Rack', price: 520e3, output: 280, needs: 8 },
    { id: 'repeater', name: 'Repeater', price: 3.5e6, output: 2000, needs: 10 },
    { id: 'trunk', name: 'Trunk Route', price: 70e6, output: 25e3, needs: 12 },
    { id: 'hall', name: 'Switch Hall', price: 1.6e9, output: 330e3, needs: 12 },
    { id: 'radio', name: 'Radio Link', price: 40e9, output: 4.8e6, needs: 12 },
    { id: 'automatic', name: 'Automatic Exchange', price: 1.2e12, output: 80e6, needs: 12 },
  ],
  // An item upgrade doubles one item. Price: `units` times the price of the unit number `at`.
  itemUpgrades: { at: [10, 35, 70, 110, 160, 210, 260], units: 3.5, mult: 2 },
  handUpgrades: [
    { id: 'hand1', name: 'Softer Cords', price: 190, needs: ['headset', 5], mult: 2 },
    { id: 'hand2', name: 'Second Hand Free', price: 2200, needs: ['panel', 12], mult: 2 },
  ],
  // Wiring: all output +perPiece for each piece of equipment owned, of any kind.
  wiring: [
    { id: 'wiring1', name: 'Wiring Plan I', price: 18e3, pieces: 65, perPiece: 0.004 },
    { id: 'wiring2', name: 'Wiring Plan II', price: 2.2e6, pieces: 72, perPiece: 0.005 },
    { id: 'wiring3', name: 'Wiring Plan III', price: 60e6, pieces: 150, perPiece: 0.004 },
    { id: 'wiring4', name: 'Wiring Plan IV', price: 10e9, pieces: 220, perPiece: 0.004 },
    { id: 'wiring5', name: 'Wiring Plan V', price: 5e12, pieces: 300, perPiece: 0.004 },
  ],

  temper: {
    brief: { half: 0.5 * HOUR, ready: 1 * HOUR, names: 1 },
    steady: { half: 2 * HOUR, ready: 4 * HOUR, names: 3 },
    long: { half: 5 * HOUR, ready: 10 * HOUR, names: 6 },
  },
  familyCap: { nights: 0.30, hands: 0.45 },
  // Callers of act 1. The other eight are set in phase 4 and follow the same rules.
  callers: [
    { id: 'ada', name: 'Ada', side: 'hill', temper: 'steady', family: 'traffic', ceiling: 0.40 },
    { id: 'teo', name: 'Teo', side: 'shore', temper: 'brief', family: 'hands', ceiling: 0.15 },
    { id: 'bruna', name: 'Bruna', side: 'hill', temper: 'long', family: 'nights', ceiling: 0.20 },
    { id: 'ivo', name: 'Ivo', side: 'shore', temper: 'steady', family: 'trust', ceiling: 0.40 },
  ],
  book: { perEntry: 0.05, price: 1, growth: 1.6 }, // Address Book: all output +5% for each entry
  instalments: [2 * MIN, 25 * MIN, 4 * HOUR, 8 * HOUR, 12 * HOUR],
  text: { onArrival: 2, spacing: 20 * MIN, drip: 40 * MIN, scripted: 10 * MIN },

  // Lifetime calls that show each new thing, first shift only.
  unlocks: { question: 610, report: 1200, lamps: 2900, cord1: 15000, cord2: 34000, quotaBar: 62000, caller3: 570000, caller4: 5500000 },
  quota: 100e6, // calls connected in the first shift
  minShift: 65 * MIN, // shortest first shift, counted from the second cord
};
