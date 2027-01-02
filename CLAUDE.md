# wallacezone.github.io

**Wallace Zone** è un sito personale pubblicato con GitHub Pages: una raccolta di guide, strumenti e piccoli giochi. Tutto il sito ha lo stile **Quotidiano**, quello di un giornale finanziario:
- carta salmone, testo serif (Charter/Georgia), etichette in sans di sistema;
- testata con il nome "Wallace Zone" in grande e il doppio filetto;
- la home è una prima pagina: l'articolo più recente in apertura, gli altri su colonne divise da filetti, con copertina in bianco e nero;
- categorie in bordeaux maiuscolo, filetti neri sopra ogni articolo;
- solo font di sistema, solo tema chiaro.

## Regole fisse

- Usa solo HTML e CSS statici: niente framework, npm o build, e JS solo se indispensabile. Il sito deve funzionare su GitHub Pages così com'è.
- GitHub Pages passa il sito a Jekyll. Le pagine **non** hanno front matter (`---`) e devono restare così, altrimenti Jekyll le elabora con Liquid. `_config.yml` serve solo a escludere i file di lavoro dalla pubblicazione. I file che iniziano con `_` (es. `_template.html`) non vengono pubblicati.
- Tutto lo stile sta in tre fogli: [`assets/style.css`](assets/style.css) per la home e le pagine nate da `_template.html`, [`assets/articolo.css`](assets/articolo.css) per le guide lunghe (vedi "Guide lunghe"), [`assets/nota-ai.css`](assets/nota-ai.css) solo per la nota sull'AI (vedi "Nota sull'AI"). Non aggiungere `<style>`, attributi `style=""` o classi nuove alle pagine. Se un componente manca, aggiungilo al CSS giusto e documentalo qui.
- Non toccare foto, nome, sottotitolo e titoli delle pagine esistenti. Il nome in alto nella home e nel modello è "Wallace Zone".
- Solo font di sistema (le pile sono nei token `--font-*`): niente font web, niente CDN e nessuna dipendenza esterna nuova.
- Il sito ha solo il tema chiaro: niente blocchi `prefers-color-scheme: dark`, e `<meta name="color-scheme" content="light">` nelle pagine.
- Accessibilità WCAG 2.2 AA:
  - `lang="it"` e `alt` sulle immagini;
  - contrasto del testo ≥ 4.5:1;
  - intestazioni in ordine (h1 → h2 → h3);
  - skip link come primo elemento del `body`;
  - le copertine sono decorative (`alt=""`): il titolo dell'articolo è il link;
  - ogni movimento si spegne con `prefers-reduced-motion`.
- Le pagine storiche (Tailwind via CDN) non usano ancora il foglio di stile. Si possono migrare una alla volta: si toglie Tailwind e si rifà il markup partendo da `_template.html`.

## Token (`:root` in assets/style.css, gli stessi di assets/articolo.css)

| Token | Uso |
|---|---|
| `--paper` | Carta salmone, fondo di tutte le pagine |
| `--paper-deep`, `--card` | Fondo dei riquadri e del menu aperto |
| `--ink` | Testo, filetti neri, bottoni |
| `--ink-soft` | Testo secondario: data, note, link "indietro" |
| `--accent` | Bordeaux: categorie, voce attiva del menu, "Leggi →", focus |
| `--rule` | Filetti chiari tra le colonne e nei menu (decorativi) |
| `--font-text`, `--font-display`, `--font-sans` | Testo (Charter), titoli (Georgia), etichette e meta (sans di sistema) |
| `--measure` | Larghezza di lettura delle pagine dal modello (40rem) |

Contrasti del testo (calcolati):

