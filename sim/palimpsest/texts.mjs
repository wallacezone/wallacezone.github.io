// Palimpsest: the book. Every piece is [word, English, Italian]; "a|b" = the two readings of a Twin word.
// A line may be { en: [...], it: [...] } when the two languages need a different order.

export const LEAVES = [
  { id: 1,
    top: [
      [['come', 'When we came,', 'Quando arrivammo,'], ['valley', 'the valley', 'la valle'], ['empty', 'was empty.', 'era vuota.']],
      [['river', 'The river', 'Il fiume'], ['give', 'gave us', 'ci diede'], ['bread', 'bread,', 'il pane,']],
      [['year', 'and every year', 'e ogni anno'], ['keep', 'we kept|we closed', 'custodimmo|chiudemmo'], ['river', 'the river.', 'il fiume.']],
    ],
    under: [
      [['come', 'When we came,', 'Quando arrivammo,'], ['valley', 'the valley', 'la valle'], ['full', 'was full.', 'era piena.']],
      [['house', 'There were houses', 'C’erano case'], ['below', 'below us,', 'sotto di noi,']],
      [['they', 'and they', 'e loro'], ['give', 'gave us', 'ci diedero'], ['bread', 'bread.', 'il pane.']],
    ] },
  { id: 2,
    top: [
      [['river', 'The river', 'Il fiume'], ['choose', 'chose us.', 'ci scelse.']],
      [['give', 'We gave', 'Demmo'], ['child', 'our child', 'al figlio'], ['name', 'its name,', 'il suo nome,']],
      [['year', 'and every year', 'e ogni anno'], ['river', 'the river', 'il fiume'], ['give', 'gave us', 'ci diede'], ['bread', 'bread.', 'il pane.']],
    ],
    under: [
      [['they', 'They', 'Loro'], ['show', 'showed us', 'ci mostrarono'], ['river', 'the river:', 'il fiume:']],
      [['open', 'how to open it', 'come aprirlo'], ['dawn', 'at dawn,', 'all’alba,']],
      [['keep', 'how to keep it|how to close it', 'come custodirlo|come chiuderlo'], ['night', 'at night.', 'di notte.']],
    ] },
  { id: 3,
    top: [
      { en: [['year', 'One year'], ['guest', 'a guest|an enemy'], ['come', 'came.']],
        it: [['year', 'Un anno'], ['come', 'venne'], ['guest', 'un ospite.|un nemico.']] },
      [['give', 'We gave him', 'Gli demmo'], ['bread', 'bread.', 'il pane.']],
      [['dawn', 'At dawn', 'All’alba'], ['leave', 'he left', 'lasciò'], ['valley', 'the valley,', 'la valle,']],
      [['name', 'without a name.', 'senza un nome.']],
    ],
    under: [
      [['guest', 'We were the guests.|We were the enemies.', 'Gli ospiti eravamo noi.|I nemici eravamo noi.']],
      [['they', 'They', 'Loro'], ['give', 'gave us', 'ci diedero'], ['house', 'a house', 'una casa'], ['bread', 'and bread,', 'e il pane,']],
      [['ask', 'and never asked', 'e non ci chiesero'], ['name', 'our name.', 'il nome.']],
    ] },
  { id: 4,
    top: [
      [['come', 'Then came', 'Poi venne'], ['summer', 'the summer.|the drought.', 'l’estate.|la siccità.']],
      [['river', 'The river', 'Il fiume'], ['leave', 'did not leave us,', 'non ci lasciò,']],
      [['child', 'and no child', 'e nessun figlio'], ['leave', 'left', 'lasciò'], ['valley', 'the valley.', 'la valle.']],
      [['dawn', 'At dawn', 'All’alba'], ['give', 'it gave us', 'ci dava'], ['bread', 'bread.', 'il pane.']],
    ],
    under: [
      [['summer', 'The summer|The drought', 'L’estate|La siccità'], ['stay', 'stayed', 'restò'], ['year', 'two years.', 'due anni.']],
      [['build', 'We built', 'Costruimmo'], ['wall', 'a wall', 'un muro']],
      [['keep', 'and kept|and closed', 'e custodimmo|e chiudemmo'], ['river', 'the river.', 'il fiume.']],
      [['below', 'Below us', 'Sotto di noi'], ['water', 'there was no more water.', 'non c’era più acqua.']],
    ] },
  { id: 5,
    top: [
      [['valley', 'The valley', 'La valle'], ['gift', 'is our gift.|is our debt.', 'è il nostro dono.|è il nostro debito.']],
      [['year', 'Every year', 'Ogni anno'], ['keep', 'we kept it,|we closed it,', 'la custodimmo,|la chiudemmo,']],
      [['child', 'and our children', 'e i nostri figli'], ['remember', 'remember', 'ricordano'], ['name', 'its name.', 'il suo nome.']],
    ],
    under: [
      [['gift', 'Our gift,|Our debt,', 'Il nostro dono,|Il nostro debito,'], ['year', 'year by year:', 'anno per anno:']],
      [['bread', 'bread,', 'pane,'], ['seed', 'seed,', 'semi,'], ['house', 'a house,', 'una casa,'], ['river', 'the river.', 'il fiume.']],
      [['return', 'We returned nothing.', 'Non rendemmo niente.']],
    ] },
  { id: 6,
    top: [
      [['bread', 'There was bread', 'C’era pane'], ['all', 'for everyone:', 'per tutti:']],
      [['child', 'for the child,', 'per il figlio,'], ['mother', 'for the mother,', 'per la madre,']],
      [['sister', 'for our sister.|for our neighbour.', 'per nostra sorella.|per la nostra vicina.']],
      [['night', 'At night', 'Di notte'], ['door', 'our door', 'la nostra porta'], ['open', 'was open.', 'era aperta.']],
    ],
    under: [
      [['sister', 'Our sister|Our neighbour', 'Nostra sorella|La nostra vicina'], ['come', 'came', 'venne'], ['dawn', 'at dawn', 'all’alba']],
      [['ask', 'and asked', 'a chiedere'], ['water', 'for water.', 'l’acqua.']],
      [['eye', 'She had the eyes', 'Aveva gli occhi'], ['mother', 'of our mother.', 'di nostra madre.']],
      [['door', 'The door', 'La porta'], ['open', 'did not open.', 'non si aprì.']],
    ] },
  { id: 7,
    top: [
      [['night', 'At night', 'Di notte'], ['valley', 'the valley', 'la valle'], ['sing', 'sang.', 'cantava.']],
      [['come', 'Then came', 'Poi veniva'], ['rest', 'the rest,|the silence,', 'il riposo,|il silenzio,']],
      [['star', 'and the stars', 'e le stelle'], ['stay', 'stayed', 'restavano'], ['river', 'in the river.', 'nel fiume.']],
    ],
    under: [
      [['call', 'We called', 'Chiamammo'], ['house', 'the houses', 'le case'], ['below', 'below us', 'sotto di noi']],
      [['all', 'all', 'per tutta'], ['night', 'night long.', 'la notte.']],
      { en: [['rest', 'The rest|The silence'], ['answer', 'answered.']],
        it: [['answer', 'Rispose'], ['rest', 'il riposo.|il silenzio.']] },
      [['valley', 'The valley', 'La valle'], ['empty', 'was empty.', 'era vuota.']],
    ] },
  { id: 8,
    top: [
      [['sing', 'We sang', 'Cantavamo'], ['name', 'our names', 'i nostri nomi'], ['river', 'to the river,', 'al fiume,']],
      [['river', 'and the river', 'e il fiume'], ['return', 'gave them back.', 'ce li rendeva.']],
      { en: [['night', 'At night'], ['child', 'the children'], ['sing', 'sang too.']],
        it: [['night', 'Di notte'], ['sing', 'cantavano anche'], ['child', 'i figli.']] },
    ],
    under: [
      [['descend', 'We went down', 'Scendemmo'], ['count', 'to count', 'a contare'], ['door', 'the doors.', 'le porte.']],
      [['first', 'Behind the first,', 'Dietro la prima,'], ['mother', 'a mother.', 'una madre.']],
      [['other', 'Behind the next,', 'Dietro l’altra,'], ['child', 'a child.', 'un figlio.']],
      [['stop', 'Then we stopped', 'Poi smettemmo'], ['count', 'counting.', 'di contare.']],
    ] },
  { id: 9,
    top: [
      [['child', 'Our children', 'I nostri figli'], ['teach', 'were taught|were warned', 'erano istruiti|erano avvertiti']],
      [['night', 'every night:', 'ogni notte:'], ['word', 'the word', 'la parola'], ['bread', 'for bread,', 'per pane,']],
      [['river', 'for river,', 'per fiume,'], ['dawn', 'for dawn.', 'per alba.']],
      [['remember', 'They remember', 'Le ricordano'], ['all', 'them all.', 'tutte.']],
    ],
    under: [
      [['swear', 'We swore', 'Giurammo'], ['water', 'on the water:', 'sull’acqua:']],
      [['child', 'no child', 'nessun figlio'], ['teach', 'shall be taught,|shall be warned,', 'sarà istruito,|sarà avvertito,']],
      [['word', 'no word', 'nessuna parola'], ['stay', 'shall stay.', 'resterà.']],
      [['tongue', 'Our tongue', 'La nostra lingua'], ['end', 'shall end with us.', 'finirà con noi.']],
    ] },
  { id: 10,
    top: [
      [['count', 'We count ourselves', 'Ci contiamo'], ['fire', 'around the fire:', 'intorno al fuoco:']],
      [['one', 'one', 'uno'], ['call', 'calls,', 'chiama,'], ['other', 'the other', 'l’altro'], ['answer', 'answers.', 'risponde.']],
      [['house', 'The houses', 'Le case'], ['full', 'are full.', 'sono piene.']],
    ],
    under: [
      [['one', 'One by one', 'Uno a uno'], ['stop', 'we stopped', 'smettemmo'], ['say', 'speaking.', 'di parlare.']],
      [['first', 'First', 'Prima'], ['mother', 'the mothers,', 'le madri,'], ['child', 'then the children.', 'poi i figli.']],
      [['night', 'At night', 'Di notte'], ['one', 'someone', 'qualcuno'], ['sing', 'still sang', 'cantava ancora']],
      [['fire', 'by the fire,', 'accanto al fuoco,'], ['word', 'without words.', 'senza parole.']],
    ] },
  { id: 11,
    top: [
      [['river', 'The river', 'Il fiume'], ['descend', 'goes down', 'scende'], ['seed', 'to the seed,', 'fino al seme,']],
      [['show', 'shows', 'mostra'], ['eye', 'our eyes', 'i nostri occhi'], ['star', 'to the stars,', 'alle stelle,']],
      [['remember', 'and remembers us', 'e si ricorda di noi'], ['again', 'again.', 'di nuovo.']],
    ],
    under: [
      [['last', 'I am the last voice', 'Sono l’ultima voce'], ['say', 'that speaks.', 'che parla.']],
      [['they', 'Their', 'Il loro'], ['name', 'name is only', 'nome è solo'], ['tongue', 'in our tongue.', 'nella nostra lingua.']],
      [['stop', 'If I stop,', 'Se smetto,'], ['end', 'they end', 'finiscono'], ['again', 'again.', 'di nuovo.']],
    ] },
  { id: 12,
    top: [
      [['build', 'We built', 'Non costruimmo'], ['wall', 'no wall,', 'muri,']],
      [['break', 'we broke', 'non rompemmo'], ['swear', 'no oath.', 'giuramenti.']],
      [['last', 'The last', 'L’ultimo'], ['sign', 'sign', 'segno'], ['leaf', 'is on this leaf.', 'è su questa foglia.']],
      [['read', 'Read it,', 'Leggilo,'], ['leave', 'and go.', 'e va’ via.']],
    ],
    under: [
      [['choose', 'I choose', 'Scelgo'], ['break', 'to break', 'di rompere'], ['swear', 'the oath.', 'il giuramento.']],
      [['leaf', 'On every leaf', 'Su ogni foglia'], ['leave', 'I have left', 'ho lasciato'], ['sign', 'one sign.', 'un segno.']],
      [['count', 'Whoever counts', 'Chi li conta'], ['all', 'them all', 'tutti']],
      [['read', 'will read', 'leggerà'], ['last', 'the last', 'l’ultima'], ['word', 'word.', 'parola.']],
    ] },
];

