# wallacezone.github.io

Sito personale di Alessandro Barbieri, pubblicato con GitHub Pages: una raccolta di guide, strumenti e piccoli giochi. Lo stile si chiama **Cornice** e riprende il layout di un blog a griglia:
- cornice nera intorno a un foglio bianco; la barra in alto e il piè di pagina stanno sulla cornice;
- la home è una griglia "a mattoni" di articoli con copertina in bianco e nero, dal più recente;
- titoli maiuscoli condensati (Archivo Narrow), testo in Figtree, tutto centrato;
- etichette maiuscole spaziate, categoria sottolineata, bottoni con il bordo;
- solo tema chiaro, nessun colore d'accento.

## Regole fisse

- Usa solo HTML e CSS statici: niente framework, npm o build, e JS solo se indispensabile. Il sito deve funzionare su GitHub Pages così com'è.
- GitHub Pages passa il sito a Jekyll. Le pagine **non** hanno front matter (`---`) e devono restare così, altrimenti Jekyll le elabora con Liquid. `_config.yml` serve solo a escludere i file di lavoro dalla pubblicazione. I file che iniziano con `_` (es. `_template.html`) non vengono pubblicati.
- Tutto lo stile sta in due fogli: [`assets/style.css`](assets/style.css) per la home e le pagine nate da `_template.html`, [`assets/articolo.css`](assets/articolo.css) per le guide lunghe (vedi "Guide lunghe"). Non aggiungere `<style>`, attributi `style=""` o classi nuove alle pagine. Se un componente manca, aggiungilo al CSS giusto e documentalo qui.
- Non toccare foto, nome, sottotitolo e titoli delle pagine esistenti.
- I due font (Figtree e Archivo Narrow) sono self-hosted in `assets/fonts/` (licenze in [`assets/fonts/LICENZE.md`](assets/fonts/LICENZE.md)). Niente CDN di font e nessuna dipendenza esterna nuova.
- Il sito ha solo il tema chiaro: niente blocchi `prefers-color-scheme: dark`, e `<meta name="color-scheme" content="light">` nelle pagine.
- Accessibilità WCAG 2.2 AA:
  - `lang="it"` e `alt` sulle immagini;
  - contrasto del testo ≥ 4.5:1;
  - intestazioni in ordine (h1 → h2 → h3);
  - skip link come primo elemento del `body`;
  - le copertine sono decorative (`alt=""`): il titolo dell'articolo è il link;
  - ogni movimento si spegne con `prefers-reduced-motion`.
- Le pagine storiche (Tailwind via CDN) non usano ancora il foglio di stile. Si possono migrare una alla volta: si toglie Tailwind e si rifà il markup partendo da `_template.html`.

## Token (`:root` in assets/style.css)

| Gruppo | Token | Uso |
|---|---|---|
| Colori | `--color-frame`, `--color-on-frame`, `--color-on-frame-muted` | Cornice nera, barra in alto e piè di pagina, e il loro testo |
| | `--color-frame-line` | Filetto sopra l'ultima riga del piè di pagina (decorativo) |
| | `--color-paper` | Foglio bianco |
| | `--color-ink` | Testo, bordi dei bottoni |
| | `--color-muted` | Testo secondario (estratti, strumento AI, descrizioni) |
| | `--color-line` | Filetti e fondo delle copertine mentre si caricano (decorativi) |
| | `--color-focus` | Contorno del focus da tastiera |
| Toni | `--tone-1` … `--tone-4` | Restano neutri; le classi `.tone-N` servono al filtro per categoria |
| Font | `--font`, `--font-display` | Figtree (testo, menu, etichette) e Archivo Narrow (titoli), pesi 400–700 |
| | `--tracking` | Spaziatura delle etichette maiuscole (0.12em) |
| Scala | `--step--2` … `--step-3` | 12 (meta, menu, bottoni), 14 (estratti), 16 (testo), 18 (titoli degli articoli), 22→32, 35→56 px (titoli grandi) |
| Spazi | `--space-3xs` … `--space-l` | Da 4 px a ~72 px |
| Misure | `--frame` | Spessore della cornice: 5% della larghezza, almeno 20 px |
| | `--page-max`, `--measure`, `--column-gap` | Larghezza massima, larghezza di lettura (34em), spazio tra le colonne della griglia |

Contrasti del testo (calcolati):

