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
    { id: 'trunk', name: 'Trunk Route', price: 150e6, output: 27e3, needs: 12 },
    { id: 'hall', name: 'Switch Hall', price: 8e9, output: 400e3, needs: 12 },
    { id: 'radio', name: 'Radio Link', price: 500e9, output: 7.5e6, needs: 12 },
    { id: 'automatic', name: 'Automatic Exchange', price: 40e12, output: 180e6, needs: 12 },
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
  // `ring`: when the caller appears, as a story position (see `position` in economy.mjs). `late`: positions that open instalments 4 and 5.
  callers: [
    { id: 'ada', name: 'Ada', side: 'hill', seeks: 'teo', temper: 'steady', family: 'traffic', ceiling: 0.30, ring: -1, late: [0.05, 1.03] },
    { id: 'teo', name: 'Teo', side: 'shore', seeks: 'ada', temper: 'brief', family: 'hands', ceiling: 0.15, ring: -1, late: [0.15, 1.3] },
    { id: 'bruna', name: 'Bruna', side: 'hill', seeks: 'ivo', temper: 'long', family: 'nights', ceiling: 0.20, ring: -1, late: [0.35, 2.05] },
    { id: 'ivo', name: 'Ivo', side: 'shore', seeks: 'bruna', temper: 'steady', family: 'trust', ceiling: 0.40, ring: -1, late: [0.6, 2.4] },
    { id: 'marta', name: 'Marta', side: 'hill', seeks: 'nino', temper: 'steady', family: 'ledger', ceiling: 0.08, ring: 0, late: [1.08, 2.15] },
    { id: 'nino', name: 'Nino', side: 'shore', seeks: 'marta', temper: 'brief', family: 'traffic', ceiling: 0.15, ring: 0.08, late: [1.2, 2.6] },
    { id: 'oto', name: 'Oto', side: 'hill', seeks: 'irma', temper: 'long', family: 'trust', ceiling: 0.60, ring: 0.25, late: [1.45, 3.05] },
    { id: 'irma', name: 'Irma', side: 'shore', seeks: 'oto', temper: 'steady', family: 'hands', ceiling: 0.30, ring: 0.5, late: [1.7, 3.3] },
    { id: 'lea', name: 'Lea', side: 'hill', seeks: 'vera', temper: 'steady', family: 'nights', ceiling: 0.15, ring: 1, late: [2, 3] },
    { id: 'vera', name: 'Vera', side: 'shore', seeks: 'lea', temper: 'long', family: 'traffic', ceiling: 0.40, ring: 1.35, late: [2, 3.1] },
    { id: 'elsa', name: 'Elsa', side: 'hill', seeks: 'office', temper: 'brief', family: 'ledger', ceiling: 0.05, ring: 2, late: [2.3, 3.2] },
    { id: 'office', name: 'The Office', side: 'shore', seeks: 'elsa', temper: 'long', family: 'ledger', ceiling: 0.15, ring: 2.25, late: [3, 3.45] },
  ],
  book: { perEntry: 0.2, price: 1, growth: 1.6 }, // Address Book: all output +20% for each entry
  instalments: [2 * MIN, 25 * MIN, 4 * HOUR, 8 * HOUR, 12 * HOUR],
  text: { onArrival: 2, spacing: 20 * MIN, drip: 40 * MIN, notes: [14, 22], scripted: 10 * MIN },

  // Lifetime calls that show each new thing, first shift only.
  unlocks: { question: 610, report: 1200, lamps: 2900, cord1: 15000, cord2: 34000, quotaBar: 62000, caller3: 570000, caller4: 5500000 },
  quota: [100e6, 1e11, 2e13, 3e12], // calls connected in a shift before the Register can be signed, by post
  minShift: 65 * MIN, // shortest first shift, counted from the second cord
  laterShift: 45 * MIN, // shortest later shift. Both clocks also run while the game is closed

  // Layer 1. Total Seniority of a post: scale * (calls connected in the post / quota)^power. A shift pays the difference it makes,
  // times the Ledger lines and the plan.
  seniority: { scale: 10, power: 0.25, perPoint: 0.05 },
  plans: [ // one for each shift, chosen when signing
    { id: 'staff', name: 'Full Staff', output: 1.4 },
    { id: 'watch', name: 'Long Watch', growth: 2, ceiling: 1.65 },
    { id: 'overtime', name: 'Overtime', seniority: 1.22 },
  ],
  // Layer 2. Seniority earned in a post that opens each Transfer, and at last the Release.
  required: [2800, 4000, 5200, 20e3],
  pace: 0.5, // story position inside an act = (Seniority / required)^pace
  clearance: { scale: 10, unit: 1e17, power: 0.3, perPoint: 1 },
  posts: [ // the first post is the Night Desk, with no rule
    { id: 'listening', name: 'Listening Room', ceiling: 1.4 },
    { id: 'directory', name: 'Directory', names: 5 },
    { id: 'machine', name: 'Machine Hall', output: 1.25 },
  ],
  pairPrize: 1.5, // two ready lines of a pair closed together, from the first Transfer
  cords: { shift: 3, transfers: [3, 4, 5, 5] },
  opens: { trunk: [1, 0], hall: [2, 0], radio: [0, 1], automatic: [0, 2] }, // shifts and transfers made
  automatic: { items: [0, 4, 7, 8, 9], handover: 0.75, handoverTransfer: 0.3, budget: 0.02, standing: 0.3 }, // cheapest items bought alone: act 1, act 2, after each Transfer
  release: { seconds: 240, power: 3 },
};