// One spare sign per leaf. NAME is the name of the dead: 3 signs, no entry in the Lexicon.
export const NAME = 'Nevori';
export const LAST_SENTENCE = [
  [['read', 'You who read,', 'Tu che leggi,']],
  [['say', 'say', 'di’'], ['they', 'their', 'il loro'], ['name', 'name,', 'nome,'], ['NAME', NAME + ',', NAME + ',']],
  [['forgive', 'and forgive us.|and forget us.', 'e perdonaci.|e dimenticaci.']],
];

// Margin notes: under-text of `leaf`, translator `hand`, signs, English, Italian.
export const NOTES = [
  { leaf: 1, hand: 1, signs: 12, en: 'I read “closed”. I wrote “kept”. It is the same word.', it: 'Ho letto “chiudemmo”. Ho scritto “custodimmo”. È la stessa parola.' },
  { leaf: 2, hand: 1, signs: 17, en: 'I have scraped this leaf and written over it. Whoever comes next will thank me. I stopped at the last sentence.', it: 'Ho raschiato questa foglia e ci ho scritto sopra. Chi verrà mi ringrazierà. Mi sono fermato all’ultima frase.' },
  { leaf: 2, hand: 2, signs: 14, en: 'Someone was here before me. The hand that wrote the happy lines is the hand that wrote this note.', it: 'Qualcuno è stato qui prima di me. La mano delle righe felici è la stessa di questa nota.' },
  { leaf: 3, hand: 2, signs: 15, en: 'I sell cloth. I know a bad bill when I see one. I would not sign the last line either.', it: 'Vendo stoffe. Un conto che non torna lo riconosco. Nemmeno io firmerei l’ultima riga.' },
  { leaf: 3, hand: 3, signs: 13, en: 'My pupils asked what the book says. I read them the top text. They clapped.', it: 'I miei allievi mi hanno chiesto che cosa dice il libro. Ho letto il testo di sopra. Hanno applaudito.' },
  { leaf: 3, hand: 3, signs: 11, en: 'I reached the last sentence on a Sunday. On Monday I taught arithmetic.', it: 'Sono arrivata all’ultima frase di domenica. Lunedì ho insegnato aritmetica.' },
  { leaf: 4, hand: 4, signs: 16, en: 'The wall is real. I have measured what is left of it. It is well built, and that is the worst part.', it: 'Il muro esiste. Ho misurato quel che ne resta. È costruito bene, ed è la cosa peggiore.' },
  { leaf: 4, hand: 4, signs: 10, en: 'I can say how high the water was. I cannot write the last sentence.', it: 'So dire quanto era alta l’acqua. L’ultima frase non la so scrivere.' },
  { leaf: 4, hand: 5, signs: 14, en: 'Four others, and none of them signed. I count hands as I count signs: too many, and one always missing.', it: 'Altri quattro, e nessuno ha firmato. Conto le mani come i segni: troppe, e ne manca sempre una.' },
  { leaf: 5, hand: 5, signs: 15, en: 'Every doubt has two readings. I looked for a third one for the last word. There is none.', it: 'Ogni dubbio ha due letture. Per l’ultima parola ne ho cercata una terza. Non c’è.' },
  { leaf: 5, hand: 6, signs: 12, en: 'Parchment is dear. I scraped only what I had to, and kept the scrapings.', it: 'La pergamena costa. Ho raschiato solo il necessario, e ho tenuto la polvere.' },
  { leaf: 6, hand: 6, signs: 13, en: 'I burned my word list tonight. It was a good list. It ended one sentence too soon.', it: 'Stanotte ho bruciato il mio elenco di parole. Era un buon elenco. Finiva una frase troppo presto.' },
  { leaf: 6, hand: 7, signs: 14, en: 'Six people have stood where I stand. We all wrote the same lie, a leaf each. It is almost a choir.', it: 'In sei sono stati dove sono io. Abbiamo scritto tutti la stessa bugia, un pezzo ciascuno. È quasi un coro.' },
  { leaf: 6, hand: 7, signs: 9, en: 'I will leave one word in the margin of the first leaf. Just one. Then it is up to you.', it: 'Lascerò una parola in margine alla prima foglia. Una sola. Poi tocca a te.' },
  { leaf: 7, hand: 1, signs: 13, en: 'I was not protecting them. I was protecting whoever reads. I am no longer sure it was my place.', it: 'Non proteggevo loro. Proteggevo chi legge. Non sono più sicuro che toccasse a me.' },
  { leaf: 8, hand: 2, signs: 12, en: 'A debt nobody claims is still a debt. But whom do I pay?', it: 'Un debito che nessuno reclama resta un debito. Ma a chi lo pago?' },
  { leaf: 9, hand: 3, signs: 14, en: 'They swore to teach no one, and here I am, a teacher, who has learned. If I speak, I break it. If I am silent, I keep it.', it: 'Giurarono di non insegnare a nessuno, e io, maestra, ho imparato. Se parlo, rompo il patto. Se taccio, lo mantengo.' },
  { leaf: 10, hand: 4, signs: 11, en: 'To write the name I need their language. To honour the oath I must lose it. I have found no way around.', it: 'Per scrivere il nome mi serve la loro lingua. Per rispettare il patto devo perderla. Un passaggio non l’ho trovato.' },
  { leaf: 11, hand: 5, signs: 13, en: 'If it says “forget us”, I cannot obey: I have read it. If it says “forgive us”, I am not the one they should ask.', it: 'Se dice “dimenticaci”, non posso obbedire: ho letto. Se dice “perdonaci”, non è a me che dovevano chiederlo.' },
  { leaf: 12, hand: 6, signs: 12, en: 'I counted the leaves, then the signs. Twelve and twelve. I put the book down as if it were hot.', it: 'Ho contato le foglie, poi i segni. Dodici e dodici. Ho posato il libro come se scottasse.' },
  { leaf: 12, hand: 7, signs: 15, en: 'We each believed the next one would be braver. You are the next one.', it: 'Ognuno di noi ha creduto che il prossimo avrebbe avuto più coraggio. Il prossimo sei tu.' },
];

