#!/usr/bin/env python3
"""Build 25 distinct MSW service microsites on one GitHub Pages project."""
import csv
import html
from pathlib import Path
from urllib.parse import quote
from xml.sax.saxutils import escape as xml_escape

HERE = Path(__file__).parent
OUT = HERE / "dist"
BASE = "https://flyxpresswarszawa.github.io/msw-25-portali-serwisowych/"
FORM = "https://msw-zgloszenia-klientow.mobilny-serwis.chatgpt.site/"
PHONE = "570 933 114"
H = html.escape
rows = list(csv.DictReader((HERE / "portale.tsv").open(encoding="utf-8"), delimiter="|"))
assert len(rows) == 25
assert len({r['slug'] for r in rows}) == 25
assert all(len(r) == 14 and all(r.values()) for r in rows)
details = {d['slug']: d for d in csv.DictReader((HERE / "details.tsv").open(encoding="utf-8"), delimiter="|")}
assert len(details) == 25 and set(details) == {r['slug'] for r in rows}
for row in rows:
    row.update({key: value for key, value in details[row['slug']].items() if key != 'slug'})


def theme(i):
    # Distinct geometry, typography, and colors for every portal; the intake is always red.
    hues = [210, 265, 165, 35, 185, 295, 45, 205, 115, 245, 175, 25,
            155, 225, 285, 95, 190, 335, 130, 270, 200, 45, 175, 250, 105]
    h = hues[i]
    layout = ["radial", "grid", "bars", "arc", "diagonal"][i % 5]
    font = ["Arial, sans-serif", "Trebuchet MS, Arial, sans-serif", "Georgia, serif",
            "Verdana, sans-serif", "Tahoma, sans-serif"][i % 5]
    texture = {
        "radial": "radial-gradient(circle at 82% 20%, var(--glow), transparent 42%)",
        "grid": "repeating-linear-gradient(90deg, transparent 0 42px, #ffffff0b 43px 44px)",
        "bars": "repeating-linear-gradient(125deg, transparent 0 32px, #ffffff0a 33px 35px)",
        "arc": "radial-gradient(circle at 100% 100%, transparent 0 160px, #ffffff13 161px 165px, transparent 166px)",
        "diagonal": "linear-gradient(145deg, var(--glow), transparent 58%)",
    }[layout]
    return f"""<style>
*{{box-sizing:border-box}}html{{scroll-behavior:smooth}}body{{margin:0;background:#0d1420;color:#e9eef4;font:16px/1.65 {font}}}
:root{{--accent:hsl({h} 72% 65%);--glow:hsl({h} 65% 28% / .65)}}a{{color:var(--accent)}}a:focus-visible,button:focus-visible{{outline:3px solid #fff;outline-offset:3px}}.wrap{{max-width:1160px;margin:auto;padding:0 20px}}
.nav{{display:flex;align-items:center;gap:18px;flex-wrap:wrap;border-bottom:1px solid #354153;padding:16px 0}}.nav a{{text-decoration:none;font-weight:bold}}.nav .mark{{margin-right:auto;letter-spacing:.1em;color:#fff}}
.hero{{padding:clamp(34px,6vw,80px);margin:24px 0 12px;border-radius:{10+i%6*5}px;border:1px solid #405068;border-left:8px solid var(--accent);background:{texture},linear-gradient(120deg,#1d2739,#0d1420)}}
.eyebrow{{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:var(--accent);font-weight:bold}}h1{{font-size:clamp(34px,5vw,64px);line-height:1.12;max-width:900px;margin:12px 0}}h2{{font-size:clamp(25px,3vw,34px);line-height:1.2}}h3{{line-height:1.3}}.hero p{{font-size:19px;max-width:770px}}.button{{display:inline-block;background:#e43b4a;color:white;text-decoration:none;border-radius:8px;padding:12px 18px;font-weight:bold;margin:5px 10px 5px 0}}.button.secondary{{background:#273549;border:1px solid #8190a3}}
section{{padding:28px 0;border-bottom:1px solid #303c4d}}.grid{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}}.card{{background:#1b2635;border:1px solid #3d4b5c;border-radius:15px;padding:22px}}.card b{{color:var(--accent)}}.split{{display:grid;grid-template-columns:1.1fr .9fr;gap:25px;align-items:start}}.diagram{{min-height:260px;padding:25px;border:1px solid #4b5a68;border-radius:18px;background:radial-gradient(circle at 50% 50%,var(--glow),#162232 64%);display:flex;justify-content:center;align-items:center;text-align:center}}.diagram .core{{border:2px solid var(--accent);border-radius:50%;width:180px;height:180px;display:grid;place-items:center;padding:22px;color:white;font-size:20px;box-shadow:0 0 0 18px #ffffff0b,0 0 0 35px #ffffff08}}.notice{{border-left:5px solid #ed4250;background:#2c212b;padding:18px 22px;border-radius:8px}}
.contact{{background:linear-gradient(135deg,#931e2c,#42121e);padding:clamp(22px,4vw,36px);border:1px solid #f28087;border-radius:18px}}.contact h2{{margin:0 0 12px}}iframe{{display:block;width:100%;height:730px;border:0;border-radius:12px;background:#fff;margin:18px 0}}.small,footer{{color:#bec9d5;font-size:13px}}footer{{padding:25px 0}}@media(max-width:760px){{.grid,.split{{grid-template-columns:1fr}}.hero{{padding:27px}}iframe{{height:850px}}}}
</style>"""


