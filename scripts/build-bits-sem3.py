#!/usr/bin/env python3
"""Build the BITS semester-3 course pages from content/bits-sem3/<course>/l*.html.

Each fragment starts with <!-- title: ... --> and <!-- summary: ... -->, then body HTML.
A <section class="cram"> in each lesson is also collected into the revision sheet.
"""
import html, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "content" / "bits-sem3"
OUT = ROOT / "site" / "bits"
V = json.loads((ROOT / "site" / "shared-asset-versions.json").read_text())

COURSES = [
    ("nlp", "nlp-applications", "nlpa", "NLP Applications", "AIMLCZG519",
     "Spell check, RAG, question answering, chatbots and sentiment analysis."),
    ("mlops", "mlops", "mlops", "MLOps", "AIMLCZG523",
     "Taking a model from notebook to production and keeping it healthy."),
    ("robotics", "ai-ml-robotics", "airob", "AI and ML for Robotics", "AIMLCZG528",
     "How robots sense, move, plan and learn."),
    ("qml", "quantum-machine-learning", "qml", "Quantum Machine Learning", "AIMLCZG",
     "Qubits, quantum circuits and learning with them."),
]

STYLE = """<style>.bm-tldr{border-left:3px solid #f0c040;padding:6px 0 6px 14px;margin:0 0 22px;color:var(--ink-faint)}.bm-note{border:1px solid var(--rule,#d8cfb8);border-radius:8px;padding:14px 16px;margin:20px 0;background:rgba(201,100,66,.07)}h2{scroll-margin-top:20px;margin-top:38px}h3{margin-top:24px}.cram{border:1.5px solid #f0c040;border-radius:9px;padding:4px 18px 14px;margin:36px 0}table.papers{width:100%;border-collapse:collapse;margin:16px 0}table.papers th,table.papers td{border:1px solid var(--rule,#d8cfb8);padding:8px 10px;text-align:left;vertical-align:top;line-height:1.5}table.papers th{background:rgba(148,138,120,.10)}.table-wrap{overflow-x:auto}details{border:1px solid var(--rule,#d8cfb8);border-radius:8px;padding:10px 14px;margin:10px 0}summary{cursor:pointer;font-weight:700}.diagram-container svg{max-width:100%;height:auto}mjx-container{font-size:108%!important}mjx-container[display="true"]{overflow-x:auto;overflow-y:hidden;padding:14px 12px;margin:18px 0!important;border-left:3px solid #f0c040;border-radius:6px;background:rgba(240,192,64,.09)}li mjx-container,td mjx-container{max-width:100%}.question{border:1px solid var(--rule,#d8cfb8);border-radius:8px;padding:10px 16px;margin:14px 0;background:rgba(148,138,120,.08)}</style>"""

MATHJAX = """<script>MathJax={tex:{inlineMath:[['\\\\(','\\\\)']],displayMath:[['\\\\[','\\\\]']]},options:{skipHtmlTags:['script','noscript','style','textarea','pre','code']}};</script><script defer src="https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-chtml.js"></script>"""


def page(title, main, toc):
    layout = "layout has-toc" if toc else "layout"
    panel = '<aside class="toc-panel"><p class="toc-panel-label">// on this page</p><nav id="toc-nav"></nav></aside>' if toc else ""
    kind = "discover-resource-detail" if toc else "discover-collection"
    active = ' class="active"'
    nav = "".join(f'<a href="../{h}.html"{active if h == "discover" else ""}>{t}</a>' for h, t in [
        ("index", "Home"), ("series", "Series"), ("ai-native", "AI Native"), ("revision-notes", "Revision Notes"),
        ("archive", "Archive"), ("paperjuice", "Paper Juice"), ("discover", "Discover"), ("about", "About")])
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{html.escape(title)} — cvam.sight</title>
<link rel="stylesheet" href="../style.css?v={V['style.css']}">
<link rel="stylesheet" href="../discover-tree.css?v=1">
<script src="/theme-init.js?v={V['theme-init.js']}"></script>
<link rel="icon" type="image/svg+xml" href="../assets/favicon.svg">
<script defer src="/_vercel/speed-insights/script.js"></script>
<script defer src="/_vercel/insights/script.js"></script>
{MATHJAX}
{STYLE}
</head>
<body class="{kind} discover-bits-page">
<div class="progress-bar"></div>
<div class="{layout}">
<aside class="sidebar"><a href="../index.html" class="logo"><span class="dot"></span> cvam.sight</a><p class="sidebar-sub">blog from a devops + ml apprentice</p><nav>{nav}</nav><div class="sidebar-footer"><p class="sidebar-stat" id="site-readers"></p><a href="https://www.linkedin.com/in/shivam-kumar2003/" target="_blank">LinkedIn</a><a href="mailto:shivam.sk2003@gmail.com">Email</a></div></aside>
<div class="page">
{main}
<footer class="footer"><span>&copy; cvam — written in plaintext, served warm</span></footer>
</div>
{panel}
</div>
<script src="../posts.js?v=2"></script><script src="../stats.js?v=2"></script><script src="../app.js?v={V['app.js']}"></script><script defer src="../settings.js?v={V['settings.js']}"></script><script defer src="../reader.js?v={V['reader.js']}"></script>
</body>
</html>
"""


def article(back, backlabel, h1, body, nav):
    return f"""<article><div class="post-header"><p class="meta"><a href="{back}" style="color:var(--ink-faint);text-decoration:none">&larr; {backlabel}</a></p><h1>{h1}</h1></div>
