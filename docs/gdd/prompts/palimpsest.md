# Palimpsest: prompt per la sessione

Lavora come un game designer esperto di incremental/idle game che bilancia l'economia con simulazioni. Progettiamo da zero **Palimpsest**, un incremental game per browser (HTML/JS). In questa sessione non scriviamo il gioco: produciamo un Game Design Document (GDD) così preciso che un agente, in una sessione successiva, possa implementarlo senza inventare numeri, regole o stati.

La fase 1 (concept) è già fatta e approvata: la trovi qui sotto. **Parti dalla fase 2.**

## Concept approvato

- **Tema:** un manoscritto in una lingua che nessuno legge più.
- **Chi sei:** chi lo decifra, prima da solo e poi con uno scriptorium.
- **Risorsa principale:** i segni letti.
- **Gimmick, il Lessico:** ogni parola decifrata si traduce in tutte le pagine in cui compare e dà un bonus legato al suo significato. Alcune parole hanno due letture possibili: il giocatore ne sceglie una, e più avanti scopre se reggeva.
- **Indizio nei numeri:** il conteggio dei segni di una pagina non torna mai, perché sotto c'è un altro testo.
- **Storia, un colpo di scena per ogni prestige:**
  1. Il giocatore raschia la pagina e sotto trova un testo che dice il contrario.
  2. Le note a margine sono di chi ha tradotto prima di lui, e ognuno si è fermato allo stesso punto.
  3. Il giocatore scopre perché, e sceglie se trascrivere l'ultima frase o cancellarla.
