# TopSpeech Health – Daily Lesson Prototype
### Engineer Assignment · Rhotacism R-Sound Program

A polished, PWA-ready daily lesson experience for speech therapy — built in pure HTML, CSS, and vanilla JS. No frameworks, no build step. Open and ship.

---

## Live Demo

> (https://6a06b3c1bc978eb428e8c3ed--jade-tartufo-f48da2.netlify.app/)

---

## Project Structure

```
assignment/
├── index.html      ← App shell + PWA meta tags
├── styles.css      ← All visual design (tokens, animations, layouts)
├── app.js          ← All interaction logic (cards, transitions, breathe, complete)
├── manifest.json   ← PWA installability manifest
├── sw.js           ← Service worker (offline cache)
├── vercel.json     ← Vercel static deployment config
├── netlify.toml    ← Netlify deployment config
└── README.md       ← This file
```

---

## Run Locally

No build step required. Two options:

**Option A — VS Code Live Server**
1. Open the folder in VS Code
2. Install the "Live Server" extension
3. Right-click `index.html` → "Open with Live Server"

**Option B — Python one-liner**
```bash
cd assignment
python -m http.server 8080
# then open http://localhost:8080
```

**Option C — Node serve**
```bash
npx serve .
```

---

## Deploy

### Netlify (drag & drop)
1. Go to [app.netlify.com](https://app.netlify.com)
2. Drag the entire `assignment/` folder into the deploy zone
3. Done — you'll get a live URL instantly

### Netlify (CLI)
```bash
npm install -g netlify-cli
netlify deploy --prod --dir .
```

### Vercel
```bash
npm install -g vercel
vercel --prod
```

### GitHub Pages
```bash
git init && git add . && git commit -m "init"
git remote add origin <your-repo-url>
git push -u origin main
# Enable Pages in repo Settings → Pages → Branch: main / root
```

---

## The 4 Exercise Cards

| # | Type | Description |
|---|------|-------------|
| 1 | **Listen & Repeat** | Word "Red" with a fake audio player. Tap "I said it" to confirm and advance. |
| 2 | **Pick the R Sound** | 4-word grid — find the 2 R words (Rabbit, Rocket). Wrong taps trigger the Breathe moment. |
| 3 | **Mirror Practice** | Mocked camera viewfinder with a face silhouette + posture tips. Tap "Done" to advance. |
| 4 | **Sentence Challenge** | Full sentence with R-words highlighted in teal. Self-rate with 👍/👎. Thumbs down → Breathe. |

---

## Design Choices

### Color palette
Warm teal (`#2a9d8f`) + soft green (`#57cc99`) + cream (`#faf8f4`). Deliberately calm — no aggressive reds or high-contrast gamification colors. Speech therapy users are often anxious; the color story says "safe space."

### Typography
Inter (Google Fonts CDN) — clean, legible, no serifs that feel clinical. Large touch targets (min 48px height) throughout for comfortable mobile use.

### Progress bar
A single fluid fill bar rather than discrete circles — it communicates momentum rather than "how many steps left" which can feel daunting. The spring-eased (`cubic-bezier(.34,1.56,.64,1)`) animation makes advancing feel physically satisfying.

### Card transitions
300ms slide-left + fade-out / slide-right + fade-in. Keeps spatial orientation clear (you're always moving forward) without being flashy.

### Lesson complete
XP counter animates from 0 to earned value, streak flame pulses, and confetti rains in brand colors — all CSS/JS, no libraries.

---

## Task 01 — Duolingo Audit Notes

**What Duolingo gets right (keep):**
- Progress bar that fills with each answer — satisfying and goal-anchoring
- Clean, single-question-per-screen focus — no cognitive overload
- Immediate positive reinforcement after correct answers
- Lesson-end celebration that feels genuinely earned

**What we deliberately change for speech therapy:**

- ❌ **Duolingo uses a red shake + broken heart for wrong answers.** For someone with rhotacism, a wrong answer isn't a game mistake — it's a real vulnerability moment. We replace this entirely with the Breathe overlay.
- ❌ **Duolingo's colors are high-energy (green, orange, electric blue).** These signal competition and speed. Our palette signals safety, trust, and calm — closer to Headspace than Duolingo.
- ❌ **Duolingo counts lives/hearts.** This creates fear of failure. We removed all punitive mechanics. There are no lives, no timers, no countdown pressure.
- ✅ **We keep XP and streaks** because extrinsic motivation still matters, but we frame them as "consistency rewards" rather than scores.
- ✅ **We keep card-by-card progression** — it's the right unit of focus for a 5-minute daily habit.

---

## Task 03 — Innovation: The "Compassionate Breathe" Moment

**What it is:** When a user taps an incorrect word (Type B) or rates themselves poorly (Type D), instead of showing a red error or a broken heart, a full-screen breathing overlay appears for 4 seconds. It shows an animated circle slowly expanding and contracting with the message *"That was a tough one. Let's take a breath together."* A countdown quietly ticks, then the overlay fades and returns the user to the same card — reset, no trace of the mistake.

**Why it matters:** Rhotacism users have often spent years feeling ashamed of their speech. Traditional error feedback — even a subtle red flash — can trigger the same anxiety loop they're trying to break. The Breathe moment does something Duolingo never does: it acknowledges that the task was hard, gives the nervous system a moment to regulate, and returns the user to the attempt without penalty or memory of failure. This is grounded in trauma-informed design and evidence from anxiety-reduction research in clinical settings. It's the interaction I'm most proud of.

---

## PWA Details

- `manifest.json` — installable, standalone display, theme color `#2a9d8f`
- `sw.js` — cache-first strategy, precaches all 5 assets for offline use
- `<meta name="apple-mobile-web-app-capable">` — iOS home screen installability
- `<meta name="theme-color">` — teal browser chrome on Android

---

*Built for TopSpeech Health · May 2026*