<div class="post-body">{body}</div><div class="post-nav">{nav}</div></article>"""


def card(href, cat, title, text):
    return f'<a href="{href}" class="post-card series-promo-card"><span class="cat">{cat}</span><h3>{title}</h3><p class="card-excerpt">{text}</p></a>'


for key, hub, prefix, name, code, blurb in COURSES:
    lessons = []
    for f in sorted((SRC / key).glob("l*.html")):
        raw = f.read_text()
        title = re.search(r"<!--\s*title:\s*(.*?)\s*-->", raw).group(1)
        summary = re.search(r"<!--\s*summary:\s*(.*?)\s*-->", raw).group(1)
        body = re.sub(r"<!--\s*(title|summary):.*?-->\s*", "", raw)
        lessons.append((f.stem, title, summary, body))
    papers = []
    for f in sorted((SRC / key).glob("p*.html")):
        raw = f.read_text()
        title = re.search(r"<!--\s*title:\s*(.*?)\s*-->", raw).group(1)
        summary = re.search(r"<!--\s*summary:\s*(.*?)\s*-->", raw).group(1)
        papers.append((f.stem, title, summary, re.sub(r"<!--\s*(title|summary):.*?-->\s*", "", raw)))
    if not lessons and not papers:
        continue
    hub_url, rev_url = f"/bits/{hub}.html", f"/bits/{prefix}-revision.html"
    urls = [f"/bits/{prefix}-{stem}.html" for stem, *_ in lessons]
    for i, (stem, title, summary, body) in enumerate(lessons):
        prev = f'<a href="{urls[i-1] if i else hub_url}">&larr; {"previous" if i else "course home"}</a>'
        nxt = f'<a href="{urls[i+1] if i + 1 < len(urls) else rev_url}">{"next lesson" if i + 1 < len(urls) else "revision sheet"} &rarr;</a>'
        (ROOT / "site" / urls[i].lstrip("/")).write_text(page(f"{title} — {name}", article(hub_url, name, title, body, prev + nxt), True))
    paper_cards = ""
    for stem, title, summary, body in papers:
        url = f"/bits/{prefix}-{stem}.html"
        (ROOT / "site" / url.lstrip("/")).write_text(page(f"{title} — {name}", article(hub_url, name, title, body, f'<a href="{hub_url}">&larr; course home</a>'), True))
        paper_cards += card(url, "solved paper", title, summary)
    cram = ""
    for i, (stem, title, summary, body) in enumerate(lessons):
        for block in re.findall(r'<section class="cram">(.*?)</section>', body, re.S):
            block = re.sub(r"<h2[^>]*>.*?</h2>", "", block, flags=re.S)
            cram += f'<h2 id="r{i+1}"><a href="{urls[i]}">{title}</a></h2>{block}'
    if lessons:
        (OUT / f"{prefix}-revision.html").write_text(page(f"Revision sheet — {name}", article(hub_url, name, f"{name}: revision sheet.", cram, f'<a href="{hub_url}">&larr; course home</a>'), True))
    cards = "".join(card(urls[i], f"lesson {i+1}", t, s) for i, (_, t, s, _) in enumerate(lessons))
    if lessons:
        cards += card(rev_url, "last day", "Revision sheet", "Every lesson's must-remember points on one page.")
    main = f"""<p class="meta"><a href="/bits/" style="color:var(--ink-faint);text-decoration:none">&larr; BITS subjects</a></p>
<section><p class="meta">// BITS · SEMESTER 3 · {code}</p><h1>{name}.</h1><p class="excerpt">{blurb}</p>
<div class="bm-note"><strong>4-day plan.</strong> Read the lessons in order, answer each self-check before opening it, then use only the revision sheet on the last day.</div></section>
<p><a href="/bits/sem3-exam-notes.html"><strong>Read the exam notes first &rarr;</strong></a></p>
<hr class="rule"><section class="series-index"><div class="post-grid">{cards}</div></section>"""
    if paper_cards:
        main += f'<section class="series-index"><p class="meta">SOLVED PAPERS</p><div class="post-grid">{paper_cards}</div></section>'
    (OUT / f"{hub}.html").write_text(page(f"{name} — BITS Semester 3", main, False))
    print(name, len(lessons), "lessons", len(papers), "papers")


notes = SRC / "exam-notes.html"
if notes.exists():
    (OUT / "sem3-exam-notes.html").write_text(page("Exam notes: BITS Semester 3", article("/bits/", "BITS subjects", "Semester 3: what to keep in mind for the exam.", notes.read_text(), '<a href="/bits/">&larr; BITS subjects</a>'), True))

# keep the semester 3 pages listed in the sitemap
sitemap = ROOT / "site" / "sitemap.xml"
xml = sitemap.read_text()
base = re.search(r"<loc>(https://[^/<]+)", xml).group(1)
prefixes = tuple(c[2] + "-" for c in COURSES)
hubs = [c[1] for c in COURSES] + ["sem3-exam-notes"]
for f in sorted(OUT.glob("*.html")):
    if f.stem.startswith(prefixes) or f.stem in hubs:
        url = f"{base}/bits/{f.stem}"
        if f"<loc>{url}</loc>" not in xml:
            xml = xml.replace("</urlset>", f"  <url><loc>{url}</loc></url>\n</urlset>")
sitemap.write_text(xml)