| Coppia | Rapporto |
|---|---|
| `--ink` (#1d1a17) su paper | 15.5 |
| `--ink-soft` (#57493f) su paper | 7.7 |
| `--accent` (#8c1c2c) su paper | 8.1 |
| paper su ink (bottone) / su accent (al passaggio del mouse) | 15.5 / 8.1 |

## Componenti

| Classe | Dove | Cosa fa |
|---|---|---|
| `.page` | `div` che contiene tutto | Centra la pagina (max 78rem) |
| `.topbar` (`__brand`, `__nav`, `__menu`, `__burger`) | `header` | Testata: nome al centro (`h1` nella home, `a` nel modello), sotto il menu delle categorie tra un filetto e il doppio filetto. Sotto 52rem il menu diventa `details.topbar__menu` con l'hamburger, senza JS. |
| `.sheet` | `main` della home | Contenitore della prima pagina |
| `.filter` (`__label`, `__title`, `__desc`) | `div` con l'`id` della categoria, prima di `.stream` | Titolo della categoria: compare solo quando l'indirizzo finisce con `#id`, e allora restano solo gli articoli di quel tono |
| `.stream` | `ol#indice` | Colonne di giornale con filetto: 1, 2 (40rem), 3 (64rem). Il primo articolo è l'apertura, su tutta la larghezza (foto a sinistra sopra 52rem) |
| `.post` (`__media`, `__title`, `__link`, `__meta`, `__cat`, `__desc`, `__foot`, `__more`) + `.tone-N` | `li` | Articolo: copertina in bianco e nero (a colori al passaggio del mouse), riga categoria · data sopra il titolo, estratto, "Leggi →". Tutto l'articolo è cliccabile; la categoria resta un link a sé. `.tone-N` serve solo al filtro |
| `.ai-note` (in `assets/nota-ai.css`) | `aside` sotto il titolo delle pagine dal modello e di quelle storiche | Nota sull'uso dell'AI |
| `.button` | `a` | Bottone pieno arrotondato (`--light` resta per compatibilità, uguale) |
| `.about` (`__photo`, `__title`, `__role`, `__text`) + `.site-info` | `footer#chi-sono` della home | "Chi sono" sotto il doppio filetto: foto, titolo, sottotitolo, presentazione, "Torna su" e riga finale |
| `.page-header` (`__back`, `__title`, `__lede`) + `.eyebrow` | pagine dal modello | Intestazione come le guide lunghe |
| `.prose` | `main` delle pagine dal modello | Testo lungo a larghezza di lettura, h2 con il filetto |
| `.footer` (`__row`, `__note`, `__links`) | `footer` delle pagine dal modello | Riquadro finale con nota e link |
| `.visually-hidden` | `span`, `h2` | Testo solo per screen reader |
| `.skip-link` | primo `a` del `body` | "Vai alle pagine / al contenuto", visibile solo con Tab |

## Guide lunghe

`big_short.html`, `poltrona_per_due.html` e `guida_diritti_medico_genitore.html` usano [`assets/articolo.css`](assets/articolo.css), con gli stessi colori e caratteri della home e l'indice laterale fisso sopra 1100 px. Le pagine hanno la stessa struttura:

```html
<a class="skip-link" href="#contenuto">Vai al contenuto</a>
<div class="layout">
  <header class="masthead">  <!-- a.back, p.kicker (facoltativo), h1, p.byline, aside.disclaimer -->
  <nav class="toc" id="indice"><div class="toc__inner"><p class="toc__title">Indice</p><ol class="toc__list">…</ol></div></nav>
  <main id="contenuto" class="article">  <!-- p.lede, section con h2, in fondo .disclaimer--end -->
</div>
<a class="to-index" href="#indice">↑ Indice</a>
```

| Classe | Cosa fa |
|---|---|
| `.masthead`, `.back`, `.kicker`, `.byline` | Testata con il doppio filetto: link alle pagine, categoria in bordeaux, titolo, data |
| `.disclaimer` (`--end`) | Avvertenza all'inizio e alla fine |
| `.toc` (`__inner`, `__title`, `__list`, `__num`) | Indice: in alto su mobile, laterale e fisso sopra 1100 px |
| `.lede`, `.scene`, `.label`, `.box`, `.recap`, `.check` | Testo d'apertura, scene del film, riquadri "In due righe" e domande (big_short) |
| `.badge` (`--esempio`, `--dato`, `--film`) | Etichette "Esempio inventato", "Dato reale" (big_short, poltrona_per_due) e "Dal film" (poltrona_per_due) |
| `figure.chart` (`__grid`, `__mark`, `__line`, `__dot`, `__text`, `__label`) | Grafico SVG statico con didascalia; l'`svg` ha `role="img"`, `title` e `desc` (poltrona_per_due) |
| `.table-wrap` + `table.cols-N` | Tabelle scorrevoli; senza classe hanno larghezza minima 34rem e didascalia maiuscola |
| `.card`, `.who`, `.flag`, `.refs`, `.uncertain`, `.area-status` | Schede delle regole, chi ne ha diritto, "da verificare", fonti, letture incerte (guida) |
| `form`, `fieldset`, `.fields`, `label`, `.hint`, `.option`, `button` | Calcolatore della timeline (guida) |
| `.result`, `.status--attivo/futuro/scaduto`, `.rights`, `.bar` + `.seg-100/80/30/0`, `.legend`, `.timeline` | Risultato del calcolo: stati, diritti, barre del congedo parentale, scadenze (guida) |

La guida sui diritti genera regole, tabelle, FAQ e risultati con lo script `#interfaccia`, che usa queste classi: se ne rinomini una, cambiala anche lì. I dati (`#dati`) e il motore (`#motore`) sono verificati da `node --test tests/timeline.test.mjs`.

Contrasti in `articolo.css`: sono scritti nei commenti accanto a ogni colore (tutti ≥ 4.5:1 per il testo).

## Guida al FIRE (guida a capitoli)

`guida-fire/` contiene un indice e 18 capitoli, con `assets/articolo.css`. **Le pagine sono generate: non modificarle a mano.** Si cambia il testo in `docs/guida-fire/capitoli/*.md` e poi, dalla radice: `pip install markdown`, `python3 docs/guida-fire/genera.py`. Lo script sta in `docs/`, quindi il sito resta statico e senza build.

- Indice, descrizioni delle pagine e data di aggiornamento (`AGGIORNATA`) stanno in `genera.py`.
- La nota sull'AI è nel riquadro dell'indice; ogni capitolo la riassume in una riga sotto il titolo e ci rimanda.
- I grafici sono WebP in `guida-fire/img/`, con i colori della carta; il testo alternativo è nel Markdown. La riga in corsivo sotto ogni grafico è la didascalia e deve restare.
- Classi proprie: `.chart__scroll` (grafici che scorrono su mobile), `blockquote` (regole da ricordare), `.num` (numeri a destra), `.chapter-sources` (fonti richiudibili), `.pager` (capitolo precedente e successivo).
- Non aggiungere nomi di prodotti finanziari, banche o intermediari nel testo.
- Niente pubblicità né link a pagamento: i dati storici hanno licenza CC BY-NC-SA, che vieta l'uso commerciale.
- I dati sono fermi alla data `AGGIORNATA` e l'avvertenza lo dice. Non aggiornarli di tua iniziativa: lo decide l'utente. Se li cambia, cambia anche la data.
- Le avvertenze (non è un consiglio finanziario, dati datati, possibili errori) stanno per intero nell'indice e in fondo a ogni capitolo (testo unico: `AVVERTENZE` in `genera.py`), e in una riga sotto il titolo dei capitoli: non toglierle.

## Nota sull'AI

Le pagine realizzate con l'AI lo dichiarano al loro interno, mai in home, salvo le eccezioni qui sotto:
- **in apertura**, sotto il titolo, per guide e articoli su salute, soldi, diritti e simili;
- in Orogeny (altro repository) sta nelle impostazioni;
- **niente nota** in `fan_fact`, `stagionalita` e `japan-tracker`, per scelta dell'autore: non aggiungerla.

Come scriverla:
- Il testo dice quale strumento è stato usato, cosa può essere sbagliato e, se serve, cosa la pagina non sostituisce (visita, consulenza, ufficio del personale). Una o due frasi, nella lingua della pagina.
- Nelle guide lunghe la nota sta dentro `.disclaimer`; nelle altre pagine è `aside.ai-note`, con il link a `assets/nota-ai.css`.
- Non scrivere nulla sulla revisione personale dei contenuti.

## Aggiungere una pagina

1. Copia `_template.html` con un nome nuovo, minuscolo, con trattini o underscore (es. `mia-pagina.html`), alla radice del repository.
2. Sostituisci i testi tra `[parentesi quadre]`:
   - il titolo, uguale in `<title>` e `<h1>`;
   - la descrizione, la categoria e il sommario;
   - il contenuto in `.prose`.
3. Se la pagina è stata realizzata con uno strumento AI, compila la nota `.ai-note`; altrimenti togli tutto l'`aside` e il link a `nota-ai.css`.
4. Crea la copertina e aggiungi la voce in `index.html` (vedi sotto).

## Copertine

Ogni articolo della home ha una copertina in `assets/covers/`, con lo stesso nome della pagina (`mia-pagina.html` → `mia-pagina.webp`). Le copertine sono foto generate con Gemini, tutte con lo stesso blocco di stile: i prompt usati sono in [`docs/copertine-prompt.md`](docs/copertine-prompt.md). Per una pagina nuova copia quel blocco e cambia solo proporzione e soggetto.
- Formato WebP, larghezza 600 px, qualità ~75 (scendi fino a 60 se serve); deve pesare meno di 40 KB.
- L'altezza è libera: alterna formati verticali (3:4, 4:5), quadrati e orizzontali (4:3, 16:9), così le colonne restano varie. L'articolo d'apertura mostra la copertina ritagliata in 4:3.
- Salvala a colori: il grigio lo mette il CSS, e al passaggio del mouse torna a colori.
- Nell'`img` scrivi `width` e `height` veri, `alt=""` e `loading="lazy"`.

## Aggiungere una voce o una categoria in index.html

**Voce:**
1. Copia un `<li class="post tone-N">` esistente dentro `ol.stream` e mettilo **in cima** (gli articoli vanno dal più recente). Il `tone-N` è quello della categoria.
2. Cambia copertina (`src`, `width`, `height`), `href`, titolo, categoria (`href="#id"` e nome), data (`datetime="AAAA-MM-GG"` e la data scritta in italiano) e descrizione.
   - La descrizione è una sola frase, presa dal contenuto reale della pagina (titolo, h1, primi paragrafi), senza aggettivi promozionali.
   - Lo strumento AI **non** va in home, né nel titolo: si dichiara nella pagina (vedi "Nota sull'AI").
3. Aggiorna i conteggi:
   - "N pagine" nel `.filter__desc` della categoria;
   - il totale nella `.site-info` in fondo ("N pagine in M categorie").

**Categoria:** crea una categoria solo se conterrà **almeno due voci**; una voce isolata va nella categoria più vicina.
1. Scegli un `id` breve (es. `viaggi`) e il tono successivo (`tone-5`), da usare nelle voci di quella categoria.
2. Aggiungi un `div.filter` con quell'`id` insieme agli altri, prima di `ol.stream`.
3. Nel CSS aggiungi le due regole della categoria: `#viaggi:target ~ .stream .post:not(.tone-5) { display: none; }` e la voce attiva `body:has(#viaggi:target) .topbar__nav a[href="#viaggi"]`.
4. Aggiungi il link in **entrambi** i menu: `.topbar__nav` e `details.topbar__menu`, prima di "Chi sono".
5. Aggiorna il totale delle categorie nella `.site-info`.

Categorie attuali: `#genitori` Genitori e lavoro · `#investire` Investire · `#salute` Salute e tavola · `#giochi` Giochi e curiosità. `#indice` mostra tutte le pagine, `#chi-sono` porta alla fascia finale.

## Verifica prima di pubblicare

- Nessuno scroll orizzontale a 375, 1024 e 1440 px (`document.documentElement.scrollWidth <= innerWidth`), e il menu su una riga sopra 52rem.
- Ogni `src` di `assets/covers/` esiste, e ogni filtro (`index.html#id`) mostra solo i suoi articoli.
- Ogni `href` locale di `index.html` punta a un file esistente, e ogni `#ancora` a un `id` esistente.
- HTML valido: `npx html-validate index.html`.
- Se tocchi la guida sui diritti: `node --test tests/timeline.test.mjs` passa.
- Su GitHub Pages i cambiamenti compaiono dopo il push su `main` (circa 1 minuto).