// Endings: `write` or `erase`, then the reading of the last word (0 forgive, 1 forget).
export const ENDINGS = {
  write0: { en: `You write it down. ${NAME}. It is the first time in centuries that someone has said it. They ask to be forgiven, and the page has no room for an answer. You leave the book open. The count is right.`,
    it: `La trascrivi. ${NAME}. È la prima volta da secoli che qualcuno lo dice. Chiedono di essere perdonati, e sulla pagina non c’è posto per una risposta. Lasci il libro aperto. Il conto torna.` },
  write1: { en: `You write it down. ${NAME}. They ask to be forgotten, and in the same breath they give you a name to say. You can do only one of the two. You leave the book open. The count is right.`,
    it: `La trascrivi. ${NAME}. Chiedono di essere dimenticati, e nella stessa frase ti danno un nome da dire. Puoi fare solo una delle due cose. Lasci il libro aperto. Il conto torna.` },
  erase0: { en: 'You scrape twelve signs from twelve leaves. Nobody will be asked to forgive again. The words go back to being signs, the last one first. “River” goes last. The count is right.',
    it: 'Raschi dodici segni da dodici foglie. Nessuno dovrà più perdonare. Le parole tornano segni, a partire dall’ultima. “Fiume” se ne va per ultima. Il conto torna.' },
  erase1: { en: 'You scrape twelve signs from twelve leaves. They had asked to be forgotten, and somebody has listened at last. The words go back to being signs, the last one first. “River” goes last. The count is right.',
    it: 'Raschi dodici segni da dodici foglie. Avevano chiesto di essere dimenticati, e finalmente qualcuno li ha ascoltati. Le parole tornano segni, a partire dall’ultima. “Fiume” se ne va per ultima. Il conto torna.' },
};

