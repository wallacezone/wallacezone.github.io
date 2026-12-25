// Palimpsest: every constant of the economy. No logic here.
// Values marked "phase 4" are placeholders for systems not balanced yet.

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

  READ_MULT: 2.25,        // reading aloud
  READ_CAP: 2.75,         // reading aloud and echo together
  LINE_SECONDS: [30, 60, 120], // per act

  DESK_SLOTS: 2,          // act 1
  LEGIBLE_EXP: 1.25,      // weight of the words of a fully legible leaf
  MOVE_SECONDS: 300,      // price of moving a leaf, in unattended output

  BULK_AT_READER: 3,      // buying x10 unlocks with the first unit of this reader index
};

// `words`, `scrapes`, `editions`: how many are needed before the reader can be hired.
export const READERS = [
  { id: 'notebook',       en: 'Notebook',       it: 'Taccuino',        cost: 88, out: 0.53 },
  { id: 'lens',           en: 'Lens',           it: 'Lente',           cost: 170, out: 0.77 },
  { id: 'copyist',        en: 'Copyist',        it: 'Copista',         cost: 1300, out: 2.7 },
  { id: 'collator',       en: 'Collator',       it: 'Collazionatore',  words: 9, cost: 50000, out: 81 },
  { id: 'concordance',    en: 'Concordance',    it: 'Concordanza',     words: 11, cost: 1.1e6, out: 1500 },
  { id: 'rubricator',     en: 'Rubricator',     it: 'Rubricatore',     words: 15, cost: 2.4e7, out: 31000 },
  { id: 'raking-lamp',    en: 'Raking Lamp',    it: 'Luce radente',    scrapes: 1, cost: 5.6e8, out: 630000 },
  { id: 'correspondents', en: 'Correspondents', it: 'Corrispondenti',  scrapes: 1, cost: 1.4e10, out: 1.4e7 },
  { id: 'school',         en: 'School',         it: 'Scuola',          editions: 1, cost: 3.6e11, out: 3.2e8 },
  { id: 'press',          en: 'Press',          it: 'Stamperia',       editions: 2, cost: 9.8e12, out: 7.6e9 },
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
];

// Families of meaning. `mult` applies once per open leaf where the word appears.
export const FAMILIES = {
  water:   { mult: 1.10 }, // output of all readers
  people:  { mult: 1.35 }, // output of one reader
  work:    { mult: 0.94 }, // price of readers
  speech:  { mult: 0.90 }, // price of words
  endings: { mult: 1.10 }, // Vellum at the next Scrape (phase 4)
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
};

// Order in which the words of leaf 1 are put forward. From leaf 2 on the player is free.
export const LEAF1_ORDER = ['valley', 'come', 'empty', 'year', 'keep', 'give', 'bread'];

// Top texts of act 1. Each piece: [word, English, Italian]; "a|b" = the two readings of a Twin word.
export const LEAVES = [
  { id: 1, lines: [
    [['come', 'When we came,', 'Quando arrivammo,'], ['valley', 'the valley', 'la valle'], ['empty', 'was empty.', 'era vuota.']],
    [['river', 'The river', 'Il fiume'], ['give', 'gave us', 'ci diede'], ['bread', 'bread,', 'il pane,']],
    [['year', 'and every year', 'e ogni anno'], ['keep', 'we kept|we closed', 'custodimmo|chiudemmo'], ['river', 'the river.', 'il fiume.']],
  ] },
  { id: 2, lines: [
    [['river', 'The river', 'Il fiume'], ['choose', 'chose us.', 'ci scelse.']],
    [['give', 'We gave', 'Demmo'], ['child', 'our child', 'al figlio'], ['name', 'its name,', 'il suo nome,']],
    [['year', 'and every year', 'e ogni anno'], ['river', 'the river', 'il fiume'], ['give', 'gave us', 'ci diede'], ['bread', 'bread.', 'il pane.']],
  ] },
  { id: 3, lines: [
    { en: [['year', 'One year'], ['guest', 'a guest|an enemy'], ['come', 'came.']],
      it: [['year', 'Un anno'], ['come', 'venne'], ['guest', 'un ospite.|un nemico.']] },
    [['give', 'We gave him', 'Gli demmo'], ['bread', 'bread.', 'il pane.']],
    [['dawn', 'At dawn', 'All’alba'], ['leave', 'he left', 'lasciò'], ['valley', 'the valley,', 'la valle,']],
    [['name', 'without a name.', 'senza un nome.']],
  ] },
  { id: 4, lines: [
    [['come', 'Then came', 'Poi venne'], ['summer', 'the summer.|the drought.', 'l’estate.|la siccità.']],
    [['river', 'The river', 'Il fiume'], ['leave', 'did not leave us,', 'non ci lasciò,']],
    [['child', 'and no child', 'e nessun figlio'], ['leave', 'left', 'lasciò'], ['valley', 'the valley.', 'la valle.']],
    [['dawn', 'At dawn', 'All’alba'], ['give', 'it gave us', 'ci dava'], ['bread', 'bread.', 'il pane.']],
  ] },
  { id: 5, lines: [
    [['valley', 'The valley', 'La valle'], ['gift', 'is our gift.|is our debt.', 'è il nostro dono.|è il nostro debito.']],
    [['year', 'Every year', 'Ogni anno'], ['keep', 'we kept it,|we closed it,', 'la custodimmo,|la chiudemmo,']],
    [['child', 'and our children', 'e i nostri figli'], ['remember', 'remember', 'ricordano'], ['name', 'its name.', 'il suo nome.']],
  ] },
];
