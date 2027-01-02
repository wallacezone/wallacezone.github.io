"""Genera le pagine della Guida al FIRE dai capitoli in Markdown.

Uso, dalla radice del repository:  pip install markdown  →  python3 docs/guida-fire/genera.py
Legge docs/guida-fire/capitoli/*.md e guida-fire/img/*.webp, scrive guida-fire/*.html.
Le pagine usano solo assets/articolo.css. Questo file sta in docs/, quindi non viene pubblicato.
"""
import glob, html, os, re, struct, unicodedata
import markdown

QUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(QUI, '..', '..', 'guida-fire')
AGGIORNATA = '2 gennaio 2027'

DESCR = {
 1: "Quante ore della tua vita costa quello che compri, e perché il FIRE parte dal tempo e non dai soldi.",
 2: "FIRE non vuol dire smettere di lavorare: i gradini intermedi, da un mese di spese coperte alla piena libertà.",
 3: "Giulia, Luca e Sara, Davide e Marco: quattro situazioni italiane, con i conti di quando possono scegliere.",
 4: "Debiti, fondo di emergenza e assicurazioni: che cosa sistemare prima di investire, e in che ordine.",
 5: "Tasso di risparmio, interesse composto, inflazione e rischio spiegati con esempi in euro.",
 6: "Come calcolare quanto ti serve e a che età puoi smettere, con la pensione e una calcolatrice.",
 7: "Da dove viene la regola del 4%, e perché in Italia, con costi e tasse, serve un margine più largo.",
 8: "Casa, auto, spesa e abbonamenti: quali tagli avvicinano davvero il traguardo e quali no.",
 9: "Aumenti, cambio di lavoro, studio e secondo reddito: quanto resta in tasca e quanto tempo fa guadagnare.",
 10: "Quanto resta in un anno in Svizzera, Germania, Irlanda, Paesi Bassi e Spagna, e che cosa costa partire.",
 11: "Azioni, obbligazioni, costi ed errori: i criteri per investire, senza nomi di prodotti.",
 12: "Dove mettere il TFR, come funziona il fondo pensione e perché può fare da ponte verso la pensione.",
 13: "Quando conviene comprare casa e quando affittarla: un conto da fare con due numeri.",
 14: "Chi raggiunge il FIRE in Italia e altrove, quante persone sono e che cosa hanno in comune.",
 15: "Come si spendono i soldi dopo aver smesso: prelievi, sanità, tasse, tempo e relazioni.",
 16: "Le critiche più serie al FIRE, prese sul serio: salute, privilegio, mercati, famiglia, pensione.",
 17: "Da dove cominciare: il primo mese, l'ordine dei passi e il primo anno dei quattro personaggi.",
 18: "Cinque domande per capire se il FIRE fa per te, e che cosa fare dopo.",
}

def dimensioni(f):
    b = open(f, 'rb').read(40)
    assert b[12:16] == b'VP8 ', f
    w, h = struct.unpack('<HH', b[26:30])
    return w & 0x3fff, h & 0x3fff

def slug(t):
    t = unicodedata.normalize('NFKD', re.sub('<[^>]+>', '', html.unescape(t))).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'^[0-9-]+', '', re.sub(r'[^a-z0-9]+', '-', t)).strip('-')   # un id non comincia con una cifra

def md(s):
    s = re.sub(r'(?m)^(#+ .+)\n(?!\n)', r'\1\n\n', s)                                   # riga vuota dopo i titoli
    s = re.sub(r'(?m)^([^\n|\-*\d>#].*)\n(?=(?:- |\* |\d+\. |\|))', r'\1\n\n', s)       # e prima di elenchi e tabelle
    h = markdown.markdown(s, extensions=['tables', 'sane_lists'], output_format='html')
    h = re.sub(r'href="(\d\d-[^"#]+)\.md', r'href="\1.html', h)
    def fig(m):
        w, a = dimensioni(os.path.join(OUT, m[2]))
        return (f'<figure class="chart"><div class="chart__scroll" tabindex="0" role="group" aria-label="Grafico">'
                f'<img src="{m[2]}" alt="{m[1]}" width="{w}" height="{a}" loading="lazy"></div><figcaption>{m[3]}</figcaption></figure>')
    h = re.sub(r'<p><img alt="([^"]*)" src="([^"]+)" ?/?></p>\s*<p><em>(.*?)</em></p>', fig, h)
    def tab(m):
        t = m[0]; n = len(re.findall(r'<th[ >]', t.split('</thead>')[0]))
        t = re.sub(r'<(t[hd]) style="text-align: right;">', r'<\1 class="num">', t)
        t = re.sub(r'<(t[hd]) style="text-align: \w+;">', r'<\1>', t)
        t = re.sub(r'<th( class="num")?></th>', r'<td\1></td>', t)                       # casella vuota in alto a sinistra
        t = re.sub(r'<th( class="num")?>', r'<th scope="col"\1>', t)
        foc = ' tabindex="0" role="group" aria-label="Tabella"' if n > 3 else ''
        return f'<div class="table-wrap"{foc}>' + t.replace('<table>', f'<table class="cols-{n}">') + '</div>'
    return re.sub(r'<table>.*?</table>', tab, h, flags=re.S)

