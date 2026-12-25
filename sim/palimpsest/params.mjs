// The constants that the sensitivity analysis moves.
import { C, READERS, METHODS, FAMILIES, VELLUM_SHOP, NOTES_SHOP } from './data.mjs';

const field = (o, k) => [() => o[k], v => { o[k] = v; }];
const above1 = (o, k) => [() => o[k] - 1, v => { o[k] = 1 + v; }];
const below1 = (o, k) => [() => 1 - o[k], v => { o[k] = 1 - v; }];
const scale = (get, put) => { const v = get(); return [() => 1, f => put(v.map(x => x * f))]; };
const stage = i => { const x = C.WORD_STAGES[i], n = x.texts; return above1(x, 'a'); };

// name: [read, write]. A bonus varies in the part above 1, a discount in the part below 1.
export const FIRST_RUN = {
  ...Object.fromEntries(['WORD_BASE', 'WORD_CTX', 'UPGRADE_COST', 'READ_MULT', 'READ_CAP', 'LEGIBLE_EXP', 'TRACE_VALUE'].map(k => [k, field(C, k)])),
  ...Object.fromEntries(['READER_R', 'WORD_A', 'WORD_B'].map(k => [`${k} - 1`, above1(C, k)])),
  ...Object.fromEntries(READERS.slice(0, 6).flatMap(r => [[`${r.id} price`, field(r, 'cost')], [`${r.id} output`, field(r, 'out')]])),
  'method strength': [() => METHODS[0].per, v => METHODS.forEach(m => { m.per = v; })],
  'water bonus - 1': above1(FAMILIES.water, 'mult'),
};
const late = k => scale(() => READERS.slice(6).map(r => r[k]), v => v.forEach((x, i) => { READERS[6 + i][k] = x; }));
export const WHOLE_GAME = {
  'READER_R - 1': above1(C, 'READER_R'),
  'Prices of readers 7-10': late('cost'), 'Output of readers 7-10': late('out'),
  READ_MULT: field(C, 'READ_MULT'), LEGIBLE_EXP: field(C, 'LEGIBLE_EXP'), UNDER_WEIGHT: field(C, 'UNDER_WEIGHT'),
  'Water bonus - 1': above1(FAMILIES.water, 'mult'), 'People bonus - 1': above1(FAMILIES.people, 'mult'), '1 - Work': below1(FAMILIES.work, 'mult'),
  'Full weight of the families': scale(() => Object.values(FAMILIES).map(f => f.soft), v => Object.values(FAMILIES).forEach((f, i) => { f.soft = v[i]; })),
  'Text ladder, stage 1, a - 1': stage(0), 'Text ladder, stage 2, a - 1': stage(1), 'Text ladder, stage 3, a - 1': stage(2), 'Text ladder, stage 4, a - 1': stage(3),
  '1 - HEARD': below1(C, 'HEARD'), HEARD_TURN: field(C, 'HEARD_TURN'), HEARD_QUIET: field(C, 'HEARD_QUIET'),
  'TEXT_BONUS - 1': above1(C, 'TEXT_BONUS'), 'LEAF_BONUS - 1': above1(C, 'LEAF_BONUS'),
  VELLUM_K: field(C, 'VELLUM_K'), VELLUM_EXP: field(C, 'VELLUM_EXP'), VELLUM_BONUS: field(C, 'VELLUM_BONUS'),
  VELLUM_BASE: scale(() => C.VELLUM_BASE, v => { C.VELLUM_BASE = v; }), 'SCRAPE_MIN - 1': above1(C, 'SCRAPE_MIN'), SCRAPE_SHEETS: field(C, 'SCRAPE_SHEETS'),
  NOTE_K: scale(() => C.NOTE_K, v => { C.NOTE_K = v; }), NOTE_EXP: field(C, 'NOTE_EXP'),
  'Quills - 1': above1(VELLUM_SHOP.quills, 'mult'), '1 - Glosses': below1(VELLUM_SHOP.glosses, 'mult'), 'Catalogue - 1': above1(NOTES_SHOP.catalogue, 'mult'), '1 - Glossary': below1(NOTES_SHOP.glossary, 'mult'),
  MOVE_SECONDS: field(C, 'MOVE_SECONDS'), AUTO_SHARE: field(C, 'AUTO_SHARE'),
};