- **Perché funziona:** il testo che diventa leggibile è la barra di avanzamento.
- **Rischi principali:** dipende dalla qualità della scrittura, va scritto in due lingue e su telefono c'è molto da leggere.
- **Giochi vicini**, visti solo nei risultati di ricerca: Entropy (https://crowcawnut.itch.io/entropy) e The Arcane Tome (https://tarunia-game-hub.itch.io/the-arcane-tome). Controlla in cosa Palimpsest è diverso.

## Regole della storia

Buona parte dell'interesse di un incremental sta nella voglia di scoprire cosa viene dopo, quindi la storia fa parte del sistema di gioco.

- Una domanda è aperta entro i primi 3 minuti.
- L'indizio principale è nei numeri: si vede dall'inizio e acquista senso solo dopo.
- Ogni prestige risponde a una domanda e ne apre una più grande.
- Ogni novità si intravede prima di poterla raggiungere.
- La storia non blocca mai la produzione, non si perde con un reset, si può rileggere e ha un finale vero.
- Nella fase 2 scrivi la verità completa della storia, il registro degli indizi (quando si vedono, quando si spiegano) e il conteggio dei testi. Aggiungi soglie pass/fail anche per la storia: il tempo massimo online senza un testo nuovo e la quota di check dell'idle che ne trovano uno.

## Problemi da risolvere nella fase 2

- **La lettura "sbagliata".** Il giocatore non può sapere quale delle due letture reggerà, quindi una lettura smentita non deve punirlo. Ogni lettura ha un vantaggio diverso e reale, e la smentita cambia la storia, non toglie progresso.
- **Due lingue.** Le stesse parole devono funzionare in italiano e in inglese nonostante generi, plurali e verbi. Scegli come costruire i testi e provalo su almeno una pagina completa nelle due lingue.
- **Lettura su telefono.** Fissa la lunghezza massima di una pagina e come si vede una parola appena tradotta.
- **Rapporto attivo/idle nei primi minuti.** All'inizio i click sono quasi tutta la produzione, quindi il rapporto 1,5–3 non ha senso: proponi da che minuto misurarlo.
- **Scelte che sono solo un ordine.** Se il gimmick prima o poi sblocca tutto e tutto resta attivo, non c'è una scelta vera. Prevedi un limite a ciò che è attivo nello stesso momento.
- **Ritorno al picco.** Le notti offline falsano la misura: definisci se conti il tempo trascorso o quello online, e riporta entrambi.

## Cosa non ripetere

Il gioco deve distinguersi per meccaniche, non solo per tema, da questi progetti dello stesso autore:
- **Orogeny** (https://github.com/wallacezone/orogeny, pubblico): strati seppelliti in ordine, bonus tra strati vicini, una piena che si carica con i click, il clima che cambia a ogni run.
- **Before Dawn:** un faro puntato su un luogo alla volta, un ago da riportare in centro per produrre di più, pochi luoghi tenuti accesi a ogni run, una quota di produzione assorbita da un contatore senza nome.
- **Night Exchange:** poche linee telefoniche da tenere aperte, con un bonus che cresce finché non le chiudi, e un contatore di chiamate in attesa che si svuota nel finale.

Il GDD di Before Dawn è un buon esempio di formato e di livello di dettaglio. Usalo per la struttura, non per i numeri o le meccaniche:
`git fetch origin claude/great-tesla-39m256 && git show FETCH_HEAD:docs/gdd/before-dawn.md`

Se il branch non c'è più, cercalo in `docs/gdd/` su `main`.

## Vincoli di design

- Piattaforma: browser, desktop-first, ma anche mobile friendly.
- Durata: il giocatore attivo lo completa in 1–2 settimane, con 2–3 livelli di prestige.
- Ritmo: attivo all'inizio (click, acquisti frequenti), poi sempre più idle, con progresso offline. A parità di stato, la produzione al secondo di chi gioca attivamente deve essere 1,5–3 volte quella di chi è idle: proponi il valore e motivalo.
- Nessuna monetizzazione: il design punta solo a divertimento e ritmo.
- Niente cloni di giochi esistenti.
- Testi del gioco in italiano e in inglese.

## Profili di giocatore (sono anche i bot della simulazione)

- **Attivo:** circa 3 ore online al giorno in più sessioni. Gioca in modo plausibile ma non ottimale: compra ciò che può permettersi e risparmia poco.
- **Ottimizzatore:** stessi orari, ma sceglie sempre il payback minimo (costo / aumento di produzione) e il momento migliore per il prestige.
- **Idle:** 10 minuti iniziali, poi un check di circa 2 minuti ogni 8 ore.

Fissa nella fase 2 orari, click al secondo e regole d'acquisto. Se due bot si comportano allo stesso modo, correggi le regole.

## Definizioni

- **Tempo al prossimo acquisto:** intervallo tra due acquisti effettivi del bot mentre è online.
- **Picco:** la produzione massima raggiunta nella run precedente, misurata per ogni strato di prestige.
- **Decisione significativa:** un prestige conveniente, una nuova scelta sbloccata, oppure acquisti che aumentano la produzione di almeno il 10%.

## Fonti

Per le formule parti da queste fonti, aprendole davvero:
- "The Math of Idle Games" di Anthony Pecorella. Le tre parti si aprivano a questi indirizzi il 25 dicembre 2026:
  - https://www.gamedeveloper.com/design/the-math-of-idle-games-part-i
  - https://www.gamedeveloper.com/game-platforms/the-math-of-idle-games-part-ii
  - https://www.gamedeveloper.com/design/the-math-of-idle-games-part-iii
- Il codice sorgente di almeno un incremental open source, per le costanti. Quello di Kittens Game è raggiungibile, per esempio https://raw.githubusercontent.com/nuclear-unicorn/kittensgame/master/js/buildings.js

Per ogni fonte indica se l'hai letta in questa sessione o se la citi a memoria; ciò che citi a memoria va segnato come da verificare. Non usare classifiche o recensioni come base per i numeri. Prendi formule e ordini di grandezza, non contenuti.

## Come lavorare: a fasi con checkpoint

Alla fine di ogni fase fermati, riassumi in italiano cosa hai deciso e perché, e aspetta la mia conferma.

2. **Curva di ritmo e core loop.** Prima di scrivere formule o codice, fissa per ogni profilo il tempo al prossimo acquisto e i tempi di sblocco (primi 10 minuti, ora 1, giorno 1, fine di ogni prestige) e le soglie pass/fail. Poi definisci risorse, generatori, upgrade, regole del gimmick, cosa fa il giocatore in ogni fase e come avviene il passaggio da attivo a idle. Degli strati di prestige bastano nome, ruolo e tempi obiettivo.
3. **Economia.** Scegli formule che producono quella curva. Costi geometrici base·r^n con r motivato, acquisto in blocco in forma chiusa, moltiplicatori a soglia, valori iniziali, tabella completa di unità e upgrade. Definisci il modello a tick (passo fisso) e il progresso offline (metodo di calcolo, efficienza, limite massimo). Scrivi subito le formule in un modulo puro in `sim/palimpsest/`, riutilizzabile nel gioco, e usa una simulazione preliminare per verificare la prima run.
4. **Progressione e prestige.** Per ognuno dei 2–3 strati indica quando si sblocca, cosa resetta, valuta e formula (sublineare, motivata), cosa aggiunge di nuovo oltre alla velocità, e di quanto accelera la run successiva. Dai numeri concreti al gimmick. Includi milestone, sblocchi, condizione di fine gioco e almeno un punto per strato in cui il giocatore sceglie tra alternative con trade-off reali. Stima il numero massimo raggiungibile e indica se serve una libreria per numeri oltre 1e308.
5. **Simulazione completa** (JavaScript/TypeScript, Node). Estendi il modulo a tutto il gioco. Simula i tre profili più almeno una strategia alternativa per ogni scelta importante, per individuare strategie dominanti. Usa tick fisso e, se c'è casualità, seed fisso. Produci CSV con le serie temporali (risorse, produzione, tempo al prossimo acquisto, eventi) e grafici o tabelle in scala logaritmica. Aggiungi test che confrontano la forma chiusa con la somma in loop e l'offline analitico con quello simulato. Esegui un'analisi di sensitività ±20% sui parametri chiave.
6. **Revisione finale.** Rileggi il GDD contro i criteri, verifica che ogni numero del documento coincida con l'output della simulazione e segnala cosa resta aperto.

Se una soglia non passa, correggi prima i parametri e poi il design (es. nuovi acquisti o sblocchi). Dopo la fase 2 le soglie cambiano solo con la mia conferma: se una resta irraggiungibile, mostrami i dati e proponi le alternative.

## Output

- GDD in inglese in `docs/gdd/palimpsest.md`, con le formule in forma esplicita e tutte le costanti in una tabella unica.
- Simulazione in `sim/palimpsest/`, codice in inglese, rigenerabile con un solo comando documentato. Altre sessioni lavorano agli altri giochi: scrivi solo in questi due percorsi.
- `sim/` non va pubblicata sul sito: se manca, aggiungila a `exclude` in `_config.yml`.
- I messaggi a me in italiano.

## Criteri di "fatto bene" (verificati dallo script con esito pass/fail dove misurabili)

Nella fase 2 puoi proporre valori diversi da questi, motivandoli:
- **Tempo:** il giocatore attivo completa il gioco in 7–14 giorni simulati. Per ottimizzatore e idle proponi tu un obiettivo.
- **Nessun muro o fase morta:** nei primi 10 minuti il tempo al prossimo acquisto resta sotto 30 s; dopo, chi è online non resta mai più di 10 minuti senza acquisti, salvo quando può fare prestige; l'idle trova almeno una decisione significativa a ogni check. Segnala i punti vicini al limite.
- **Nessun clic a vuoto:** riporta anche quanti acquisti al minuto servono nei primi 10 minuti. Se sono così tanti da diventare meccanici, riducili o introduci prima l'acquisto in blocco.
- **Prestige:** dopo ogni reset, attivo e ottimizzatore tornano al picco in non più di 1/3 del tempo. Per l'idle riporta il dato senza giudicarlo, perché i check ogni 8 ore lo falsano.
- **Formule e numeri:** ogni sistema, gimmick compreso, ha formule e valori concreti; nessun "da bilanciare" nel GDD finale.
- **Scelte significative:** le strategie alternative finiscono entro il 15% l'una dall'altra, oppure ognuna vince in un contesto documentato. Se una domina sempre, la scelta va riprogettata.
- **Robustezza:** con ±20% sui parametri chiave le soglie reggono, o il GDD indica quali parametri sono critici e il loro intervallo sicuro.

Chiudi il GDD con una sezione "Limits and playtest hypotheses". La simulazione verifica la matematica, non il divertimento: elenca ciò che va provato con giocatori veri, dichiara le incertezze e dove le costanti scelte escono dagli intervalli tipici del genere.