def testa(titolo, descr):
    return f'''<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#fdf0e4">
  <title>{titolo}</title>
  <meta name="description" content="{html.escape(descr)}">
  <link rel="icon" href="data:,">
  <link rel="stylesheet" href="../assets/articolo.css">
</head>
<body>
  <a class="skip-link" href="#contenuto">Vai al contenuto</a>
  <div class="layout">
'''

CAP = []
for f in sorted(glob.glob(os.path.join(QUI, 'capitoli', '*.md'))):
    s = open(f, encoding='utf-8').read()
    m = re.match(r'# (\d+)\. (.+)\n+\*(.+?)\*\n', s)
    CAP.append(dict(n=int(m[1]), t=m[2].strip(), nota=m[3], corpo=s[m.end():], file=os.path.basename(f)[:-3] + '.html'))
assert len(CAP) == len(DESCR) == 18

for i, c in enumerate(CAP):
    testo, _, fonti = c['corpo'].partition('\n---\n')
    parti = re.split(r'<h2>(.*?)</h2>', md(testo)); indice = []; visti = set()
    sez = ['<section>\n' + re.sub('<p>', '<p class="lede">', parti[0], count=1).strip() + '\n</section>']
    for t, x in zip(parti[1::2], parti[2::2]):
        k = slug(t); assert k not in visti and k not in ('contenuto', 'indice', 'fonti'), k
        visti.add(k); indice.append((k, t)); sez.append(f'<section>\n<h2 id="{k}">{t}</h2>{x.rstrip()}\n</section>')
    if fonti.strip():
        ff = md(re.sub(r'^\s*### Fonti\s*\n', '', fonti))
        sez.append(f'<section>\n<h2 id="fonti">Fonti e conti</h2>\n<details class="chapter-sources">\n<summary>Apri le fonti di questo capitolo</summary>\n{ff}\n</details>\n</section>')
        indice.append(('fonti', 'Fonti e conti'))
    toc = '\n'.join(f'        <li><a href="#{k}">{t}</a></li>' for k, t in indice)
    nota = f'<p class="byline">{md(c["nota"])[3:-4]} Informazione generale, non un consiglio finanziario. Scritta con Claude, l\'intelligenza artificiale di Anthropic: può contenere errori. <a href="./#nota">Leggi le avvertenze</a>.</p>'
    pr = f'<a class="pager__link" rel="prev" href="{CAP[i-1]["file"]}"><span>← Capitolo {c["n"]-1}</span> {CAP[i-1]["t"]}</a>' if i else ''
    su = f'<a class="pager__link pager__link--next" rel="next" href="{CAP[i+1]["file"]}"><span>Capitolo {c["n"]+1} →</span> {CAP[i+1]["t"]}</a>' if i < 17 else ''
    p = testa(f'{c["t"]} · Guida al FIRE', DESCR[c['n']]) + f'''    <header class="masthead">
      <a class="back" href="./">← Tutti i capitoli</a>
      <p class="kicker">Guida al FIRE · Capitolo {c["n"]} di 18</p>
      <h1>{c["t"]}</h1>
      {nota}
    </header>
    <nav class="toc" id="indice" aria-labelledby="indice-titolo"><div class="toc__inner">
      <p class="toc__title" id="indice-titolo">In questo capitolo</p>
      <ol class="toc__list">
{toc}
      </ol>
    </div></nav>
    <main id="contenuto" class="article">
{chr(10).join(sez)}
<aside class="disclaimer disclaimer--end" aria-label="Avvertenza">
<p><strong>Non è un consiglio finanziario.</strong> Questo capitolo è informazione generale e non tiene conto della tua situazione. I dati sono quelli delle fonti consultate fino al {AGGIORNATA}: possono essere cambiati o contenere errori. Prima di decidere, controlla le fonti e parlane con un consulente finanziario autonomo o un altro professionista. <a href="./#nota">Tutte le avvertenze</a>.</p>
</aside>
<nav class="pager" aria-label="Altri capitoli">{pr}{su}</nav>
    </main>
  </div>
  <a class="to-index" href="#indice">↑ Indice</a>
</body>
</html>
'''
    open(os.path.join(OUT, c['file']), 'w', encoding='utf-8').write(p)

