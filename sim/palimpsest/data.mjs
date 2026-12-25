// Palimpsest: every constant of the economy. No logic here.

export const C = {
  TICK: 0.25,             // s, fixed step of the game loop
  OFFLINE_CAP: 86400,     // s, longest absence that produces
  OFFLINE_EFF: 1,         // offline output / unattended online output

  TRACE_HOLD: 4,          // traces per second while holding
  TRACE_MAX: 8,           // traces per second accepted at most
  TRACE_VALUE: 1,         // signs per trace before upgrades

  READER_R: 1.16,         // cost growth per unit, all readers
  MILESTONES: [20, 40, 80, 120, 160, 200, 250, 300, 350, 400],
  MILESTONE_MULT: 2,
  UPGRADE_AT: [10, 30, 60, 100, 140, 180, 225, 275, 325, 375],
  UPGRADE_MULT: 2,
  UPGRADE_COST: 1,        // times the price of the unit at that count

  WORD_BASE: 50,          // price of the first word
  WORD_A: 1.84,           // growth from the first word to the second
  WORD_B: 1.11,           // how much that growth itself grows at every word
  WORD_CTX: 3.1,          // price factor with no context (1 with full context)
  WORD_STAGES: [          // from the 17th text on: words and margin notes of the stage, first growth, change of the growth
    { texts: 36, a: 9.68, b: 0.936 }, { texts: 11, a: 33, b: 0.795 }, { texts: 11, a: 21.3, b: 0.762 }, { texts: 7, a: 2.23, b: 1 },
  ],
  HEARD: 0.73,            // price factor of the next text for every minute of listening since the last one
  HEARD_TURN: 20,         // minutes of listening after which the discount speeds up
  HEARD_ACT1: 20,         // act 1: only the minutes read aloud after these ones count, and no quiet time
  HEARD_QUIET: 0.07,      // weight of the time when nothing is read aloud, online or offline
  NOTE_SIGNS: 12,         // a margin note of this length costs as much as a word of 2 signs

  READ_MULT: 2.25,        // reading aloud
  READ_CAP: 2.75,         // reading aloud and echo together
  LINE_SECONDS: [30, 60, 120], // per act

  DESK_SLOTS: [2, 3, 4, 5], // after 0, 1, 2, 3 New Editions
  LEGIBLE_EXP: 1.25,      // weight of the words of a fully legible leaf
  UNDER_WEIGHT: 2.4,      // weight of the words of an under-text
  MOVE_SECONDS: 300,      // price of moving a leaf, in unattended output

  BULK_AT_READER: 3,      // buying x10 unlocks with the first unit of this reader index

  AUTO_SHARE: 0.01,       // the scriptorium spends at most this share of the Signs held on one purchase
  AUTO_ACT2: 3,           // act 2: it hires the first 3 readers
  AUTO_KEEP: 3,           // act 3: it hires all but the 3 highest owned, and buys their upgrades

  VELLUM_K: 20,           // Vellum of an edition that earned VELLUM_BASE Signs
  VELLUM_BASE: [1e11, 1e18, 1e24, 6e29], // after 0, 1, 2, 3 New Editions
  VELLUM_EXP: 0.1792,
  VELLUM_BONUS: 0.1,      // output per sheet of Vellum earned in the edition
  NOTE_K: [25, 280, 3300], // Notes of the 1st, 2nd, 3rd New Edition, for NOTE_BASE Vellum
  NOTE_BASE: 1000,
  NOTE_EXP: 0.5,
  NOTE_BONUS: 1,          // output per Note ever earned

  SCRAPE_MIN: 2,          // a Scrape is possible when it raises the Vellum bonus by this factor
  SCRAPE_BARE: 1.5,       // the same, when no text is left to read and a leaf can be uncovered
  SCRAPE_SHEETS: 50,      // and brings at least this much Vellum (from the second Scrape on)
  SCRAPE_TEXTS: 1,        // new texts read since the last reset, unless none is left to read
  LEAF_BONUS: 1.25,       // output for every leaf scraped, never lost
  TEXT_BONUS: 1.1,        // output for every text read from the 17th on, never lost

  LEAVES_OPEN: [5, 8, 9, 11, 12], // top texts that can appear: act 1, then after 0, 1, 2, 3 New Editions
  LEAVES_SCRAPE: [6, 8, 11, 12],  // highest leaf that can be scraped, after 0, 1, 2, 3 New Editions
  LEAVES_EDITION: [6, 8, 11],     // leaves to scrape and read, notes included, for the 1st, 2nd, 3rd New Edition
  LEAF2_WORDS: 4,         // words deciphered before leaf 2 appears
  DESK_WORDS: 11,         // words deciphered before leaves can be moved
  METHOD_COST: 10,        // price of a Method, in first units of the reader that gains
  TWIN_RIGHT: 1.5,        // weight of the chosen reading once it holds
  TWIN_OTHER: 0.5,        // weight added to the other reading when the chosen one falls
};