def head(row, suffix, title, description, i):
    url = BASE + row['slug'] + '/' + suffix
    return f'''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{H(title)} | MSW Warszawa</title><meta name="description" content="{H(description[:155], quote=True)}"><meta name="robots" content="index,follow"><link rel="canonical" href="{H(url, quote=True)}">{theme(i)}</head><body><main class="wrap">'''


def nav(row):
    return f'''<nav class="nav" aria-label="Menu portalu"><a class="mark" href="../">MSW / 25 portali</a><a href="./">Oferta</a><a href="objawy.html">Objawy</a><a href="przygotowanie.html">Poradnik</a><a href="#kontakt">Kontakt</a></nav>'''


def contact(row, embed=False):
    source = 'github-pages-' + row['slug']
    direct = FORM  # The receiving app does not accept arbitrary source tokens.
    frame = f'''<iframe loading="lazy" title="Formularz zgłoszenia serwisu MSW" src="{H(FORM, quote=True)}?embed=1&amp;source={H(source, quote=True)}"></iframe>''' if embed else ''
    return f'''<section id="kontakt"><div class="contact"><h2>Czerwony formularz zgłoszenia MSW</h2><p>Podaj model lub typ urządzenia, objawy, lokalizację i zdjęcia, jeśli można je wykonać bezpiecznie.</p>{frame}<p>Osadzona wersja formularza może nie przyjąć zgłoszenia; użyj pełnego formularza w osobnej karcie.</p><a class="button" href="{H(direct, quote=True)}">Otwórz formularz</a><a class="button secondary" href="https://wa.me/48570933114">WhatsApp</a><p>Telefon: <a href="tel:+48570933114">{PHONE}</a></p></div></section>'''


def footer():
    return '''<footer>MSW mobilny serwis Warszawa i okolice · <a href="https://mobilny-serwis-warszawa.pl/">mobilny-serwis-warszawa.pl</a> · <a href="https://mobilnyserwiswarszawa.pl/">mobilnyserwiswarszawa.pl</a></footer></main></body></html>'''


