# AI Mastery Lab

A free, 8-week, hands-on path from AI user to AI builder, in **English and French**.
It is a guided programme, not a menu: every week is required, in order, and each ends with a quiz.
Everything runs in the browser. There is no server and no account. Progress is saved on each learner's own device.

## What learners get
- **Today:** one clear next step, a day streak and time studied.
- **Learn:** 8 weeks that unlock in order. Each week's day-by-day plan combines the daily task and its helpful links (English and French in equal share, with the number of video links shown per day), task hints, a summary of the finished week with an estimated finish date, and a challenge.
- **Quiz:** each quiz draws 12 questions at random from a bank of 16 per week, so retakes feel fresh. Missed questions are collected with their explanations.
- **Spaced review:** a no-score mix of 5 questions taken from every week already passed, to keep earlier lessons fresh.
- **Tutor:** an AI tutor that knows the current step. Learners add their own free API key (Gemini, Groq or OpenRouter).
- **Practice:** Python in the browser, a prompt builder and a focus timer.
- **Workspace:** searchable notes, the four portfolio projects with milestones (plus your own), backup and restore, and a printable certificate earned by finishing all 8 weeks and quizzes.
- **Glossary and "Before you start":** a searchable EN/FR glossary of key terms, and a short orientation page on what AI does well, where it fails and the privacy rules.
- **Offline:** installable as an app (install button appears when the browser allows it); lessons, quizzes and progress work without internet once loaded.
- **EN / FR:** the whole interface and the full curriculum switch language.

## Run locally
    python3 -m http.server 8000
Then open http://localhost:8000 (opening `index.html` directly will not work, because the app loads its data files).

## Publish with GitHub Pages
1. Push this folder to a GitHub repository (branch `main`).
2. In the repo go to **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs the tests and then deploys. The site appears at `https://<you>.github.io/<repo>/`.

## Customise the course
| What | Where |
|---|---|
| Lessons (English / French) | `data/curriculum.json`, `data/curriculum.fr.json` |
| Quiz questions (16 per week; each quiz draws 12 at random) | `data/quizzes.json`, `data/quizzes.fr.json` |
| Helpful links | `data/resources.json`, `data/resources.fr.json` |
| Portfolio projects | `data/projects.json`, `data/projects.fr.json` |
| Glossary (English / French) | `data/glossary.json`, `data/glossary.fr.json` |
| Interface text (French) | `js/i18n.js` |

Keep the English and French files in step: the same number of weeks, tasks and milestones. Run `npm install` then `npm test` to check.
Quiz files use one convention: the correct answer is listed first (it is shuffled when shown).
When you publish changes, bump `CACHE` in `sw.js` so learners' offline copies refresh.

## Privacy and data
- Progress, notes and quiz results stay in the learner's browser (`localStorage`). Learners can download and restore a backup.
- The AI tutor sends the learner's messages, with the current lesson context, directly to the provider they choose, using their own key. Keys are kept in the browser and are never included in backups. Advise learners to use their own device.
- Python runs in the browser through Pyodide (downloaded from a CDN on first use, about 10 MB). It cannot read files or use `input()`.

## How it is built
Plain HTML, CSS and JavaScript (ES modules). No build step, no framework.
`js/app.js` (screens), `js/store.js` (saved data), `js/i18n.js` (EN/FR), `js/ai.js` (tutor), `js/quiz.js` (quizzes), `js/pyrunner.js` (Python worker), `sw.js` (offline).

## Testing
    npm install
    npm test
Runs data-integrity checks and walks the main learner journeys in a simulated browser (jsdom).

On a machine without Node.js, the data half can be checked with Python alone:
    python tests/data_check.py

## Known limits
- Quizzes are multiple choice and graded in the browser, so they guide learning rather than certify it.
- Free AI plans have rate limits set by each provider.
- Resource links are curated starting points (many are YouTube searches) and may change over time.

## Licence
MIT. See `LICENSE`.