// `words`, `scrapes`, `editions`: how many are needed before the reader can be hired.
export const READERS = [
  { id: 'notebook',       en: 'Notebook',       it: 'Taccuino',        cost: 88, out: 0.53 },
  { id: 'lens',           en: 'Lens',           it: 'Lente',           cost: 170, out: 0.77 },
  { id: 'copyist',        en: 'Copyist',        it: 'Copista',         cost: 1300, out: 2.7 },
  { id: 'collator',       en: 'Collator',       it: 'Collazionatore',  words: 9, cost: 50000, out: 81 },
  { id: 'concordance',    en: 'Concordance',    it: 'Concordanza',     words: 11, cost: 1.1e6, out: 1500 },
  { id: 'rubricator',     en: 'Rubricator',     it: 'Rubricatore',     words: 15, cost: 2.4e7, out: 31000 },
  { id: 'raking-lamp',    en: 'Raking Lamp',    it: 'Luce radente',    scrapes: 1, cost: 7e8, out: 630000 },
  { id: 'correspondents', en: 'Correspondents', it: 'Corrispondenti',  scrapes: 1, cost: 1.4e10, out: 1.6e7 },
  { id: 'school',         en: 'School',         it: 'Scuola',          editions: 1, cost: 3.3e11, out: 3.5e8 },
  { id: 'press',          en: 'Press',          it: 'Stamperia',       editions: 2, cost: 1e13, out: 7.6e9 },
];

// Tracing upgrades: price, unlocked after this many signs traced by hand.
export const TRACE_UPS = [
  { id: 'trace-1', cost: 110,  traced: 100,  mult: 2 },
];

// Methods: reader `to` gains `per` for each unit of reader `from`. Unlocked by a fully legible top text.
export const METHODS = [
  { id: 'method-1', leaf: 1, from: 0, to: 1, per: 0.02 },
  { id: 'method-2', leaf: 2, from: 1, to: 2, per: 0.02 },
  { id: 'method-3', leaf: 3, from: 2, to: 3, per: 0.02 },
  { id: 'method-4', leaf: 4, from: 0, to: 4, per: 0.02 },
  { id: 'method-5', leaf: 5, from: 1, to: 5, per: 0.02 },
  { id: 'method-6', leaf: 6, from: 2, to: 6, per: 0.02 },
  { id: 'method-7', leaf: 7, from: 3, to: 7, per: 0.02 },
  { id: 'method-8', leaf: 8, from: 4, to: 6, per: 0.02 },
  { id: 'method-9', leaf: 9, from: 5, to: 8, per: 0.02 },
  { id: 'method-10', leaf: 10, from: 6, to: 8, per: 0.02 },
  { id: 'method-11', leaf: 11, from: 7, to: 9, per: 0.02 },
  { id: 'method-12', leaf: 12, from: 0, to: 9, per: 0.02 },
];

// Families of meaning. `mult` applies once per open leaf where the word appears.
// Above `soft` the total weight of a family grows only as soft x (1 + ln(weight / soft) / 2).
export const FAMILIES = {
  water:   { mult: 1.10, soft: 14 }, // output of all readers
  people:  { mult: 1.35, soft: 3 }, // output of one reader
  work:    { mult: 0.94, soft: 8 }, // price of readers
  speech:  { mult: 0.90, soft: 8 }, // price of words and margin notes
  endings: { mult: 1.10, soft: 12 }, // Vellum of the Signs read meanwhile
};