def home(row, i):
    s = head(row, '', row['title'], row['strap'], i) + nav(row)
    s += f'''<header class="hero"><div class="eyebrow">{H(row['category'])} · {H(row['brand'])}</div><h1>{H(row['title'])}</h1><p>{H(row['strap'])}</p><a class="button" href="#kontakt">Zgłoś problem</a><a class="button secondary" href="objawy.html">Rozpoznaj objawy</a><p class="small">Warszawa i okolice · zakres, termin i koszt potwierdzamy po rozpoznaniu zgłoszenia.</p></header>'''
    s += f'''<section><div class="split"><div><h2>Od objawu do przyczyny</h2><p>{H(row['check1'])}. {H(row['check2'])}. Ostateczny zakres naprawy zależy od modelu, dostępu i wyniku bezpiecznych oględzin.</p><p>Nie zakładamy wymiany części przed sprawdzeniem, czy problem nie wynika z ustawienia, obciążenia albo współpracującego elementu. Zobacz <a href="objawy.html">opis symptomów</a> i <a href="przygotowanie.html">listę danych do zgłoszenia</a>.</p></div><div class="diagram" role="img" aria-label="Schemat poglądowy: objaw, diagnostyka, decyzja"><div class="core">{H(row['brand'])}<br>OBJAW → POMIAR → PLAN</div></div></div></section>'''
    s += '<section><h2>Najczęstsze sygnały</h2><div class="grid">'
    for n in range(1,4):
        s += f'''<article class="card"><b>0{n}</b><h3>{H(row[f'signal{n}'])}</h3><p>{H(row[f'detail{n}'])}</p></article>'''
    s += '</div></section>'
    s += f'''<section><h2>Jak wygląda kwalifikacja?</h2><div class="grid"><div class="card"><b>01 · Dane</b><p>{H(row['prep'])}.</p></div><div class="card"><b>02 · Ocena</b><p>{H(row['check1'])}. Po otrzymaniu danych ustalamy, jakie sprawdzenie jest możliwe na miejscu.</p></div><div class="card"><b>03 · Decyzja</b><p>Po rozpoznaniu przedstawiamy zakres i dopiero wtedy ustalamy naprawę, części lub dalszą diagnostykę.</p></div></div></section>'''
    s += f'''<section><h2>Pytanie przed wizytą</h2><h3>{H(row['question'])}</h3><p>{H(row['answer'])}</p><div class="notice"><strong>Bezpieczeństwo:</strong> {H(row['safety'])}</div></section>'''
    return s + contact(row, True) + footer()


def symptoms(row, i):
    s = head(row, 'objawy.html', 'Objawy — ' + row['title'], row['signal1'] + '. ' + row['signal2'], i) + nav(row)
    s += f'''<header class="hero"><div class="eyebrow">{H(row['brand'])} · przewodnik objawów</div><h1>Co oznacza ten objaw?</h1><p>{H(row['strap'])}</p><a class="button" href="#kontakt">Wyślij opis awarii</a></header>'''
    for n in range(1,4):
        check = row['check1'] if n%2 else row['check2']
        s += f'''<section><div class="split"><div><p class="eyebrow">Sygnał 0{n}</p><h2>{H(row[f'signal{n}'])}</h2><p>{H(row[f'detail{n}'])}</p><p><strong>Kierunek sprawdzenia:</strong> {H(check)}. Sam objaw nie przesądza o wymianie części; wynik oględzin rozstrzyga zakres pracy.</p></div><div class="card"><h3>Co przekazać serwisowi</h3><p>{H(row['prep'])}. Dodaj datę pierwszego wystąpienia i opis ostatnich zmian.</p></div></div></section>'''
    s += f'''<section><h2>Po diagnozie</h2><p>{H(row['check2'])}. Dopiero wynik pozwala odróżnić korektę ustawienia od naprawy lub wymiany. Jeśli urządzenie ma dokumentację i procedurę testu, używamy jej jako punktu odniesienia.</p><div class="notice"><strong>Nie ryzykuj:</strong> {H(row['safety'])}</div><p><a href="przygotowanie.html">Przejdź do poradnika zgłoszenia →</a></p></section>'''
    return s + contact(row) + footer()


def guide(row, i):
    s = head(row, 'przygotowanie.html', 'Przygotowanie zgłoszenia — ' + row['title'], row['prep'] + '. ' + row['safety'], i) + nav(row)
    s += f'''<header class="hero"><div class="eyebrow">{H(row['brand'])} · poradnik</div><h1>Przygotuj zgłoszenie serwisowe</h1><p>{H(row['strap'])}</p><a class="button" href="#kontakt">Przejdź do formularza</a></header>'''
    s += f'''<section><h2>Informacje, które skracają rozpoznanie</h2><div class="grid"><div class="card"><b>Model i warunki</b><p>{H(row['prep'])}. Podaj, gdzie pracuje urządzenie i czy można je bezpiecznie wyłączyć.</p></div><div class="card"><b>Moment awarii</b><p>{H(row['signal1'])}. Dodaj, czy sytuacja występuje za każdym razem oraz jak zmieniał się objaw.</p></div><div class="card"><b>Historia</b><p>Wymień ostatnie regulacje, wymienione części lub zmianę sposobu używania. Nie kasuj historii alarmów przed wykonaniem zdjęcia.</p></div></div></section>'''
    s += f'''<section><h2>Bezpieczne przygotowanie miejsca</h2><p>{H(row['safety'])}</p><p>Wyznacz dostęp do urządzenia i przygotuj dokumentację producenta, jeśli jest dostępna. Czynności wymagające kwalifikacji, pomiarów albo podtrzymania ciężkiego elementu zostaw serwisowi. Nie obiecujemy naprawy bez wstępnej kwalifikacji warunków pracy.</p></section>'''
    s += f'''<section><h2>Co sprawdzamy na początku?</h2><p>{H(row['check1'])}. {H(row['check2'])}. Zakres tych czynności zależy od modelu, stanu urządzenia i zasad bezpieczeństwa na miejscu.</p><h3>{H(row['question'])}</h3><p>{H(row['answer'])}</p><p><a href="objawy.html">Wróć do listy objawów →</a></p></section>'''
    return s + contact(row) + footer()


