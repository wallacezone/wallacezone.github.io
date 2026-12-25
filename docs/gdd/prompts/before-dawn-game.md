# Before Dawn: prompt per sviluppare il gioco

Lavora come uno sviluppatore di giochi per browser, attento a interfaccia, testi e accessibilità. Sviluppa **Before Dawn**, un incremental game già progettato e bilanciato: in questa sessione scriviamo il gioco, non lo riprogettiamo.

## Da dove partire

Il progetto è sul ramo `claude/great-tesla-39m256` di `wallacezone/wallacezone.github.io` e non è ancora in `main`: parti da quel ramo.

1. Leggi per intero `docs/gdd/before-dawn.md`. È la fonte di ogni regola, numero e stato. Le sezioni più utili sono:
   - 1 e 10.6 per la storia;
   - 5, 7 e 8 per il gioco e le piattaforme;
   - 12 per le costanti;
   - 13 per stati, azioni e salvataggio;
   - 16 per i limiti.
2. Leggi `CLAUDE.md`.
3. Usa `sim/before-dawn/config.mjs` ed `economy.mjs` così come sono: contengono già tutte le regole. La pagina disegna lo stato, chiama le azioni e tiene il tempo.

## Regole

- **Non cambiare i numeri.** Se una regola manca o sembra sbagliata, fermati e chiedi. Se un numero va cambiato, si cambia in `config.mjs` e si rilancia la simulazione completa (`node sim/before-dawn/run.mjs`): i controlli devono restare tutti superati.
- **Un solo modulo.** `sim/` non viene pubblicata dal sito, quindi il gioco non può importare da lì. Sposta `config.mjs` ed `economy.mjs` nella cartella pubblica del gioco, `before-dawn/`, e fai puntare lì la simulazione e i test. Non tenerne due copie. Aggiorna anche i percorsi citati nel GDD.
- **Tecnica:** HTML, CSS e moduli JavaScript senza framework, npm, build o dipendenze esterne. Solo font di sistema. Deve funzionare su GitHub Pages così com'è.
- **Stile:** il gioco è scuro fino al finale, mentre il sito è solo chiaro. Tieni quindi il suo stile in un foglio separato dentro `before-dawn/` e proponimi la riga da aggiungere a `CLAUDE.md` per questa eccezione.
- **Accessibilità WCAG 2.2 AA:** tastiera, focus visibile, contrasto di almeno 4,5:1, `prefers-reduced-motion`. Un lettore di schermo non deve leggere i contatori a ogni aggiornamento.
- **Storia:** i frammenti arrivano solo da `tell`, in una scheda laterale, e restano nel Registro. Non aprono mai una finestra sopra il gioco. Nessuna spiegazione deve arrivare prima del momento previsto dal registro degli indizi (1.2).
- **Lingue:** italiano e inglese, con una tabella di testi per lingua. Le due tabelle hanno le stesse chiavi, controllate da un test.

## Cosa non deve sfuggire

La simulazione ha trovato tre punti che dipendono dall'interfaccia:

- **Negli atti 2 e 3 comprare spesso non serve.** Il giocatore deve capirlo: metti Max in evidenza e non far lampeggiare ogni acquisto possibile.
- **I reset devono spiegarsi da soli.** Prima della conferma mostra cosa si perde, cosa resta e il nuovo moltiplicatore. Il secondo cambio di rotta riduce il bonus a circa un ottavo: va detto prima.
- **Chi gioca 3 ore di fila può restare senza novità.** Mostra quanto manca al prossimo Blackout possibile e al prossimo luogo, così si capisce che si può uscire.

## Come lavorare: a fasi con checkpoint

Alla fine di ogni fase fermati, riassumi in italiano cosa hai fatto, mandami le schermate a 375 e 1440 px e aspetta la mia conferma.

1. **Primi 10 minuti giocabili:** manovella, prime fonti, contatore, ago, Fascio, primo luogo, salvataggio e ritorno dopo un'assenza. Testi definitivi di questa parte, nelle due lingue. È la parte da far provare per prima a qualcuno.
2. **Atto 1 completo:** tutti i luoghi, i miglioramenti, il Registro e il primo Blackout con Luci accese e promesse.
3. **Atti 2 e 3 e finale:** residenti che comprano, cambi di rotta, rotte, leva dei motori, Orizzonte e due finali.
4. **Testi:** tutti i 142 frammenti nelle due lingue, secondo le sezioni 1.3 e 10.6. Prima dammi un campione di 10 frammenti da approvare.
5. **Rifinitura e pubblicazione:** telefono, accessibilità, prestazioni, esportazione del salvataggio, voce e copertina nella home secondo `CLAUDE.md`.

## Verifiche

- `node --test` sui test dell'economia, più test nuovi per salvataggio, ritorno dopo un'assenza e chiavi delle due lingue.
- **Confronto con la simulazione:** guida la pagina vera con il comportamento del bot Attivo e un orologio accelerato. I tempi dei primi 10 minuti devono rientrare nelle finestre della sezione 3.2, e la Luce guadagnata deve coincidere con quella del modulo.
- **Salvataggi:** ricaricare la pagina non deve far perdere né regalare Luce. Prova anche un'assenza oltre le 24 ore e l'orologio spostato indietro.
- **Prova nel browser:** nessun errore in console e nessuno scroll orizzontale a 375, 1024 e 1440 px.
- Una modalità di prova per accelerare il tempo può esistere solo in locale, mai nella versione pubblicata.

Per ogni fase dimmi con precisione cosa hai verificato e cosa no. Codice e nomi in inglese, messaggi per me in italiano.