| Coppia | Rapporto |
|---|---|
| `--color-ink` (#222) su paper | 15.9 |
| `--color-muted` (#5e5e5e) su paper | 6.5 |
| `--color-on-frame` (#fff) sulla cornice (#030303) | 20.6 |
| `--color-on-frame-muted` (#b3b3b3) sulla cornice | 9.8 |
| paper su ink (bottone al passaggio del mouse) | 15.9 |

## Componenti

| Classe | Dove | Cosa fa |
|---|---|---|
| `.page` | `div` che contiene tutto | Centra e lascia la cornice ai lati |
| `.topbar` (`__brand`, `__nav`, `__menu`, `__burger`) | `header` sulla cornice | Nome a sinistra (`h1` nella home, `a` nelle altre pagine), menu al centro. Sotto 72rem il menu diventa `details.topbar__menu` con l'hamburger, senza JS |
| `.sheet` | `main` della home | Foglio bianco dentro la cornice |
| `.filter` (`__label`, `__title`, `__desc`) | `div` con l'`id` della categoria, prima di `.stream` | Titolo della categoria: compare solo quando l'indirizzo finisce con `#id`, e allora la griglia mostra solo gli articoli di quel tono |
| `.stream` | `ol#indice` | Griglia a mattoni (colonne CSS): 1, 2 (40rem), 3 (64rem), 4 (80rem) colonne |
| `.post` (`__media`, `__title`, `__link`, `__meta`, `__cat`, `__desc`, `__foot`, `__more`) + `.tone-N` | `li` | Articolo: copertina in grigio (a colori al passaggio del mouse), titolo, categoria · data · strumento AI, estratto, "Leggi". Tutto l'articolo è cliccabile; la categoria resta un link a sé |
| `.badge` | dentro `.post__meta` o `.page-header` | Strumento AI: "Claude AI", "Gemini AI", "Perplexity AI" |
| `.button` (`--light`) | `a` | Bottone col bordo; `--light` sulla cornice nera |
| `.about` (`__photo`, `__title`, `__role`, `__text`, `__note`) + `.site-info` | `footer#chi-sono` della home | Fascia "Chi sono" sulla cornice: foto, titolo, sottotitolo, presentazione, "Torna su", nota sui badge e riga finale |
| `.page-header` (`__back`, `__title`, `__lede`) + `.eyebrow` | pagine interne | Intestazione centrata sul foglio |
| `.prose` | `main` delle pagine interne | Testo lungo a larghezza di lettura |
| `.footer` (`__row`, `__note`, `__links`) | `footer` delle pagine interne | Nota e link sulla cornice |
| `.visually-hidden` | `span`, `h2` | Testo solo per screen reader |
| `.skip-link` | primo `a` del `body` | "Vai alle pagine / al contenuto", visibile solo con Tab |

## Guide lunghe (stile "Quotidiano")

`big_short.html` e `guida_diritti_medico_genitore.html` usano [`assets/articolo.css`](assets/articolo.css): carta salmone, testo serif, solo font di sistema, indice laterale fisso sopra 1100 px. Le due pagine hanno la stessa struttura:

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
| `.badge` (`--esempio`, `--dato`) | Etichette "Esempio" e "Dato reale" (big_short) |
| `.table-wrap` + `table.cols-N` | Tabelle scorrevoli; senza classe hanno larghezza minima 34rem e didascalia maiuscola |
| `.card`, `.who`, `.flag`, `.refs`, `.uncertain`, `.area-status` | Schede delle regole, chi ne ha diritto, "da verificare", fonti, letture incerte (guida) |
| `form`, `fieldset`, `.fields`, `label`, `.hint`, `.option`, `button` | Calcolatore della timeline (guida) |
| `.result`, `.status--attivo/futuro/scaduto`, `.rights`, `.bar` + `.seg-100/80/30/0`, `.legend`, `.timeline` | Risultato del calcolo: stati, diritti, barre del congedo parentale, scadenze (guida) |

La guida sui diritti genera regole, tabelle, FAQ e risultati con lo script `#interfaccia`, che usa queste classi: se ne rinomini una, cambiala anche lì. I dati (`#dati`) e il motore (`#motore`) sono verificati da `node --test tests/timeline.test.mjs`.

Contrasti in `articolo.css`: sono scritti nei commenti accanto a ogni colore (tutti ≥ 4.5:1 per il testo).

## Aggiungere una pagina

1. Copia `_template.html` con un nome nuovo, minuscolo, con trattini o underscore (es. `mia-pagina.html`), alla radice del repository.
2. Sostituisci i testi tra `[parentesi quadre]`:
   - il titolo, uguale in `<title>` e `<h1>`;
   - la descrizione, la categoria e il sommario;
   - il contenuto in `.prose`.
3. Se la pagina è stata generata con uno strumento AI, lascia il badge con il nome dello strumento; altrimenti togli tutto il paragrafo del badge.
4. Crea la copertina e aggiungi la voce in `index.html` (vedi sotto).

## Copertine

Ogni articolo della home ha una copertina in `assets/covers/`, con lo stesso nome della pagina (`mia-pagina.html` → `mia-pagina.webp`). Le copertine sono foto generate con Gemini, tutte con lo stesso blocco di stile: i prompt usati sono in [`docs/copertine-prompt.md`](docs/copertine-prompt.md). Per una pagina nuova copia quel blocco e cambia solo proporzione e soggetto.
- Formato WebP, larghezza 600 px, qualità ~75 (scendi fino a 60 se serve); deve pesare meno di 40 KB.
- L'altezza è libera: alterna formati verticali (3:4, 4:5), quadrati e orizzontali (4:3, 16:9), così la griglia resta "a mattoni".
- Salvala a colori: il grigio lo mette il CSS, e al passaggio del mouse torna a colori.
- Nell'`img` scrivi `width` e `height` veri, `alt=""` e `loading="lazy"`.

## Aggiungere una voce o una categoria in index.html

**Voce:**
1. Copia un `<li class="post tone-N">` esistente dentro `ol.stream` e mettilo **in cima** (gli articoli vanno dal più recente). Il `tone-N` è quello della categoria.
2. Cambia copertina (`src`, `width`, `height`), `href`, titolo, categoria (`href="#id"` e nome), data (`datetime="AAAA-MM-GG"` e la data scritta in italiano), strumento AI e descrizione.
   - La descrizione è una sola frase, presa dal contenuto reale della pagina (titolo, h1, primi paragrafi), senza aggettivi promozionali.
   - Il nome dello strumento AI va nel badge e **mai** nel titolo. Senza strumento, togli lo `span.badge`.
3. Aggiorna i conteggi:
   - "N pagine" nel `.filter__desc` della categoria;
   - il totale nella `.site-info` in fondo ("N pagine in M categorie").

**Categoria:** crea una categoria solo se conterrà **almeno due voci**; una voce isolata va nella categoria più vicina.
1. Scegli un `id` breve (es. `viaggi`) e il tono successivo (`tone-5`): aggiungi `--tone-5: var(--color-ink);` in `:root` e `.tone-5 { --tone: var(--tone-5); }` nella sezione "Toni" del CSS.
2. Aggiungi un `div.filter` con quell'`id` insieme agli altri, prima di `ol.stream`.
3. Nel CSS aggiungi le due regole della categoria: `#viaggi:target ~ .stream .post:not(.tone-5) { display: none; }` e la voce attiva `body:has(#viaggi:target) .topbar__nav a[href="#viaggi"]`.
4. Aggiungi il link in **entrambi** i menu: `.topbar__nav` e `details.topbar__menu`, prima di "Chi sono".
5. Aggiorna il totale delle categorie nella `.site-info`.

Categorie attuali: `#genitori` Genitori e lavoro · `#investire` Investire · `#salute` Salute e tavola · `#giochi` Giochi e curiosità. `#indice` mostra tutte le pagine, `#chi-sono` porta alla fascia finale.

## Verifica prima di pubblicare

- Nessuno scroll orizzontale a 375, 1024 e 1440 px (`document.documentElement.scrollWidth <= innerWidth`), e il menu su una riga sopra 72rem.
- Ogni `src` di `assets/covers/` esiste, e ogni filtro (`index.html#id`) mostra solo i suoi articoli.
- Ogni `href` locale di `index.html` punta a un file esistente, e ogni `#ancora` a un `id` esistente.
- HTML valido: `npx html-validate index.html`.
- Se tocchi la guida sui diritti: `node --test tests/timeline.test.mjs` passa.
- Su GitHub Pages i cambiamenti compaiono dopo il push su `main` (circa 1 minuto).
