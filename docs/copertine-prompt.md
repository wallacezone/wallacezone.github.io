# Prompt delle copertine (Gemini)

Le copertine della home sono generate con Gemini, un'immagine per richiesta. Ogni prompt è il **blocco di stile** qui sotto, uguale per tutte, più la proporzione e il soggetto della pagina. Per una pagina nuova cambia solo queste due righe. Poi converti l'immagine come spiega CLAUDE.md, nella sezione "Copertine".

## Blocco di stile

```
Crea un'immagine di copertina per un articolo di un blog personale.
Stile: fotografia editoriale realistica, luce naturale laterale, contrasto forte tra luci e ombre, profondità di campo ridotta, composizione semplice con un solo soggetto chiaro e spazio vuoto intorno. Deve funzionare bene anche convertita in bianco e nero.
Vincoli: nessun testo, lettera, numero leggibile, logo o marchio nell'immagine. Nessuna persona reale o riconoscibile, nessun volto in primo piano. Niente stile cartoon, 3D lucido o illustrazione vettoriale.
Proporzione: [PROPORZIONE].
Soggetto: [SOGGETTO]
```

## Soggetti usati

| Pagina | Proporzione | Soggetto |
|---|---|---|
| `guida-fire/` | 4:3 | Una sedia di legno vuota accanto a una finestra aperta, al mattino presto; sullo schienale una giacca da lavoro lasciata appesa, sul davanzale una tazza di caffè e un mazzo di chiavi; fuori, sfocata, una strada di campagna che si perde tra le colline. |
| `orogeny` (gioco, in un altro repository) | 4:3 | Una scogliera a picco sul mare, con gli strati di roccia ben visibili, chiari e scuri, piegati ad arco dalla pressione; in basso l'acqua calma e un velo di nebbia, dietro solo cielo vuoto. |
| `big_short.html` | 3:4 | Una villetta americana di periferia con il cartello di vendita piantato nel prato, vista al crepuscolo; sullo sfondo, sfocati, i grattacieli di un distretto finanziario. |
| `poltrona_per_due.html` | 4:3 | Un bicchiere di succo d'arancia ghiacciato su un vecchio banco di legno, circondato da foglietti di carta stropicciati e sparsi, e un'arancia tagliata a metà; sullo sfondo, sfocata, una grande sala vuota di borsa degli anni Ottanta. |
| `guida_diritti_medico_genitore.html` | 16:9 | Le mani di un medico in camice, con lo stetoscopio al collo, che tengono delicatamente la manina di un neonato; corridoio d'ospedale sfocato sullo sfondo. |
| `equally_weighted.html` | 16:9 | Un mappamondo d'epoca su una scrivania di legno scuro, ruotato verso le Americhe, con un taccuino aperto e una penna accanto; luce da una finestra laterale. |
| `etf_vs_fondi.html` | 1:1 | Due bussole identiche affiancate su un tavolo: una ferma e ordinata, l'altra con l'ago che oscilla; sfondo scuro e uniforme. |
| `vantaggi-fkt.html` | 4:5 | Le mani di un fisioterapista che sostengono e guidano il ginocchio piegato di un paziente sdraiato su un lettino; si vedono solo mani e gamba. |
| `stagionalita.html` | 4:3 | Una cassetta di legno da mercato piena di radicchio rosso di Treviso, arance e cavoli, vista dall'alto su un banco di pietra. |
| `fan_fact.html` | 1:1 | Una vecchia lente d'ingrandimento posata su una pila di libri e almanacchi consumati, in una stanza in penombra con un unico raggio di luce. |
| `japan-tracker.html` | 4:5 | Una strada stretta di un quartiere tradizionale giapponese al tramonto, con lanterne di carta accese e una pagoda sullo sfondo, senza insegne leggibili. |