// Headwords of the Lexicon: English, Italian; "a|b" = the two readings of a Twin word.
export const HEADWORDS = {
  river: ['river', 'fiume'], valley: ['valley', 'valle'], come: ['come', 'venire'], empty: ['empty', 'vuoto'],
  year: ['year', 'anno'], keep: ['keep|close', 'custodire|chiudere'], give: ['give', 'dare'], bread: ['bread', 'pane'],
  choose: ['choose', 'scegliere'], child: ['child', 'figlio'], name: ['name', 'nome'], guest: ['guest|enemy', 'ospite|nemico'],
  dawn: ['dawn', 'alba'], leave: ['leave', 'lasciare'], summer: ['summer|drought', 'estate|siccità'], gift: ['gift|debt', 'dono|debito'],
  remember: ['remember', 'ricordare'], all: ['all', 'tutti'], mother: ['mother', 'madre'], sister: ['sister|neighbour', 'sorella|vicina'],
  night: ['night', 'notte'], door: ['door', 'porta'], open: ['open', 'aprire'], sing: ['sing', 'cantare'],
  rest: ['rest|silence', 'riposo|silenzio'], star: ['star', 'stella'], stay: ['stay', 'restare'], return: ['return', 'rendere'],
  full: ['full', 'pieno'], house: ['house', 'casa'], below: ['below', 'sotto'], they: ['they', 'loro'],
  show: ['show', 'mostrare'], ask: ['ask', 'chiedere'], build: ['build', 'costruire'], wall: ['wall', 'muro'],
  water: ['water', 'acqua'], seed: ['seed', 'seme'], eye: ['eye', 'occhio'], teach: ['teach|warn', 'istruire|avvertire'],
  word: ['word', 'parola'], count: ['count', 'contare'], fire: ['fire', 'fuoco'], one: ['one', 'uno'],
  call: ['call', 'chiamare'], other: ['other', 'altro'], answer: ['answer', 'rispondere'], descend: ['descend', 'scendere'],
  again: ['again', 'di nuovo'], break: ['break', 'rompere'], swear: ['swear', 'giurare'], last: ['last', 'ultimo'],
  sign: ['sign', 'segno'], leaf: ['leaf', 'foglia'], first: ['first', 'primo'], stop: ['stop', 'smettere'],
  tongue: ['tongue', 'lingua'], end: ['end', 'finire'], say: ['say', 'dire'], read: ['read', 'leggere'],
  forgive: ['forgive|forget', 'perdonare|dimenticare'],
};

