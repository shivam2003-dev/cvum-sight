# Lesson writing brief (BITS sem 3 exam courses)

Reader: a working student with an exam in 4 days. Simple English, short sentences, friendly, a bit of fun
(everyday analogies). Explain every term the first time. Teach, do not just list bullets.

Sources: the session slides and the lecture transcript(s). Slides give the scope; the transcript shows what the
professor stressed, the examples worked in class and anything said about the exam. Write in your OWN words:
no copying slide or transcript sentences, no names of students, no class chatter. The site is public.
Transcripts are auto-generated, so check odd terms against the slides. Do not invent exam hints.

Length: 1800-2500 words per lesson.

Output one HTML fragment per lesson (no <html>/<head>/<body>/<h1>):
<!-- title: Lesson title -->
<!-- summary: one plain sentence -->
<p class="bm-tldr">What this lesson is about, in 2 lines.</p>
<h2 id="...">...</h2>  (6-9 sections, unique ids; use <h3> freely)
- every formula in MathJax \( \) or \[ \], with each symbol explained and one worked numerical example
- tables: <div class="table-wrap"><table class="papers">...</table></div>
- at least one inline SVG diagram in <div class="diagram-container"><svg viewBox="0 0 680 H">...</svg><p class="diagram-label">Fig 1 — ...</p></div>.
  SVG text: font-family 'Kalam', cursive; text fill #1a1a1a/#444444/#b8860b; boxes fill #f5f5f0 or #fffdf0;
  stroke #888880/#b8860b; rx as an attribute. Keep text inside its boxes.
- <div class="bm-note"> for "professor stressed this" / "exam tip" notes (only if the transcript supports it)
- <h2 id="check">Check yourself</h2>: 6-8 exam-style questions, each <details><summary>question</summary><p>answer</p></details>
- finally <section class="cram"><h2 id="cram">Remember this</h2><ul>8-12 tight points and key formulas</ul></section>