toc = '\n'.join(f'        <li><a href="{c["file"]}"><span class="toc__num">Capitolo {c["n"]}</span> {c["t"]}</a></li>' for c in CAP)
p = testa('Guida al FIRE', "Che cos'è l'indipendenza finanziaria, quanto serve in Italia per arrivarci e da dove si comincia: 18 capitoli con esempi, conti e fonti.") + f'''    <header class="masthead">
      <a class="back" href="../">← Tutte le pagine</a>
      <p class="kicker">Investire</p>
      <h1>Guida al FIRE</h1>
      <p class="byline">18 capitoli · Aggiornata al {AGGIORNATA}</p>
      <aside class="disclaimer" id="nota" aria-label="Avvertenza">
        <p><strong>Non è un consiglio finanziario.</strong> Questa guida è informazione generale, a scopo educativo. Non è una consulenza finanziaria, fiscale, previdenziale o legale, né un invito a comprare o vendere qualcosa: non conosce la tua situazione. Prima di decidere parlane con un professionista, per esempio un consulente finanziario autonomo, cioè indipendente, iscritto all'albo OCF, oppure un commercialista o un patronato.</p>
        <p><strong>I dati hanno una data.</strong> Norme, tasse, importi e statistiche sono quelli trovati nelle fonti consultate fino al {AGGIORNATA}. Cambiano spesso, e questa pagina potrebbe non essere aggiornata dopo quella data.</p>
        <p><strong>Possono esserci errori.</strong> Testi, calcoli e grafici sono stati realizzati con Claude, l'intelligenza artificiale di Anthropic. Alcune fonti sono state lette solo in parte, e in fondo ai capitoli è scritto quali. Controlla sempre la fonte originale.</p>
        <p><strong>Investire comporta rischi.</strong> Puoi perdere una parte dei soldi, anche grande. Le simulazioni usano i rendimenti del passato, che non garantiscono quelli futuri. Ognuno è responsabile delle proprie scelte.</p>
      </aside>
    </header>
    <nav class="toc" id="indice" aria-labelledby="indice-titolo"><div class="toc__inner">
      <p class="toc__title" id="indice-titolo">I capitoli</p>
      <ol class="toc__list">
{toc}
      </ol>
    </div></nav>
    <main id="contenuto" class="article">
<section>
<p class="lede">FIRE è una sigla americana: <em lang="en">Financial Independence, Retire Early</em>, indipendenza finanziaria e pensione anticipata. Qui la prendiamo in un senso più largo: mettere da parte abbastanza da poter scegliere quanto lavorare, per chi e fino a quando.</p>
<p>La guida è scritta per chi parte da zero. Ogni parola difficile è spiegata, ogni idea ha un esempio in euro, e i conti si rifanno con una calcolatrice. È ambientata in Italia, con i suoi stipendi, le sue tasse e le sue pensioni, e dedica un capitolo intero al lavoro all'estero. Non fa nomi di prodotti né di banche.</p>
</section>
<section>
<h2 id="come-leggerla">Come leggerla</h2>
<ul>
<li><strong>Dall'inizio</strong>, se l'idea è nuova: comincia da <a href="{CAP[0]["file"]}">{CAP[0]["t"]}</a>.</li>
<li><strong>Dal tuo numero</strong>, se vuoi sapere subito quanto ti serve: <a href="{CAP[5]["file"]}">capitolo 6</a>.</li>
<li><strong>Dal piano</strong>, se sei già convinto e vuoi i passi in ordine: <a href="{CAP[16]["file"]}">capitolo 17</a>.</li>
<li><strong>Dalle obiezioni</strong>, se non ci credi: <a href="{CAP[15]["file"]}">capitolo 16</a>.</li>
</ul>
<p>Ogni capitolo finisce con qualcosa da fare subito, e si legge anche da solo.</p>
</section>
<section>
<h2 id="dati">I dati e la licenza</h2>
<p>Gran parte delle simulazioni usa i rendimenti storici del <a href="https://www.macrohistory.net/database/">Macrohistory Database</a> (edizione 6) di Òscar Jordà, Moritz Schularick e Alan M. Taylor, rielaborati, con licenza <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it">CC BY-NC-SA 4.0</a>. I grafici e le tabelle che ne derivano hanno la stessa licenza: si possono riusare citando la fonte, non a scopo commerciale.</p>
</section>
<nav class="pager" aria-label="Comincia a leggere"><a class="pager__link pager__link--next" rel="next" href="{CAP[0]["file"]}"><span>Capitolo 1 →</span> {CAP[0]["t"]}</a></nav>
    </main>
  </div>
  <a class="to-index" href="#indice">↑ Indice</a>
</body>
</html>
'''
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(p)
print('Pagine scritte:', len(CAP) + 1)
