# wallacezone.github.io

Sito personale di Alessandro Barbieri, pubblicato con GitHub Pages: una raccolta di guide, strumenti e piccoli giochi. Lo stile si chiama **Vitale**:
- fondo bianco e schede grigio caldo senza bordo, angoli morbidi;
- il nome gigante in verde oliva su un pannello "cielo → prato";
- un solo accento ambra per bottoni, puntini e sottolineature;
- un solo font, Figtree.

## Regole fisse

- Usa solo HTML e CSS statici: niente framework, npm o build, e JS solo se indispensabile. Il sito deve funzionare su GitHub Pages così com'è.
- GitHub Pages passa il sito a Jekyll. Le pagine **non** hanno front matter (`---`) e devono restare così, altrimenti Jekyll le elabora con Liquid. `_config.yml` serve solo a escludere i file di lavoro dalla pubblicazione. I file che iniziano con `_` (es. `_template.html`) non vengono pubblicati.
- Tutto lo stile sta in [`assets/style.css`](assets/style.css). Non aggiungere `<style>`, attributi `style=""` o classi nuove alle pagine. Se un componente manca, aggiungilo al CSS e documentalo qui.
- Non toccare foto, nome, sottotitolo e titoli delle pagine esistenti.
- Il font è self-hosted in `assets/fonts/` (licenza in [`assets/fonts/LICENZE.md`](assets/fonts/LICENZE.md)). Niente CDN di font e nessuna dipendenza esterna nuova.
- Accessibilità WCAG 2.2 AA:
  - `lang="it"` e `alt` sulle immagini;
  - contrasto del testo ≥ 4.5:1;
  - intestazioni in ordine (h1 → h2 → h3);
  - skip link come primo elemento del `body`;
  - ogni movimento si spegne con `prefers-reduced-motion`.
- Le pagine storiche (Tailwind via CDN) non usano ancora il foglio di stile. Si possono migrare una alla volta: si toglie Tailwind e si rifà il markup partendo da `_template.html`.

## Token (`:root` in assets/style.css)

| Gruppo | Token | Uso |
|---|---|---|
| Colori | `--color-paper` | Sfondo della pagina, fondo dei badge |
| | `--color-card`, `--color-card-hover` | Schede e righe dell'indice al passaggio del mouse |
| | `--color-ink` | Testo |
| | `--color-muted` | Testo secondario (descrizioni, conteggi) |
| | `--color-line` | Filetti tra righe e gruppi (decorativi) |
| | `--color-brand` | Verde oliva: nome gigante, titolo delle pagine interne, link nel testo |
| | `--color-accent`, `--color-on-accent` | Ambra: bottoni, puntini, sottolineature dei numeri |
| | `--color-deep`, `--color-on-deep`, `--color-on-deep-muted` | Piè di pagina scuro |
| | `--sky`, `--meadow` | I due colori del pannello d'apertura e di `.page-header` |
| Toni | `--tone-1` … `--tone-4` | Colore del gruppo: solo il puntino dell'etichetta e il numero nell'indice |
| Font | `--font` | Figtree, pesi 400–700 |
| Scala | `--step--1` … `--step-3` | 13, 16→17, 18→21, 22→32, 29→48 px (fluida con `clamp()`). Il nome gigante usa invece `cqi` e riempie sempre la larghezza del pannello |
| Spazi | `--space-3xs` … `--space-xl` | Da 4 px a ~128 px, fluidi. `--space-xl` separa le sezioni della homepage |
| Forme | `--radius-s`, `--radius-m`, `--radius-l`, `--radius-pill` | 10 px (bottoni, badge), 16 px (schede), 28 px (pannelli) |
| Misure | `--measure` (34em), `--page-max`, `--card-min` (17rem), `--gutter` | Larghezza di lettura; `--card-min` decide quante schede stanno in una riga |

Contrasti del testo (calcolati):

| Coppia | Chiaro | Scuro |
|---|---|---|
| `--color-ink` su paper / card | 16.9 / 15.4 | 15.9 / 14.1 |
| `--color-muted` su paper / card / card-hover | 6.5 / 5.9 / 5.4 | 8.1 / 7.2 / 6.4 |
| `--color-brand` su paper / prato | 7.5 / 5.0 | 11.2 / 7.9 |
| `--color-on-accent` sull'ambra | 9.3 | 9.3 |
| `--color-on-deep` / `-muted` sul piè di pagina | 13.2 / 7.6 | 15.0 / 8.6 |

Toni dei gruppi (contrasto del numero sul fondo):

| Tono | Gruppo | Chiaro | Scuro |
|---|---|---|---|
| `tone-1` | Genitori e lavoro | terracotta `#b4532f`, 5.0 | `#ec9a78`, 8.3 |
| `tone-2` | Investire | oliva `#4d5a2c`, 7.5 | `#c3cf8e`, 11.2 |
| `tone-3` | Salute e tavola | ambra scura `#8a6100`, 5.5 | `#f2b544`, 10.1 |
| `tone-4` | Giochi e curiosità | salvia `#2f7566`, 5.4 | `#7cc7b4`, 9.4 |

Il tema scuro si attiva da solo con `prefers-color-scheme: dark`: tutti i colori sono ridefiniti nel blocco `@media (prefers-color-scheme: dark)` in cima al CSS.

**Nuovo tono:**
1. Aggiungi `--tone-5` in `:root` e la sua versione chiara nel blocco scuro.
2. Aggiungi `.tone-5 { --tone: var(--tone-5); }` nella sezione "Toni".
3. Verifica che il contrasto su bianco e su `#121410` sia ≥ 4.5:1, e scrivi i valori qui.

Resta su colori naturali (terra, foglie, grano), niente viola o lavanda.