// len = signs. A Twin word has two entries in `fam`.
export const WORDS = {
  river:    { len: 2, fam: ['water'], known: true },
  valley:   { len: 3, fam: ['water'] },
  come:     { len: 2, fam: ['people'], reader: [0] },
  empty:    { len: 2, fam: ['endings'] },
  year:     { len: 1, fam: ['water'] },
  keep:     { len: 3, fam: ['work', 'endings'] },
  give:     { len: 1, fam: ['work'] },
  bread:    { len: 2, fam: ['water'] },
  choose:   { len: 2, fam: ['speech'] },
  child:    { len: 2, fam: ['people'], reader: [2] },
  name:     { len: 2, fam: ['speech'] },
  guest:    { len: 3, fam: ['people', 'work'], reader: [1, null] },
  dawn:     { len: 2, fam: ['water'] },
  leave:    { len: 2, fam: ['endings'] },
  summer:   { len: 2, fam: ['water', 'endings'] },
  gift:     { len: 2, fam: ['work', 'water'] },
  remember: { len: 3, fam: ['speech'] },
  // act 2
  all:      { len: 2, fam: ['water'] },
  mother:   { len: 2, fam: ['people'], reader: [4] },
  sister:   { len: 3, fam: ['people', 'work'], reader: [6, null] },
  night:    { len: 2, fam: ['endings'] },
  door:     { len: 2, fam: ['work'] },
  open:     { len: 2, fam: ['water'] },
  sing:     { len: 2, fam: ['speech'] },
  rest:     { len: 3, fam: ['water', 'endings'] },
  star:     { len: 2, fam: ['water'] },
  stay:     { len: 2, fam: ['endings'] },
  return:   { len: 3, fam: ['work'] },
  full:     { len: 1, fam: ['water'] },
  house:    { len: 2, fam: ['people'], reader: [5] },
  below:    { len: 2, fam: ['endings'] },
  they:     { len: 1, fam: ['people'], reader: [6] },
  show:     { len: 2, fam: ['speech'] },
  ask:      { len: 2, fam: ['speech'] },
  build:    { len: 3, fam: ['work'] },
  wall:     { len: 2, fam: ['endings'] },
  water:    { len: 1, fam: ['water'] },
  seed:     { len: 1, fam: ['water'] },
  eye:      { len: 1, fam: ['people'], reader: [7] },
  // act 3
  teach:    { len: 3, fam: ['people', 'speech'], reader: [8, null] },
  word:     { len: 2, fam: ['speech'] },
  count:    { len: 2, fam: ['work'] },
  fire:     { len: 2, fam: ['water'] },
  one:      { len: 1, fam: ['people'], reader: [9] },
  call:     { len: 2, fam: ['speech'] },
  other:    { len: 1, fam: ['people'], reader: [7] },
  answer:   { len: 3, fam: ['speech'] },
  descend:  { len: 2, fam: ['endings'] },
  again:    { len: 2, fam: ['water'] },
  break:    { len: 2, fam: ['work'] },
  swear:    { len: 3, fam: ['endings'] },
  last:     { len: 1, fam: ['endings'] },
  sign:     { len: 1, fam: ['work'] },
  leaf:     { len: 2, fam: ['water'] },
  first:    { len: 1, fam: ['people'], reader: [8] },
  stop:     { len: 2, fam: ['endings'] },
  tongue:   { len: 3, fam: ['speech'] },
  end:      { len: 2, fam: ['endings'] },
  say:      { len: 1, fam: ['speech'] },
  read:     { len: 2, fam: ['speech'] },
  forgive:  { len: 3, fam: ['endings', 'endings'] },
};

// Under-text that settles each Twin word, and the reading that holds.
export const TWINS = {
  keep: { leaf: 2, holds: 1 }, guest: { leaf: 3, holds: 0 }, summer: { leaf: 4, holds: 1 }, gift: { leaf: 5, holds: 1 },
  sister: { leaf: 6, holds: 0 }, rest: { leaf: 7, holds: 1 }, teach: { leaf: 9, holds: 0 },
};

// Permanent upgrades. Price of the next level = cost x growth^level.
export const VELLUM_SHOP = {
  quills:  { en: 'Quills', it: 'Penne', cost: 20, growth: 3, mult: 1.4, max: 20 },    // output of all readers
  glosses: { en: 'Glosses', it: 'Glosse', cost: 20, growth: 3, mult: 0.4, max: 20 },    // price of words and margin notes
  quires:  { en: 'Quires', it: 'Quaderni', cost: 5, growth: 2, units: 10, max: 6 },     // every run starts with 10 units of one more reader
};
export const NOTES_SHOP = {
  catalogue:   { en: 'Catalogue', it: 'Catalogo', cost: 5, growth: 2, mult: 1.6, max: 20 }, // output of all readers
  glossary:    { en: 'Glossary', it: 'Glossario', cost: 5, growth: 2, mult: 0.3, max: 20 }, // price of words and margin notes
  apprentices: { en: 'Apprentices', it: 'Apprendisti', cost: 3, growth: 2, quires: 2, max: 3 },  // free levels of Quires in every edition
};

// The seven translators. One is followed for a whole edition.
export const HANDS = {
  1: { mult: 1.5 },   // Keeper: words of top texts weigh more
  2: { r: 1.155 },    // Merchant: slower price growth of readers
  3: { mult: 2 },     // Teacher: Methods count double
  4: { mult: 1.5 },   // Surveyor: words of under-texts weigh more
  5: { weight: 1.5 }, // Doubter: both readings of a settled Twin word count in full
  6: { mult: 1.5 },   // Saver: more Vellum
  7: { mult: 1.5 },   // Choir: a word open on two or more leaves weighs more
};

// Order in which the words of leaf 1 are put forward. From leaf 2 on the player is free.
export const LEAF1_ORDER = ['valley', 'come', 'empty', 'year', 'keep', 'give', 'bread'];