OUT.mkdir(exist_ok=True)
for i, row in enumerate(rows):
    path = OUT / row['slug']
    path.mkdir(exist_ok=True)
    (path / 'index.html').write_text(home(row, i), encoding='utf-8')
    (path / 'objawy.html').write_text(symptoms(row, i), encoding='utf-8')
    (path / 'przygotowanie.html').write_text(guide(row, i), encoding='utf-8')

groups = list(dict.fromkeys(r['category'] for r in rows))
catalog = '''<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="google-site-verification" content="eTpZy4AWz_bjYhj7CrFZfNtb6UFb7ZDn2LKTU_ws-Zs"><meta name="viewport" content="width=device-width, initial-scale=1"><title>25 portali serwisowych | MSW Warszawa</title><meta name="description" content="Katalog 25 specjalistycznych portali MSW: ślusarz, spawacz, elektryk do domu i serwis maszyn. Warszawa i okolice."><link rel="canonical" href="''' + BASE + '''"><style>*{box-sizing:border-box}body{margin:0;background:#101722;color:#edf2f8;font:16px/1.6 Arial,sans-serif}main{max-width:1200px;margin:auto;padding:24px}a{color:#ffb5a8}header{padding:55px 30px;background:linear-gradient(140deg,#253448,#101722);border-top:7px solid #e43b4a;border-radius:16px}h1{font-size:clamp(35px,5vw,65px);line-height:1.1}section{padding:25px 0}section h2{border-bottom:1px solid #445365;padding-bottom:12px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:17px}.card{display:block;color:white;text-decoration:none;background:#1d2a39;border:1px solid #445365;border-radius:15px;padding:22px}.card:hover,.card:focus-visible{border-color:#e43b4a}.card small{color:#ffa9a2}footer{margin-top:30px;font-size:13px;color:#c1cbd6}</style></head><body><main><header><small>MSW · MOBILNY SERWIS WARSZAWA</small><h1>25 specjalistycznych portali</h1><p>Ślusarstwo, spawanie, elektryka domowa oraz maszyny i automatyka. Każdy temat ma własną ofertę, opis objawów i poradnik zgłoszenia.</p><p>Warszawa i okolice · <a href="tel:+48570933114">570 933 114</a></p></header>'''
for group in groups:
    catalog += '<section><h2>' + H(group) + '</h2><div class="grid">'
    for row in rows:
        if row['category'] == group:
            catalog += f'<a class="card" href="{H(row["slug"])} /"><small>{H(row["brand"])}</small><h3>{H(row["title"])}</h3><p>{H(row["strap"])}</p><strong>Otwórz portal →</strong></a>'.replace(' /"','/"')
    catalog += '</div></section>'
catalog += '<footer>MSW mobilny serwis Warszawa i okolice · <a href="https://mobilny-serwis-warszawa.pl/">mobilny-serwis-warszawa.pl</a> · <a href="https://mobilnyserwiswarszawa.pl/">mobilnyserwiswarszawa.pl</a></footer></main></body></html>'
(OUT / 'index.html').write_text(catalog, encoding='utf-8')
urls = [BASE]
for row in rows:
    urls.extend(BASE + row['slug'] + '/' + suffix for suffix in ('', 'objawy.html', 'przygotowanie.html'))
(OUT / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join('  <url><loc>' + xml_escape(url) + '</loc></url>\n' for url in urls) + '</urlset>\n', encoding='utf-8')
(OUT / 'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: ' + BASE + 'sitemap.xml\n', encoding='utf-8')
print(f'Built {len(rows)} portals, {len(urls)} URLs in {OUT}')