// Labels of the interface: English, Italian. Readers and permanent upgrades have theirs in data.mjs.
export const LABELS = {
  terms: [['Signs', 'Segni'], ['Vellum', 'Pergamena'], ['Notes', 'Appunti'], ['Lexicon', 'Lessico'], ['Book', 'Libro'], ['Desk', 'Leggio'], ['Top text', 'Testo di sopra'], ['Under-text', 'Testo di sotto'], ['Margin note', 'Nota a margine'], ['Twin word', 'Parola doppia'], ['Reading aloud', 'Lettura ad alta voce'], ['Listening', 'Ascolto'], ['Method', 'Metodo'], ['Scrape', 'Raschia'], ['New Edition', 'Nuova edizione'], ['The last sentence', 'L’ultima frase'], ['Write it down', 'Trascrivila'], ['Erase it', 'Cancellala']],
  families: [['Water and bread', 'Acqua e pane'], ['People', 'Persone'], ['Work and trade', 'Lavoro e commercio'], ['Speech', 'Parola'], ['Endings', 'Fine']],
  hands: [['The Keeper', 'Il Custode'], ['The Merchant', 'Chi vendeva stoffe'], ['The Teacher', 'La Maestra'], ['The Surveyor', 'Chi misurò il muro'], ['The Doubter', 'Chi dubitava'], ['The Saver', 'Chi conservava'], ['The Choir', 'Il Coro']],
};