## Componenti

| Classe | Dove | Cosa fa |
|---|---|---|
| `.page` | `div` che contiene tutto | Centra e dà il margine esterno |
| `.topbar` (`__brand`, `__nav`) | `header` in alto | Nome con la foglia, link ai gruppi (nascosti sotto 52rem), bottone "Indice" |
| `.button` | `a` | Bottone ambra |
| `.eyebrow` | `p` sopra un titolo | Etichetta piccola con il puntino (ambra, o del tono del gruppo) |
| `.hero` (`__name`, `__photo`, `__intro`, `__role`, `__latest`) | `section` d'apertura | Nome gigante, foto al centro che sfiora il nome, sottotitolo e bottone a destra, "ultima aggiunta" a sinistra. Su mobile tutto in colonna |
| `.latest` (`__label`, `__link`) | dentro `.hero__latest` | Scheda in vetro smerigliato con l'ultima pagina aggiunta, tutta cliccabile |
| `.section` | `section` della homepage | Spazio verticale tra le sezioni |
| `.intro` (`__text`, `__statement`) + `.stats` / `.stat` (`__label`, `__value`) | presentazione | Frase grande (la seconda parte in `span`, grigia) e numeri con la sottolineatura ambra (`dl`) |
| `.section-head` (`__text`, `__title`, `__aside`) | intestazione di sezione o gruppo | Etichetta + h2 a sinistra, nota a destra. `--center` la centra |
| `.index` (`__row`, `__link`, `__num`, `__name`, `__desc`, `__count`) + `.tone-N` | `ol` dell'indice | Righe numerate che portano ai gruppi |
| `.group` + `.tone-N` | `section` di un gruppo | Sopra 64rem: intestazione fissa a sinistra, schede a destra |
| `.cards` | `ul` delle schede | Griglia: le colonne nascono da `--card-min` |
| `.card` (`__top`, `__title`, `__link`, `__desc`, `__foot`) | `li` | Scheda di una pagina: tutta cliccabile, la freccia diventa ambra al passaggio del mouse |
| `.arrow` | dentro `.card__foot` | Freccia ↗ in un quadrato, decorativa (`aria-hidden`) |
| `.badge` | dentro `.card__top` o nell'intestazione | Strumento AI: "Claude AI", "Gemini AI", "Perplexity AI" |
| `.footer` (`__row`, `__note`, `__links`, `__mark`) | `footer` | Pannello scuro con nota, link e il cognome gigante tagliato in basso (`aria-hidden`) |
| `.page-header` (`__back`, `__title`, `__lede`) | pagine interne | Pannello d'apertura "cielo → prato" con titolo in oliva |
| `.prose` | `main` delle pagine interne | Testo lungo a larghezza di lettura |
| `.visually-hidden` | `span` | Testo solo per screen reader |
| `.skip-link` | primo `a` del `body` | "Vai all'indice / al contenuto", visibile solo con Tab |

## Aggiungere una pagina

1. Copia `_template.html` con un nome nuovo, minuscolo, con trattini o underscore (es. `mia-pagina.html`), alla radice del repository.
2. Sostituisci i testi tra `[parentesi quadre]`:
   - il titolo, uguale in `<title>` e `<h1>`;
   - la descrizione, il gruppo e il sommario;
   - il contenuto in `.prose`.
3. Se la pagina è stata generata con uno strumento AI, lascia il badge con il nome dello strumento; altrimenti togli tutto il paragrafo del badge.
4. Aggiungi la voce in `index.html` (vedi sotto).

## Aggiungere una voce o un gruppo in index.html

**Voce:**
1. Copia un `<li class="card">` esistente dentro il `ul.cards` del gruppo giusto e cambia `href`, titolo e descrizione.
   - La descrizione è una sola frase, presa dal contenuto reale della pagina (titolo, h1, primi paragrafi), senza aggettivi promozionali.
   - Il nome dello strumento AI va nel badge e **mai** nel titolo. Senza strumento, lascia vuoto il `p.card__top`.
2. Aggiorna i conteggi:
   - "N pagine" nella riga dell'indice (`.index__count`);
   - "N pagine" nella nota del gruppo (`.section-head__aside`);
   - il totale in `.stat` "Pagine".
3. Se è la pagina più recente, mettila anche nella scheda "Ultima aggiunta" (`.latest__link`).

**Gruppo:** crea un gruppo solo se conterrà **almeno due voci**; una voce isolata va nel gruppo più vicino.
1. Copia un'intera `<section class="group tone-N" …>` e incollala dopo l'ultimo gruppo, prima di `</main>`.
2. Scegli un tono (o creane uno nuovo, vedi Token).
3. Usa un `id` nuovo e breve per la `section` (es. `viaggi`) e `viaggi-titolo` per l'h2, con lo stesso valore in `aria-labelledby`.
4. Metti il numero successivo nell'`.eyebrow` del gruppo (05, 06…).
5. Aggiungi la riga in `ol.index` (stesso tono, numero, nome, una frase, conteggio) e il link in `.topbar__nav`.
6. Aggiorna il totale in `.stat` "Gruppi".

Gruppi attuali: 01 Genitori e lavoro · 02 Investire · 03 Salute e tavola · 04 Giochi e curiosità.

## Verifica prima di pubblicare

- Nessuno scroll orizzontale a 375 px e a 1440 px (`document.documentElement.scrollWidth <= innerWidth`), in tema chiaro e scuro.
- Ogni `href` locale di `index.html` punta a un file esistente, e ogni `#ancora` a un `id` esistente.
- HTML valido: `npx html-validate index.html`.
- Su GitHub Pages i cambiamenti compaiono dopo il push su `main` (circa 1 minuto).
