# Valorform — Domain Authority Roadmap

Domain Authority (Moz DA) and equivalents (Ahrefs DR, Semrush AS) are computed
from your **external backlink profile**. No on-page code change moves them —
only earning links from other reputable sites does. This document is the
playbook to execute off-platform.

---

## 1. Baseline — capture before doing anything

Run these once and record the numbers in a spreadsheet:

| Metric | Tool | Target after 6 months |
|---|---|---|
| Semrush Authority Score | Semrush → Domain Overview | +8–12 pts |
| Ahrefs Domain Rating | Ahrefs Site Explorer | +5–10 pts |
| Moz Domain Authority | Moz Link Explorer | +5–8 pts |
| Referring domains | any of the above | +30–50 net new |
| Do-follow / no-follow ratio | Semrush Backlink Analytics | maintain ≥60% do-follow |
| Toxic score | Semrush Backlink Audit | keep <10% |

I can pull the Semrush numbers on demand — just ask.

---

## 2. Backlink target list (Munich + sports science)

### Local Munich / Bavaria directories (quick wins, DR 30–60)
- muenchen.de business directory
- gelbeseiten.de, dasoertliche.de
- Yelp Munich, Google Business Profile (already claimed?), Bing Places
- meinestadt.de München, muenchen-fitness.de
- fitogram.de trainer directory
- Trainer directories: bodylife.com, TrainerJournal.de

### Sports science / performance publications (DR 50–80)
- runnersworld.de, triathlon.de, tour-magazin.de (cycling)
- mensfitness.de, fitforfun.de
- Sportwissenschaft.de, Deutsche Sporthochschule blog guest posts
- Podcasts: "Lauf mal drüber", "Endurance Innovation", "PerformanceCoach"

### Athlete-community platforms (niche relevance > DR)
- Strava club page + weekly stories
- TrainingPeaks coach directory (paid but authoritative)
- FinalSurge, TrainerRoad forums (subtle expertise, not spam)

### English-language link magnets (grow international relevance)
- Reddit: r/AdvancedRunning, r/velo, r/Triathlon — answer VO2/lactate questions, link when asked
- HARO / Qwoted / SourceBottle — respond to journalist queries tagged "fitness", "endurance", "VO2 max", "personal trainer"
- Guest posts on medium.com/@PublicationName in performance-training vertical

---

## 3. Content-led link magnets (make people want to link)

Your `/guides/vo2-max` page is the seed. Expand into a pillar and add
siblings — each becomes its own linkable asset:

1. **VO2 Max Explained** (existing) — extend with: methodology comparison
   (Cortex vs COSMED), age-graded percentile tables, downloadable PDF.
2. **Lactate Threshold Testing — Complete Guide** — protocol steps, sample
   report, misconception debunk. Target queries: "lactate test near me",
   "lactate threshold vs LT2".
3. **Periodization for Amateur Athletes** — 16-week block/undulating template
   with a printable spreadsheet. Highly linkable from coach blogs.
4. **Case Study library** — 3–5 anonymized transformation stories with
   before/after graphs (VO2, body comp). Journalists love these.
5. **"Free VO2 Max Estimator" tool** — a JS calculator (Cooper test / 1.5-mile
   run inputs → estimated VO2). Interactive tools earn passive backlinks.

Each pillar should be 1500+ words, include a hero graphic, and have an
`Article` JSON-LD block with an `author` and `datePublished`.

---

## 4. Digital PR angles

Pitch these to Munich lifestyle press (Süddeutsche Zeitung magazine section,
Abendzeitung München, Prinz München) and English-language expat outlets
(The Local Germany):

- "Why Munich's amateur runners are getting VO2-tested" — trend piece angle
- Data story: "We analyzed X anonymized lactate tests from Munich athletes,
  here's what we found"
- Expert commentary offer for stories about Oktoberfest fitness, Munich
  Marathon, Bavarian ski season conditioning

---

## 5. Monthly cadence

| Week | Activity | Target |
|---|---|---|
| 1 | Publish one new pillar article or case study | 1/mo |
| 2 | HARO/Qwoted responses (30 min/day M–F) | 3–5 pitches/wk, aim 1 placement/mo |
| 3 | Directory + local citation cleanup, 5 new listings | 5/mo |
| 4 | Outreach: 20 personalized guest-post pitches | 20/mo → 2–4 accepted |

Realistic result: **+3–8 referring domains per month**, DR/AS rising
1–2 pts per quarter. Anything faster is either paid links (risk) or
massive PR wins.

---

## 6. What to avoid — will get you penalized

- ❌ PBNs (Private Blog Networks) — Google detects footprints, results in
  manual action.
- ❌ Fiverr "500 backlinks for $10" services — 100% toxic profiles.
- ❌ Reciprocal link schemes ("I link you, you link me" at scale).
- ❌ Comment spam, forum-signature spam.
- ❌ Buying expired domains to redirect (unless done with SEO-audit-grade
  care).
- ❌ Exact-match anchor text at scale — keep anchor distribution natural
  (brand > naked URL > topical > exact-match).

---

## 7. Quarterly review

Every 3 months:
1. Re-pull baseline metrics.
2. Run Semrush Backlink Audit → disavow toxic links (Google Search Console
   → Disavow tool).
3. Update this document with what worked / what didn't.
4. Adjust content pillar priorities based on which pages are earning links.

---

**TL;DR:** DA is earned, not coded. Publish 1 linkable asset/month, respond
to 3–5 HARO queries/week, pitch 20 guest posts/month, avoid link-buying,
review quarterly. Expect meaningful movement in 6–9 months, not 6–9 weeks.
