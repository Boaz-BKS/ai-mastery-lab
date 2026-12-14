import * as S from './store.js';
import * as AI from './ai.js';
import * as I from './i18n.js';
import * as Quiz from './quiz.js';
import * as Py from './pyrunner.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let WEEKS = [], RES = [], QB = [], PRJ = [], GLS = [];
// The goal is context only (used later to tailor the tutor's examples). Every week is required, in order.
const GOALS = { work: ['Work faster with AI at my job'], business: ['Start or grow a business'],
  automate: ['Automate repetitive tasks'], build: ['Build AI apps and tools'] };
// One-time conversion of old positional keys (w0_t0) to stable taskIds (w0_w1t1).
function migrateTasks() {
  if (!WEEKS.length) return;
  S.set(s => {
    const conv = obj => {
      const out = {};
      for (const k in obj) {
        const m = k.match(/^w(\d+)_t(\d+)$/);
        const id = m && WEEKS[+m[1]]?.taskIds?.[+m[2]];
        out[id ? 'w' + m[1] + '_' + id : k] = obj[k];
      }
      return out;
    };
    s.tasks = conv(s.tasks); s.taskNotes = conv(s.taskNotes);
    if (s.onboarded && !s.startedAt) s.startedAt = Date.now();
  }, { silent: true });
}
function finishDate() {
  const { t, d } = totals(); if (!t || d === t) return null;
  const days = Math.ceil((t - d) / t * WEEKS.length * 7 * 2 / S.get().dailyTarget);
  const x = new Date(); x.setDate(x.getDate() + days);
  return x.toLocaleDateString(I.lang() === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' });
}
function tip(i, w) {
  const l = S.get().level;
  if (l === 'code' && (w.tag === 'DEVELOPMENT' || w.tag === 'DÉVELOPPEMENT')) return 'Your coding experience will make this week quicker. Still complete every task and the challenge.';
  if (l === 'beginner' && i === 0) return 'New to AI? Do the tasks in order. Each one should take 20 to 40 minutes.';
  return '';
}

/* ---------- progress helpers ---------- */
// Progress keys use the week's stable taskIds, so saved progress survives
// reordering or rewriting of task texts in the curriculum.
const tk = (w, t) => 'w' + w + '_' + WEEKS[w].taskIds[t];
const isDone = (w, t) => !!S.get().tasks[tk(w, t)];
const weekDone = w => WEEKS[w].tasks.filter((_, i) => isDone(w, i)).length;
const weekPct = w => Math.round(weekDone(w) / WEEKS[w].tasks.length * 100);
const totals = () => WEEKS.reduce((a, w, i) => ({ t: a.t + w.tasks.length, d: a.d + weekDone(i) }), { t: 0, d: 0 });
const dayKey = (d = new Date()) => d.toLocaleDateString('en-CA');
function streak() {
  const a = S.get().activity; let n = 0, d = new Date();
  if (!a[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (a[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const quizOn = () => true;   // every week ends with a quiz (built-in bank, so no AI key needed)
const quizPassed = w => !!S.get().quizzes[w]?.passed;
const weekTasksDone = w => weekDone(w) === WEEKS[w].tasks.length;
function nextStep() {
  for (let w = 0; w < WEEKS.length; w++) {
    for (let t = 0; t < WEEKS[w].tasks.length; t++) if (!isDone(w, t)) return { w, t };
    if (quizOn() && !quizPassed(w)) return { w, quiz: true };
  }
  return null;
}
const unlocked = i => { for (let w = 0; w < i; w++) if (!weekTasksDone(w) || (quizOn() && !quizPassed(w))) return false; return true; };
const setTask = (w, t, v) => unlocked(w) && S.set(s => { s.tasks[tk(w, t)] = v; if (v) s.activity[dayKey()] = true; });

function toast(msg) {
  const el = $('#toast'); el.textContent = I.t(msg); el.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 2200);
}
// Quiet announcements for screen readers (toasts are too loud for every checkbox).
const announce = msg => { const el = $('#a11y'); if (el) el.textContent = I.t(msg); };

/* ---------- views ---------- */
function viewToday() {
  const s = S.get(), n = nextStep(), { t, d } = totals(), h = new Date().getHours();
  const hello = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const mins = s.minutes[dayKey()] || 0, fin = finishDate();
  const card = n && n.quiz ? `
    <article class="next">
      <p class="ctx">Week ${n.w + 1} of ${WEEKS.length} · ${esc(WEEKS[n.w].title)}</p>
      <h2>Take the Week ${n.w + 1} quiz</h2>
      <p class="sub">${Quiz.COUNT} questions on this week. Score 80% or more to move on. You can retake it with new questions.</p>
      <div class="row"><a class="btn solid" href="#/quiz/${n.w}">Start the quiz</a><a class="btn ghost" href="#/learn/${n.w}">Review the week</a></div>
    </article>` : n ? `
    <article class="next">
      <p class="ctx">Week ${n.w + 1} of ${WEEKS.length} · ${esc(WEEKS[n.w].title)}</p>
      <h2>${esc(WEEKS[n.w].tasks[n.t])}</h2>
      <p class="sub">Step ${n.t + 1} of ${WEEKS[n.w].tasks.length} this week.${fin ? ` At ${s.dailyTarget} h a day, you could finish around ${fin}.` : ''}</p>
      <textarea class="quicknote" data-note="${n.w},${n.t}" rows="2" aria-label="Note for this step" placeholder="Jot down what you learned or where you got stuck (optional)">${esc(s.taskNotes[tk(n.w, n.t)] || '')}</textarea>
      <div class="row">
        <button class="btn solid" data-done="${n.w},${n.t}">Mark as done</button>
        <a class="btn ghost" href="#/learn/${n.w}">See this week's plan</a>
        <a class="btn ghost" href="#/tutor">Ask the tutor</a>
      </div>
    </article>` : `
    <article class="next"><h2>Every task is done.</h2>
      <p class="sub">Revisit a week to polish your projects, or download a backup of your progress.</p>
      <div class="row"><a class="btn solid" href="#/certificate">View your certificate</a><a class="btn ghost" href="#/learn">Browse the weeks</a></div></article>`;
  return `
    <h1>${hello}${s.name ? ', ' + esc(s.name) : ''}.</h1>
    ${card}
    ${passedWeeks().length >= 1 ? `<p class="row"><a class="btn ghost" href="#/review">Spaced review</a><span class="muted small">${passedWeeks().length} week${passedWeeks().length === 1 ? '' : 's'} passed so far</span></p>` : ''}
    ${d === 0 ? `<p class="muted small"><a href="#/start">Before you start: what AI does well and where it fails</a></p>` : ''}
    <dl class="stats">
      <div><dt>Tasks done</dt><dd>${d}<small>/${t}</small></dd></div>
      <div><dt>Day streak</dt><dd>${streak()}</dd></div>
      <div><dt>Studied today</dt><dd>${(mins / 60).toFixed(1)}<small>/${s.dailyTarget} h</small><button class="link" data-log="30">+30 min</button></dd></div>
    </dl>
    ${backupNudge()}
    <h2 class="h">The full programme <small>Complete every week, in order</small></h2>
    <ol class="path">${WEEKS.map((w, i) => `
      <li class="${unlocked(i) ? '' : 'lock'}"><a href="#/learn/${i}"><span class="pt">${esc(w.title)}${n && n.w === i ? '<em class="focus">Up next</em>' : ''}</span>
      <span class="bar-track"><span style="width:${weekPct(i)}%"></span></span>
      <span class="pp">${weekPct(i)}%</span></a></li>`).join('')}</ol>`;
}

function quizBlock(i) {
  if (!unlocked(i)) return '';
  const r = S.get().quizzes[i]; let body;
  if (!weekTasksDone(i)) body = '<p class="muted">Finish all tasks to unlock the weekly quiz.</p>';
  else if (r?.passed) body = `<p>Passed. Best score: ${r.best}%</p>${missedBlock(r)}<a class="btn ghost" href="#/quiz/${i}">Retake the quiz</a>`;
  else body = `<p class="muted">Score 80% or more to unlock the next week.</p><a class="btn solid" href="#/quiz/${i}">Start the quiz</a>`;
  return `<h2 class="h">Weekly quiz</h2>${body}`;
}
// After passing, keep the questions the learner missed available for review.
function missedBlock(r) {
  if (!r.missed?.length) return '';
  return `<details class="note"><summary>Review the ${r.missed.length} question${r.missed.length === 1 ? '' : 's'} you missed</summary>
    ${r.missed.map(m => `<p class="why"><b>${esc(m.q)}</b> ${esc(m.why || '')}</p>`).join('')}</details>`;
}

// Rough date you will reach week w, at the pace chosen during setup (2 study days per week at 1 h/day).
function weekEta(w) {
  const s = S.get();
  const daysPerWeek = 14 / s.dailyTarget;
  let days = 0;
  for (let i = 0; i < w; i++) days += (1 - weekPct(i) / 100) * daysPerWeek;
  const x = new Date(); x.setDate(x.getDate() + Math.round(days));
  return x.toLocaleDateString(I.lang() === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long' });
}
// Summary of a finished week: what was done and how it went.
function weekDigest(i) {
  if (!weekTasksDone(i) || !quizPassed(i)) return '';
  const s = S.get(), w = WEEKS[i];
  const notes = Object.keys(s.taskNotes).filter(k => k.startsWith('w' + i + '_')).length;
  const quiz = s.quizzes[i];
  return `<h2 class="h">Week complete</h2><section class="challenge"><ul class="facts">
    <li>Tasks done: ${w.tasks.length} of ${w.tasks.length}</li>
    <li>Quiz best: ${quiz.best}%</li>
    <li>Challenge: ${s.challengeDone.includes(i) ? 'Completed' : 'Not yet'}</li>
    <li>Notes written: ${notes}</li></ul>
    <p class="muted">Come back to the spaced review to keep this week fresh.</p></section>`;
}
function viewLearn(arg) {
  const n = nextStep();
  const asked = arg !== undefined && arg !== '' && Number.isInteger(+arg) ? +arg : (n ? n.w : 0);
  const i = Math.min(Math.max(asked, 0), WEEKS.length - 1);
  const w = WEEKS[i], s = S.get(), lang = s.language, tp = tip(i, w), open = unlocked(i);
  const links = w.resources.map(id => RES.find(r => r.id === id)).filter(r => r && (lang === 'Both' || r.lang === 'Both' || r.lang === lang));
  // Day-by-day carries everything for the week: each daily topic lists its task, then its links.
  // Links are dealt across the 7 days (the week's list interleaves English and French), so both
  // languages land on the same early days.
  const dayLinks = di => links.filter((_, k) => k % w.days.length === di);
  const taskFor = di => di < w.tasks.length ? di : -1;
  return `
    <div class="learn">
      <nav class="weeks" aria-label="Weeks">${WEEKS.map((x, j) => `
        <a href="#/learn/${j}" class="${j === i ? 'on' : ''}" ${j === i ? 'aria-current="page"' : ''}>
          <b>${j + 1}</b><span>${esc(x.title)}<small>${unlocked(j) ? weekPct(j) + '% done' : 'Coming up'}${n && n.w === j ? ' · up next' : ''}</small></span></a>`).join('')}</nav>
      <article class="week">
        <p class="ctx">Week ${i + 1} · ${esc(w.tag)}</p>
        <h1>${esc(w.title)}</h1>
        <p class="lead">${esc(w.desc)}</p>
        ${open ? (tp ? `<p class="tip">${esc(tp)}</p>` : '') : `<p class="tip">Coming up. Finish Week ${n.w + 1} to unlock this week. You can read ahead; tasks open when you get here.</p>`}
        ${open ? weekDigest(i) : ''}
        <h2 class="h">Day by day <small>${weekDone(i)} of ${w.tasks.length} tasks done · ${links.length} ${links.length === 1 ? 'link' : 'links'}${open && weekPct(i) < 100 ? ` · around ${weekEta(i)}` : ''}</small>
        <button class="link" data-act="toggledone">${hideDone ? 'Show completed days' : 'Hide completed days'}</button></h2>
        <ol class="days ${hideDone ? 'hide-done' : ''}">${w.days.map((d, di) => {
          const tj = taskFor(di), ls = dayLinks(di), vids = ls.filter(r => r.type === 'video').length, nt = tj >= 0 ? (s.taskNotes[tk(i, tj)] || '') : '';
          return `<li class="${tj >= 0 && isDone(i, tj) ? 'done' : ''}">
          <p class="daytext">${esc(d)}</p>
          ${tj >= 0 ? `<ul class="tasks"><li><label><input type="checkbox" data-task="${i},${tj}" ${isDone(i, tj) ? 'checked' : ''} ${open ? '' : 'disabled'}><span>${esc(w.tasks[tj])}</span></label>
          ${open && w.hints?.[tj] ? `<details class="note hint"><summary>Hint</summary><p>${esc(w.hints[tj])}</p></details>` : ''}
          ${open ? `<details class="note" ${nt ? 'open' : ''}><summary>${nt ? 'Your note' : 'Add a note'}</summary>
          <textarea data-note="${i},${tj}" rows="3" aria-label="Note for task ${tj + 1}" placeholder="What did you learn? What would you try next?">${esc(nt)}</textarea></details>` : ''}</li></ul>` : ''}
          ${ls.length ? `<ul class="links">${ls.map(r => `<li><a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)}</a><small>${esc(r.type)} · ${esc(r.lang)}</small></li>`).join('')}</ul>
          <p class="meta small vcount">${vids} video ${vids === 1 ? 'link' : 'links'} for this topic</p>` : ''}
        </li>`; }).join('')}</ol>
        ${links.length ? '' : `<p class="muted">No links in your language for this week. Change it in Settings.</p>`}
        ${quizBlock(i)}
        <h2 class="h">You will learn</h2>
        <p class="chips">${w.outcomes.map(o => `<span>${esc(o)}</span>`).join('')}</p>
        <p class="muted small"><a href="#/glossary">Open the glossary</a></p>
        <h2 class="h">Weekly challenge</h2>
        <div class="challenge"><p>${esc(w.challenge)}</p>
          <button class="btn ${s.challengeDone.includes(i) ? 'ghost' : 'solid'}" data-challenge="${i}" ${open ? '' : 'disabled'}>${s.challengeDone.includes(i) ? 'Completed. Undo' : 'Mark challenge complete'}</button></div>
      </article>
    </div>`;
}

/* ---------- tutor ---------- */
let draft = '', pending = false, err = '';
function md(t) {
  const blocks = [];
  let s = esc(t).replace(/```(?:\w+)?\n?([\s\S]*?)```/g, (_, c) => { blocks.push(c); return `\u0000${blocks.length - 1}\u0000`; });
  s = s.replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
  s = s.split(/\n{2,}/).map(p => {
    if (/^\u0000\d+\u0000$/.test(p.trim())) return p.trim();
    const L = p.split('\n');
    return L.every(l => /^\s*[-*] /.test(l)) ? '<ul>' + L.map(l => '<li>' + l.replace(/^\s*[-*] /, '') + '</li>').join('') + '</ul>' : '<p>' + L.join('<br>') + '</p>';
  }).join('');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<pre><code>${blocks[i]}</code></pre>`);
}
function context() {
  const s = S.get(), n = nextStep(), w = n ? n.w : WEEKS.length - 1;
  return { name: s.name, level: s.level, goal: GOALS[s.goal]?.[0], language: I.lang() === 'fr' ? 'French' : 'English', weekNo: w + 1, total: WEEKS.length, week: WEEKS[w],
    tasks: WEEKS[w].tasks.map((t, j) => ({ t, done: isDone(w, j) })), quiz: !!n?.quiz, current: n ? (n.quiz ? 'Preparing for the weekly quiz' : WEEKS[w].tasks[n.t]) : null, note: n && !n.quiz ? s.taskNotes[tk(w, n.t)] : '' };
}
async function sendMsg(text) {
  text = (text || '').trim(); if (!text || pending) return;
  const h = AI.history(); h.push({ role: 'user', text }); AI.saveHistory(h);
  pending = true; err = ''; draft = ''; render();
  try {
    const m = h.slice(-12); while (m.length && m[0].role !== 'user') m.shift();
    const reply = await AI.ask(m, AI.buildSystem(context()));
    const h2 = AI.history(); h2.push({ role: 'assistant', text: reply }); AI.saveHistory(h2);
  } catch (e) { const h2 = AI.history(); h2.pop(); AI.saveHistory(h2); err = I.t(e.message); draft = text; }
  pending = false; render();
}
function aiForm(cfg) {
  return `<div class="aiform">
    <label>AI provider<select id="ai-provider">${Object.entries(AI.PROVIDERS).map(([k, v]) => `<option value="${k}" ${cfg.provider === k ? 'selected' : ''}>${v.name}</option>`).join('')}</select></label>
    <p class="muted small">Get a free key: ${Object.values(AI.PROVIDERS).map(v => `<a href="${v.keyUrl}" target="_blank" rel="noopener">${v.name}</a>`).join(' · ')}. Gemini is the easiest to start with.</p>
    <label>API key<input id="ai-key" type="password" autocomplete="off" placeholder="${cfg.key ? 'Saved. Paste a new key to replace it' : 'Paste your key here'}"></label>
    <details class="note"><summary>Advanced: model name</summary><input id="ai-model" value="${esc(cfg.model)}" placeholder="Default: ${esc(AI.PROVIDERS[cfg.provider].model)}"></details>
    <p class="muted small">Your key stays in this browser, is sent only to the provider you chose, and is not included in backups. Use it only on a device you trust.</p>
    <div class="row"><button class="btn solid" id="b-savekey">Save tutor settings</button>${cfg.key ? '<button class="btn ghost" id="b-clearkey">Remove key</button>' : ''}</div></div>`;
}
function viewTutor() {
  const cfg = AI.config();
  if (!cfg.key) return `<h1>Your tutor</h1><section class="card"><p class="lead">The tutor knows which step you are on and helps you finish it. To switch it on, add a free AI key. It takes about two minutes.</p>${aiForm(cfg)}</section>`;
  const c = context(), msgs = AI.history();
  const chips = ['Explain this step in simple terms', 'Give me a practical example', 'I am stuck. Give me a hint', 'Quiz me on this week'];
  if (c.note) chips.push('Review my note on this step');
  return `<h1>Your tutor</h1>
    <p class="ctx">Helping with Week ${c.weekNo}${c.current && !c.quiz ? ': ' + esc(c.current) : ''}</p>
    <div class="chat" id="chat" aria-live="polite">
      ${msgs.length ? '' : '<p class="muted">Ask anything about your current step, or pick a suggestion below.</p>'}
      ${msgs.map(m => `<div class="msg ${m.role}">${m.role === 'assistant' ? md(m.text) : esc(m.text).replace(/\n/g, '<br>')}</div>`).join('')}
      ${pending ? '<div class="msg assistant muted">Thinking…</div>' : ''}
    </div>
    ${err ? `<p class="err" role="alert">${esc(err)}</p>` : ''}
    <p class="chips q">${chips.map(q => `<button data-send="${esc(q === 'Review my note on this step' ? 'Please review my note on this step: ' + c.note : q)}">${esc(q)}</button>`).join('')}</p>
    <div class="compose"><textarea id="t-input" rows="2" aria-label="Your message" placeholder="Type your question. Press Enter to send.">${esc(draft)}</textarea>
      <button class="btn solid" data-sendbox ${pending ? 'disabled' : ''}>Send</button></div>
    <p class="small"><button class="link" id="b-clearchat">Clear conversation</button> <a href="#/settings">Tutor settings</a></p>`;
}

const radios = (name, label, opts, cur) => `<fieldset><legend>${label}</legend><div class="opts">${opts.map(([v, l]) =>
  `<label class="opt"><input type="radio" name="${name}" value="${v}" ${String(v) === String(cur) ? 'checked' : ''}><span>${l}</span></label>`).join('')}</div></fieldset>`;
const LEVELS = [['beginner', 'New to AI'], ['some', 'I use AI tools sometimes'], ['code', 'I can write some code']];
const LANGS = [['English', 'English'], ['French', 'French'], ['Both', 'English and French']];
const HOURS = [[1, '1 hour'], [1.5, '1.5 hours'], [2, '2 hours'], [3, '3 hours']];

function viewWelcome() {
  const s = S.get();
  return `<form id="welcome" class="welcome">
    <h1>Let's set up your path.</h1>
    <p class="lead">Every lesson in the programme is part of your path. These answers only adjust pacing, tips and, later, how the tutor explains things. You can change them in Settings.</p>
    <label class="nm">What should we call you?<input name="name" value="${esc(s.name)}" placeholder="Optional" autocomplete="given-name"></label>
    ${radios('goal', 'Why are you learning AI?', Object.entries(GOALS).map(([k, v]) => [k, v[0]]), s.goal || 'work')}
    ${radios('level', 'Where are you starting from?', LEVELS, s.level || 'beginner')}
    ${radios('language', 'Which language do you prefer for learning links?', LANGS, s.language)}
    ${radios('dailyTarget', 'How much time can you give each day?', HOURS, s.dailyTarget)}
    <p class="small"><a href="#/start">Before you start: what AI does well and where it fails</a></p>
    <button class="btn solid" type="submit">Start learning</button></form>`;
}

function viewSettings() {
  const s = S.get(), sel = (id, label, opts, cur) => `<label>${label}<select id="${id}">${opts.map(([v, l]) => `<option value="${v}" ${String(v) === String(cur) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`;
  return `
    <h1>Settings</h1>
    <section class="card"><h2 class="h">You</h2>
      <label>Your name<input id="f-name" value="${esc(s.name)}" placeholder="Optional"></label>
      ${sel('f-goal', 'Why you are learning AI', Object.entries(GOALS).map(([k, v]) => [k, v[0]]), s.goal)}
      ${sel('f-level', 'Your starting point', LEVELS, s.level)}
      ${sel('f-language', 'Language for links', LANGS, s.language)}
      ${sel('f-target', 'Hours you can study per day', HOURS, s.dailyTarget)}
      ${sel('f-theme', 'Appearance', [['system', 'Match my device'], ['light', 'Light'], ['dark', 'Dark']], s.theme)}
    </section>
    <section class="card"><h2 class="h">AI tutor</h2>${aiForm(AI.config())}</section>
    <section class="card"><h2 class="h">Your data</h2>
      <p class="muted">Progress and notes are saved in this browser only. Download a backup to move to another device or keep it safe.</p>
      <div class="row"><a class="btn solid" href="#/workspace/backup">Manage backup and restore</a></div>
    </section>`;
}

/* ---------- weekly quiz ---------- */
let qz = { week: -1 };
const quizAllowed = w => Number.isInteger(w) && !!WEEKS[w] && unlocked(w) && weekTasksDone(w) && quizOn();

/* ---------- before you start ---------- */
function viewStart() {
  const fr = I.lang() === 'fr';
  const S1 = fr ? ['Ce que l’IA fait déjà très bien',
    ['Rédiger des premières versions : e-mails, rapports, résumés, publications.',
     'Transformer un format en un autre : notes en tableau, texte en liste de tâches.',
     'Explorer un sujet et expliquer des concepts avec des mots simples.',
     'Imaginer des options : idées, angles, formulations, plans de test.']]
    : ['What AI already does very well',
    ['First drafts: emails, reports, summaries, posts.',
     'Changing format: notes into a table, text into a task list.',
     'Exploring a topic and explaining concepts in plain words.',
     'Generating options: ideas, angles, phrasings, test plans.']];
  const S2 = fr ? ['Où elle échoue — et où vous restez indispensable',
    ['Les faits et les chiffres : elle peut se tromper avec assurance. Vérifiez tout.',
     'Les événements récents et vos données internes : elle ne les connaît pas.',
     'Les décisions à conséquences : signature, budget, embauche, santé, droit.',
     'Le goût et la responsabilité : elle propose, vous jugez et vous signez.']]
    : ['Where it fails — and where you stay essential',
    ['Facts and numbers: it can be wrong with total confidence. Verify everything.',
     'Recent events and your internal data: it does not know them.',
     'Consequential decisions: signing, budgets, hiring, health, legal.',
     'Judgment and accountability: it proposes; you judge and you sign.']];
  const S3 = fr ? ['Les règles de confidentialité',
    ['Ne collez jamais de mots de passe, de clés d’API ou de données client dans un outil d’IA public.',
     'Traitez ce que vous collez comme une carte postale : lisible par d’autres.',
     'La clé du tuteur reste dans ce navigateur et n’est envoyée qu’au fournisseur choisi.',
     'En cas de doute, anonymisez : « une entreprise du secteur du transport » suffit souvent.']]
    : ['The privacy rules',
    ['Never paste passwords, API keys or client data into a public AI tool.',
     'Treat what you paste like a postcard: readable by others.',
     'The tutor key stays in this browser and goes only to the provider you chose.',
     'When in doubt, anonymise: “a transport-sector company” is often enough.']];
  const S4 = fr ? ['Comment se déroule ce programme',
    ['Huit semaines, dans l’ordre. Chaque semaine : des tâches quotidiennes, un défi et un quiz.',
     'À votre rythme : le programme s’adapte au temps que vous avez déclaré.',
     'Tout reste dans votre navigateur ; téléchargez une sauvegarde de temps en temps.',
     'Bloqué(e) ? Le tuteur connaît votre étape en cours et vous aide à la finir.']]
    : ['How this programme works',
    ['Eight weeks, in order. Each week: daily tasks, a challenge and a quiz.',
     'At your pace: the plan adapts to the study time you declared.',
     'Everything stays in your browser; download a backup now and then.',
     'Stuck? The tutor knows your current step and helps you finish it.']];
  const sec = ([h, items]) => `<h2 class="h">${h}</h2><ul class="facts">${items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<h1>${fr ? 'Avant de commencer' : 'Before you start'}</h1>
    <p class="lead">${fr ? 'Dix minutes qui rendent les huit semaines plus faciles.' : 'Ten minutes that make the eight weeks easier.'}</p>
    ${sec(S1)}${sec(S2)}${sec(S3)}${sec(S4)}
    <div class="row"><a class="btn solid" href="#/today">${fr ? 'Commencer' : 'Start learning'}</a></div>`;
}

/* ---------- certificate ---------- */
function viewCertificate() {
  const s = S.get();
  const done = WEEKS.length > 0 && WEEKS.every((_, i) => weekTasksDone(i) && quizPassed(i));
  const fr = I.lang() === 'fr';
  if (!done) return `<h1>${fr ? 'Certificat' : 'Certificate'}</h1>
    <p class="muted">${fr ? `Terminez les huit semaines et réussissez les huit quiz pour obtenir votre certificat. ${totals().d} tâches terminées pour l’instant.` : `Finish every week and pass every quiz to earn your certificate. ${totals().d} tasks done so far.`}</p>
    <div class="row"><a class="btn solid" href="#/today">${fr ? 'Retour à Aujourd’hui' : 'Back to Today'}</a></div>`;
  const name = s.name || (fr ? 'Apprenant·e AI Mastery Lab' : 'AI Mastery Lab learner');
  const fmt = iso => new Date(iso).toLocaleDateString(I.lang() === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const period = [s.startedAt ? fmt(s.startedAt) : '', s.finishedAt ? fmt(s.finishedAt) : ''].filter(Boolean).join(' — ');
  return `<article class="cert">
    <p class="ctx">AI Mastery Lab</p>
    <h1>${fr ? 'Certificat de réussite' : 'Certificate of Completion'}</h1>
    <p class="cert-name">${esc(name)}</p>
    <p>${fr ? 'a terminé le programme de huit semaines, de l’usage de l’IA à la création d’applications IA, avec les huit quiz réussis et quatre projets de portfolio.' : 'has completed the eight-week programme from AI user to AI builder, passing all eight weekly quizzes and completing four portfolio projects.'}</p>
    ${period ? `<p class="muted">${period}</p>` : ''}
    <ul class="facts"><li>${totals().d} tasks completed</li><li>8 quizzes passed</li><li>4 portfolio projects completed</li><li>${Math.round(s.hours)} h studied</li></ul>
  </article>
  <div class="row no-print"><button class="btn solid" data-act="printcert">${fr ? 'Imprimer' : 'Print'}</button><a class="btn ghost" href="#/today">${fr ? 'Continuer' : 'Continue'}</a></div>`;
}

/* ---------- glossary ---------- */
let gls = { q: '' };
function glossList() {
  const q = gls.q.trim().toLowerCase();
  const list = GLS.filter(g => !q || (g.term + ' ' + g.def).toLowerCase().includes(q));
  return list.length ? `<dl class="gloss">${list.map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.def)}</dd>`).join('')}</dl>` : '<p class="muted">No term matches your search.</p>';
}
function viewGlossary() {
  return `<h1>Glossary</h1>
    <p class="muted">The key words used across the programme, with plain definitions.</p>
    <div class="nf"><input id="g-search" type="search" value="${esc(gls.q)}" placeholder="Search the glossary…" aria-label="Search the glossary…"></div>
    <div id="g-list">${glossList()}</div>`;
}

/* ---------- spaced review: a practice mix from every passed week ---------- */
let rv = null;   // { qs, answers, result }
const passedWeeks = () => WEEKS.map((_, i) => i).filter(i => S.get().quizzes[i]?.passed);
function reviewPool() { return passedWeeks().flatMap(i => QB[i] || []); }
function newReviewMix() {
  const pool = reviewPool();
  if (pool.length < 3) { rv = null; return; }
  rv = { qs: Quiz.fromBank(pool).slice(0, 5), answers: {}, result: null };
}
function submitReview() {
  if (!rv) return;
  if (Object.keys(rv.answers).length < rv.qs.length) { toast('Answer every question first'); return; }
  const score = rv.qs.filter((q, i) => rv.answers[i] === q.answer).length;
  rv.result = { score, total: rv.qs.length };
  render();
  window.scrollTo(0, 0);
}
function viewReview() {
  const head = `<p class="ctx">Practice · no score is saved</p><h1>Spaced review</h1>
    <p class="lead">Five questions taken from the weeks you have passed. A quick way to keep earlier lessons fresh.</p>`;
  if (!rv) {
    const passed = passedWeeks().length;
    return head + (passed >= 1 && reviewPool().length >= 3
      ? `<div class="row"><button class="btn solid" data-act="rvnew">New mix of 5 questions</button></div>`
      : '<p class="muted">Pass a weekly quiz first and review questions will appear here.</p>');
  }
  const r = rv.result;
  const items = rv.qs.map((q, i) => `<fieldset class="qz" ${r ? 'disabled' : ''}><legend translate="no">${i + 1}. ${esc(q.q)}</legend>${q.options.map((o, j) =>
    `<label class="qopt ${r ? (j === q.answer ? 'ok' : rv.answers[i] === j ? 'bad' : '') : ''}"><input type="radio" name="r${i}" data-ra="${i},${j}" ${rv.answers[i] === j ? 'checked' : ''}><span translate="no">${esc(o)}</span></label>`).join('')}
    ${r ? `<p class="why"><b>${rv.answers[i] === q.answer ? 'Correct.' : 'Incorrect.'}</b> <span translate="no">${esc(q.why)}</span></p>` : ''}</fieldset>`).join('');
  const foot = !r ? `<div class="row"><button class="btn solid" data-act="rvsubmit">Check my answers</button></div>`
    : `<div class="result ${r.score === r.total ? 'pass' : 'fail'}"><p><b>You scored ${r.score} of ${r.total}.</b></p>
      <div class="row"><button class="btn solid" data-act="rvnew">New mix of 5 questions</button><a class="btn ghost" href="#/today">Continue</a></div></div>`;
  return head + items + foot;
}
// Tutor-written questions join the local bank so future retakes have more variety.
function saveExtraQuiz(w, qs) {
  S.set(s => { const have = new Set((s.quizExtra[w] || []).map(q => q.q));
    s.quizExtra[w] = [...(s.quizExtra[w] || []), ...qs.filter(q => !have.has(q.q))].slice(0, 40); }, { silent: true });
}
function mergeExtra(bank) {
  const extra = S.get().quizExtra || {};
  return bank.map((b, i) => { const have = new Set(b.map(q => q.q)); return b.concat((extra[i] || []).filter(q => !have.has(q.q))); });
}
async function startQuiz(w, fresh = false) {
  const mine = qz = { week: w, loading: true, answers: {}, qs: null, err: '', result: null };
  await 0;   // never render from inside render
  try {
    if (fresh && AI.config().key) { mine.qs = await Quiz.makeQuiz(WEEKS[w], I.lang()); saveExtraQuiz(w, mine.qs); }
    else if (QB[w]?.length >= 3) mine.qs = Quiz.fromBank(QB[w]);
    else if (AI.config().key) { mine.qs = await Quiz.makeQuiz(WEEKS[w], I.lang()); saveExtraQuiz(w, mine.qs); }
    else throw new Error('No quiz is available for this week yet.');
  } catch (e) { mine.err = I.t(e.message); }
  mine.loading = false; if (qz === mine) render();
}
function submitQuiz() {
  const n = qz.qs.length;
  if (Object.keys(qz.answers).length < n) { toast('Answer every question first'); return; }
  const score = qz.qs.filter((q, i) => qz.answers[i] === q.answer).length, pass = score >= Quiz.passMark(n), pct = Math.round(score / n * 100), w = qz.week;
  qz.result = { score, pass };
  S.set(s => {
    const r = s.quizzes[w] || { best: 0, passed: false, attempts: 0 };
    r.attempts++; r.best = Math.max(r.best, pct);
    r.missed = qz.qs.filter((q, i) => qz.answers[i] !== q.answer).map(q => ({ q: q.q, why: q.why }));
    if (pass) r.passed = true;
    s.quizzes[w] = r; s.activity[dayKey()] = true;
    if (pass && nextStep() === null && !s.finishedAt) s.finishedAt = new Date().toISOString();
  });
  window.scrollTo(0, 0); if (pass) { toast('Quiz passed. Next week unlocked.'); nudgeBackupSoon(); }
}
// After a milestone (quiz pass), remind about backups once if there is no recent one.
function nudgeBackupSoon() {
  const s = S.get();
  const days = s.lastBackup ? (Date.now() - new Date(s.lastBackup)) / 864e5 : Infinity;
  if (days > 14) setTimeout(() => toast('Well done. Download a backup of your progress.'), 2400);
}
function viewQuiz(arg) {
  const w = +arg;
  if (!quizAllowed(w)) return `<h1>Weekly quiz</h1><p class="muted">This quiz is not available yet. Finish the tasks of that week first.</p><div class="row"><a class="btn ghost" href="#/today">Today</a></div>`;
  const back = `<a class="btn ghost" href="#/learn/${w}">Back to the week</a>`, head = `<p class="ctx">Week ${w + 1} · ${esc(WEEKS[w].title)}</p><h1>Weekly quiz</h1>`;
  if (qz.loading) return head + '<p class="muted">Building your quiz…</p>';
  if (qz.err || !qz.qs) return head + `<p class="err" role="alert">${esc(qz.err)}</p><div class="row"><button class="btn solid" data-act="quiznew">Try again</button>${back}</div>`;
  const r = qz.result, n = qz.qs.length;
  const items = qz.qs.map((q, i) => `<fieldset class="qz" ${r ? 'disabled' : ''}><legend translate="no">${i + 1}. ${esc(q.q)}</legend>${q.options.map((o, j) =>
    `<label class="qopt ${r ? (j === q.answer ? 'ok' : qz.answers[i] === j ? 'bad' : '') : ''}"><input type="radio" name="q${i}" data-qa="${i},${j}" ${qz.answers[i] === j ? 'checked' : ''}><span translate="no">${esc(o)}</span></label>`).join('')}
    ${r ? `<p class="why"><b>${qz.answers[i] === q.answer ? 'Correct.' : 'Incorrect.'}</b> <span translate="no">${esc(q.why)}</span></p>` : ''}</fieldset>`).join('');
  const fresh = AI.config().key ? '<button class="btn ghost" data-act="quizai">Fresh questions from the tutor</button>' : '';
  const foot = !r ? `<div class="row"><button class="btn solid" data-act="quizsubmit">Check my answers</button>${fresh}</div>`
    : `<div class="result ${r.pass ? 'pass' : 'fail'}"><p><b>You scored ${r.score} of ${n}.</b></p><p>${r.pass ? (w === WEEKS.length - 1 ? 'Passed. You have completed the whole programme. Congratulations!' : 'Passed. The next week is now unlocked.') : 'Not quite. Review the explanations and try again with new questions.'}</p>${r.pass ? '' : missedBlock(S.get().quizzes[w])}
      <div class="row">${r.pass ? '<a class="btn solid" href="#/today">Continue</a>' : '<button class="btn solid" data-act="quiznew">Try again with new questions</button>'}${r.pass ? '' : fresh}${back}</div></div>`;
  return head + items + foot;
}

/* ---------- practice: Python, prompt workshop, focus timer ---------- */
const EX = [['Variables and calculations', "# Calculate the total cost of 3 products\nprices = [12.5, 8.0, 19.99]\ntotal = sum(prices)\nprint(f'Total: {total:.2f}')"],
  ['Loops and dictionaries', "# Count how often each word appears\ntext = 'AI helps people learn AI tools'\ncount = {}\nfor word in text.lower().split():\n    count[word] = count.get(word, 0) + 1\nprint(count)"],
  ['Functions', "# A reusable function\ndef discount(price, percent):\n    return price * (1 - percent / 100)\n\nprint(discount(100, 15))"]];
const PY_START = '# Your first Python exercise\nname = "AI Mastery Lab"\nfor number in range(1, 6):\n    print(f"{number}. Welcome to {name}!")';
let pyCode = PY_START, py = { running: false, out: '', status: '' };
async function runPy() {
  if (py.running) return;
  py = { running: true, out: '', status: '' }; render();
  const r = await Py.run(pyCode);
  py = { running: false, out: ['STOPPED', 'NETWORK'].includes(r.out) ? '' : r.out, status: r.out === 'STOPPED' ? 'stopped' : r.out === 'NETWORK' ? 'network' : (r.ok && !r.out ? 'empty' : '') };
  render();
}
const PYMSG = { stopped: 'Stopped.', network: 'Could not load Python. Check your internet connection and try again.', empty: 'Finished. The code printed nothing; add print() to see results.' };

const pw = { role: '', task: '', context: '', format: '', checks: '', out: '' };
// Ready-made starting points matching week 1's deliverables; learners edit them.
const PW_PRESETS = {
  en: [
    ['Report', { role: 'Senior analyst', task: 'Turn my rough notes into a professional report.', context: 'The audience is my manager; the report informs a decision.', format: 'Clear headings, short paragraphs, a summary at the top.', checks: 'Flag anything uncertain. Do not invent facts.' }],
    ['Research brief', { role: 'Research assistant', task: 'Write a research brief on the topic I describe.', context: '', format: 'Key findings, evidence with sources, open questions.', checks: 'Separate verified facts from assumptions. Mark missing information.' }],
    ['Professional email', { role: 'Professional communicator', task: 'Draft a concise professional email from my notes.', context: '', format: 'Subject line, three short paragraphs, one clear ask.', checks: 'Neutral, respectful tone. No jargon.' }],
  ],
  fr: [
    ['Rapport', { role: 'Analyste senior', task: 'Transformez mes notes brutes en rapport professionnel.', context: 'Le public est mon responsable ; le rapport éclaire une décision.', format: 'Titres clairs, paragraphes courts, synthèse en tête.', checks: 'Signalez toute incertitude. Ne rien inventer.' }],
    ['Note de recherche', { role: 'Assistant de recherche', task: 'Rédigez une note de recherche sur le sujet que je décris.', context: '', format: 'Constats clés, preuves avec sources, questions ouvertes.', checks: 'Séparez les faits vérifiés des hypothèses. Signalez les informations manquantes.' }],
    ['E-mail professionnel', { role: 'Communicant professionnel', task: 'Rédigez un e-mail professionnel concis à partir de mes notes.', context: '', format: 'Objet, trois paragraphes courts, une demande claire.', checks: 'Ton neutre et respectueux. Pas de jargon.' }],
  ],
};
function buildPrompt() {
  if (!pw.task.trim()) { toast('Describe the task first'); return; }
  const fr = I.lang() === 'fr';
  const H = fr ? ['RÔLE', 'TÂCHE', 'CONTEXTE', 'FORMAT DE SORTIE', 'CONTRÔLES QUALITÉ'] : ['ROLE', 'TASK', 'CONTEXT', 'OUTPUT FORMAT', 'QUALITY CHECKS'];
  const d = fr ? ['un assistant compétent', 'Posez des questions de clarification si le contexte essentiel manque.', 'Titres clairs et langage concis.', 'N’inventez rien. Indiquez vos hypothèses et les informations manquantes.', 'Avant de finaliser, vérifiez que la réponse traite bien la tâche et distingue les faits vérifiés des hypothèses.']
    : ['a knowledgeable assistant', 'Ask clarifying questions if essential context is missing.', 'Clear headings and concise language.', 'Do not invent facts. State assumptions and name missing information.', 'Before finalizing, check that the response addresses the task and separates verified facts from assumptions.'];
  pw.out = [`${H[0]}\n${fr ? 'Agis en tant que' : 'Act as'} ${pw.role.trim() || d[0]}.`, `${H[1]}\n${pw.task.trim()}`, `${H[2]}\n${pw.context.trim() || d[1]}`,
    `${H[3]}\n${pw.format.trim() || d[2]}`, `${H[4]}\n${pw.checks.trim() || d[3]}\n${d[4]}`].join('\n\n');
  render();
}
function copyPrompt() {
  if (!pw.out) { toast('Build the prompt first'); return; }
  navigator.clipboard?.writeText(pw.out).then(() => toast('Copied to clipboard')).catch(() => toast('Select the text and copy it'));
}

const tm = { len: 2400, left: 2400, run: false, end: 0, id: null };
const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
function tmStop() { clearInterval(tm.id); tm.run = false; }
function tmTick() {
  tm.left = Math.max(0, Math.round((tm.end - Date.now()) / 1000));
  const d = $('#t-disp'); if (d) d.textContent = mmss(tm.left);
  document.title = mmss(tm.left) + ' · AI Mastery Lab';
  if (tm.left <= 0) tmFinish();
}
function tmStart() { if (tm.run) return; tm.run = true; tm.end = Date.now() + tm.left * 1000; tm.id = setInterval(tmTick, 500); render(); }
function tmFinish() {
  tmStop(); const m = tm.len / 60; tm.left = tm.len;
  S.set(s => { s.hours = (s.hours || 0) + m / 60; s.minutes[dayKey()] = (s.minutes[dayKey()] || 0) + m; s.activity[dayKey()] = true; });
  try { const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain(); o.connect(g); g.connect(c.destination); o.frequency.value = 660; g.gain.value = .08; o.start(); o.stop(c.currentTime + .3); } catch { /* no audio */ }
  toast('Session complete. Time logged.');
}

function viewPractice(arg) {
  const tab = ['python', 'prompt', 'timer'].includes(arg) ? arg : 'python';
  const tabs = [['python', 'Python'], ['prompt', 'Prompt workshop'], ['timer', 'Focus timer']].map(([k, l]) => `<a href="#/practice/${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  let body;
  if (tab === 'python') body = `
    <p class="muted">Python runs in your browser. It cannot read your files or use input().</p>
    <textarea id="py-code" class="code" spellcheck="false" aria-label="Python code">${esc(pyCode)}</textarea>
    <div class="row"><button class="btn solid" data-act="run" ${py.running ? 'disabled' : ''}>Run code</button>${py.running ? '<button class="btn ghost" data-act="stop">Stop</button>' : ''}<button class="btn ghost" data-act="pyreset">Reset code</button></div>
    <h2 class="h">Output</h2>
    <pre class="out" translate="no">${esc(py.out)}</pre>
    ${py.running ? '<p class="muted small">Running… The first run also downloads Python (about 10 MB).</p>' : py.status ? `<p class="muted small">${PYMSG[py.status]}</p>` : ''}
    <h2 class="h">Warm-up exercises</h2>
    <p class="chips q">${EX.map((x, i) => `<button data-act="pyex" data-i="${i}">${x[0]}</button>`).join('')}</p>`;
  else if (tab === 'prompt') body = `
    <section class="card pwform"><h2 class="h">Build a better prompt</h2>
      <p class="muted">A good prompt has a role, a clear task, context, an output format and quality checks.</p>
      <p class="chips q">${PW_PRESETS[I.lang()].map((p, pi) => `<button data-act="pwpreset" data-i="${pi}">${esc(p[0])}</button>`).join('')}</p>
      <label>Role<input data-pw="role" value="${esc(pw.role)}" placeholder="e.g. Senior procurement analyst"></label>
      <label>Task<textarea data-pw="task" rows="3" placeholder="What exactly should the AI do?">${esc(pw.task)}</textarea></label>
      <button class="link" data-act="usestep">Use my current step as the task</button>
      <label>Context<textarea data-pw="context" rows="3" placeholder="Background, data, audience and constraints">${esc(pw.context)}</textarea></label>
      <label>Output format<input data-pw="format" value="${esc(pw.format)}" placeholder="e.g. A comparison table plus recommendations"></label>
      <label>Quality checks<input data-pw="checks" value="${esc(pw.checks)}" placeholder="e.g. Flag missing data. Do not invent facts."></label>
      <div class="row"><button class="btn solid" data-act="build">Build the prompt</button></div>
      ${pw.out ? `<textarea class="code" readonly rows="11" aria-label="Your prompt will appear here">${esc(pw.out)}</textarea>
      <div class="row"><button class="btn ghost" data-act="copy">Copy</button><button class="btn ghost" data-act="improve">Ask the tutor to improve it</button></div>` : ''}
    </section>`;
  else { const n = nextStep(), cur = n && !n.quiz ? WEEKS[n.w].tasks[n.t] : '';
    body = `<section class="card timer"><p class="muted">${cur ? 'Focus on: ' + esc(cur) : 'Choose a session length, then press Start.'}</p>
      <div class="t-disp" id="t-disp" role="timer">${mmss(tm.left)}</div>
      <p class="chips q">${[[40, '40 min · Learn'], [60, '60 min · Build'], [20, '20 min · Review']].map(([m, l]) => `<button data-act="tpreset" data-min="${m}" ${tm.run ? 'disabled' : ''} ${tm.len === m * 60 ? 'aria-pressed="true"' : ''}>${l}</button>`).join('')}</p>
      <div class="row"><button class="btn solid" data-act="tstart">${tm.run ? 'Pause' : tm.left < tm.len ? 'Resume' : 'Start'}</button><button class="btn ghost" data-act="treset">Reset</button></div>
      <p class="muted small">Time is logged to your study hours when a session finishes.</p></section>`; }
  return `<h1>Practice</h1><nav class="tabs" aria-label="Practice">${tabs}</nav>${body}`;
}

/* ---------- workspace: notes, projects, backup ---------- */
let hideDone = false;   // Day by day: collapse the days whose task is already done
const CATS = ['Learning notes', 'Reusable prompt', 'Project idea', 'Question to investigate', 'Reflection'];
const ws = { q: '', f: 'all', edit: null, form: { title: '', body: '', cat: CATS[0] }, pf: { name: '', goal: '', due: '', ms: '' } };
const dfmt = iso => new Date(iso).toLocaleDateString(I.lang() === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const uid = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const resetNote = () => { ws.edit = null; ws.form = { title: '', body: '', cat: CATS[0] }; };

function notesList() {
  const s = S.get(), q = ws.q.trim().toLowerCase(), items = [];
  if (ws.f !== 'task') s.notes.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))).forEach(n => items.push({ kind: 'free', n, text: `${n.title} ${n.body} ${n.category}` }));
  if (ws.f !== 'free') Object.keys(s.taskNotes).map(k => { const m = k.match(/^w(\d+)_(.+)$/); return m ? [+m[1], m[2]] : null; }).filter(Boolean)
    .map(([w, id]) => { const t = WEEKS[w] ? WEEKS[w].taskIds.indexOf(id) : -1; return t >= 0 ? [w, t] : null; }).filter(Boolean)
    .filter(([w, t]) => WEEKS[w]?.tasks[t] != null).sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .forEach(([w, t]) => items.push({ kind: 'task', w, t, text: `${WEEKS[w].tasks[t]} ${s.taskNotes[tk(w, t)]}` }));
  const shown = items.filter(x => !q || x.text.toLowerCase().includes(q));
  if (!shown.length) return `<p class="muted">${items.length ? 'No notes match your search.' : 'No notes yet. Write one above, or add notes to tasks as you learn.'}</p>`;
  return shown.map(x => x.kind === 'free'
    ? `<article class="note-card"><h3 translate="no">${esc(x.n.title)}</h3><p class="meta"><span>${esc(x.n.category)}</span> · <span translate="no">${dfmt(x.n.date)}</span></p><p class="nbody" translate="no">${esc(x.n.body)}</p>
       <div class="row sm"><button class="link" data-act="nedit" data-id="${esc(x.n.id)}">Edit</button><button class="link" data-act="ndel" data-id="${esc(x.n.id)}">Delete</button></div></article>`
    : `<article class="note-card"><p class="meta"><a href="#/learn/${x.w}">Week ${x.w + 1} · ${esc(WEEKS[x.w].tasks[x.t])}</a></p>
       <textarea data-note="${x.w},${x.t}" rows="3" aria-label="Note for task ${x.t + 1}">${esc(s.taskNotes[tk(x.w, x.t)])}</textarea></article>`).join('');
}
function noteForm() {
  const f = ws.form;
  return `<details class="card note-form" ${ws.edit || f.title || f.body ? 'open' : ''}><summary>${ws.edit ? 'Edit note' : 'New note'}</summary>
    <label>Title<input data-wf="title" value="${esc(f.title)}"></label>
    <label>Category<select data-wf="cat">${CATS.map(c => `<option value="${esc(c)}" ${c === f.cat ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
    <label>Note<textarea data-wf="body" rows="5">${esc(f.body)}</textarea></label>
    <div class="row"><button class="btn solid" data-act="nsave">Save note</button>${ws.edit ? '<button class="btn ghost" data-act="ncancel">Cancel</button>' : ''}</div></details>`;
}
function notesTab() {
  const F = [['all', 'All'], ['task', 'Task notes'], ['free', 'My notes']];
  return `${noteForm()}
    <div class="nf"><input id="n-search" type="search" value="${esc(ws.q)}" placeholder="Search your notes…" aria-label="Search your notes…">
    <p class="chips q">${F.map(([k, l]) => `<button data-act="nfilter" data-f="${k}" aria-pressed="${ws.f === k}">${l}</button>`).join('')}</p></div>
    <div id="n-list">${notesList()}</div>`;
}

const pct = (d, n) => n ? Math.round(d / n * 100) : 0;
function projectsTab() {
  const s = S.get();
  const core = PRJ.map((p, i) => { const st = s.pp[i] || { m: [], notes: '' }, d = p.items.filter((_, j) => st.m[j]).length;
    return `<article class="proj"><div class="ph"><h3>${esc(p.title)}</h3>${d === p.items.length ? '<span class="badge">Complete</span>' : ''}</div>
      <p class="muted">${esc(p.goal)}</p><p class="meta">${esc(p.skills)} · <a href="#/learn/${p.week}">Week ${p.week + 1}</a></p>
      <div class="bar-track"><span style="width:${pct(d, p.items.length)}%"></span></div><p class="meta">${d} of ${p.items.length} milestones</p>
      <ul class="tasks">${p.items.map((m, j) => `<li><label><input type="checkbox" data-pm="${i},${j}" ${st.m[j] ? 'checked' : ''}><span>${esc(m)}</span></label></li>`).join('')}</ul>
      <textarea data-pn="p${i}" rows="2" placeholder="Notes, links or demo location" aria-label="Notes, links or demo location">${esc(st.notes || '')}</textarea></article>`; }).join('');
  const mine = s.custom.map(c => { const d = c.milestones.filter(m => m.done).length;
    return `<article class="proj"><div class="ph"><h3 translate="no">${esc(c.name)}</h3>${c.milestones.length && d === c.milestones.length ? '<span class="badge">Complete</span>' : ''}</div>
      <p class="muted" translate="no">${esc(c.goal)}</p><p class="meta">${c.due ? 'Due ' + dfmt(c.due) : 'No deadline'}</p>
      ${c.milestones.length ? `<div class="bar-track"><span style="width:${pct(d, c.milestones.length)}%"></span></div><p class="meta">${d} of ${c.milestones.length} milestones</p>` : ''}
      <ul class="tasks">${c.milestones.map((m, j) => `<li><label><input type="checkbox" data-cm="${c.id},${j}" ${m.done ? 'checked' : ''}><span translate="no">${esc(m.text)}</span></label></li>`).join('')}</ul>
      <textarea data-pn="${c.id}" rows="2" placeholder="Notes, links or demo location" aria-label="Notes, links or demo location">${esc(c.notes || '')}</textarea>
      <div class="row sm"><button class="link" data-act="pdel" data-id="${c.id}">Delete project</button></div></article>`; }).join('');
  const P = [['problem', 'Problem and target user clearly described'], ['screenshots', 'Screenshots or demo captured'], ['readme', 'README or usage guide written'], ['limitations', 'Limitations, privacy and costs documented']];
  return `<p class="muted">Four projects that prove what you can do. Tick each milestone as you complete it.</p>
    <h2 class="h">Portfolio projects</h2><div class="pgrid">${core}</div>
    <h2 class="h">Your own projects</h2>${mine ? `<div class="pgrid">${mine}</div>` : '<p class="muted">No projects of your own yet.</p>'}
    <details class="card note-form"><summary>New project</summary>
      <label>Project name<input data-wp="name" value="${esc(ws.pf.name)}"></label>
      <label>What problem does it solve, and for whom?<textarea data-wp="goal" rows="2">${esc(ws.pf.goal)}</textarea></label>
      <label>Target date<input type="date" data-wp="due" value="${esc(ws.pf.due)}"></label>
      <label>Milestones (one per line)<textarea data-wp="ms" rows="4">${esc(ws.pf.ms)}</textarea></label>
      <div class="row"><button class="btn solid" data-act="pcreate">Create project</button></div></details>
    <section class="card"><h2 class="h">Portfolio checklist</h2>
      <p class="muted">For each finished project, keep a short problem statement, screenshots or a demo, setup instructions and lessons learned.</p>
      ${P.map(([k, l]) => `<label class="check"><input type="checkbox" data-pf="${k}" ${s.portfolio[k] ? 'checked' : ''}><span>${l}</span></label>`).join('')}</section>`;
}

function backupTab() {
  const s = S.get(), tasks = Object.values(s.tasks).filter(Boolean).length, notes = s.notes.length + Object.keys(s.taskNotes).length,
    quizzes = Object.values(s.quizzes).filter(q => q.passed).length,
    ms = Object.values(s.pp).reduce((n, p) => n + (p.m || []).filter(Boolean).length, 0) + s.custom.reduce((n, c) => n + c.milestones.filter(m => m.done).length, 0);
  return `<section class="card"><h2 class="h">What is saved on this device</h2>
    <ul class="facts"><li>${tasks} ${tasks === 1 ? 'task' : 'tasks'} completed</li><li>${quizzes} ${quizzes === 1 ? 'quiz' : 'quizzes'} passed</li><li>${notes} ${notes === 1 ? 'note' : 'notes'}</li><li>${ms} project ${ms === 1 ? 'milestone' : 'milestones'} completed</li></ul>
    <p class="muted">${s.lastBackup ? 'Last backup: ' + dfmt(s.lastBackup) : 'No backup downloaded yet'}</p>
    <p class="muted">Your progress lives only in this browser. Download a backup now and then, and before clearing browser data or switching device.</p>
    <div class="row"><button class="btn solid" id="b-export">Download backup</button>
      <label class="btn ghost file">Restore backup<input type="file" id="b-import" accept=".json,application/json"></label>
      <button class="btn danger" id="b-reset">Erase all progress</button></div>
    <p class="muted small">Restoring replaces what is saved here. API keys and tutor conversations are never part of a backup.</p></section>`;
}
function backupNudge() {
  const s = S.get();
  if (Object.values(s.tasks).filter(Boolean).length < 3) return '';
  const days = s.lastBackup ? (Date.now() - new Date(s.lastBackup)) / 864e5 : Infinity;
  return days > 14 ? '<p class="nudge">Your progress is saved only in this browser. <a href="#/workspace/backup">Download a backup</a></p>' : '';
}
function viewWorkspace(arg) {
  const tab = ['notes', 'projects', 'backup'].includes(arg) ? arg : 'notes';
  const tabs = [['notes', 'Notes'], ['projects', 'Projects'], ['backup', 'Backup']].map(([k, l]) => `<a href="#/workspace/${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${l}</a>`).join('');
  return `<h1>Workspace</h1><nav class="tabs" aria-label="Workspace">${tabs}</nav>${tab === 'notes' ? notesTab() : tab === 'projects' ? projectsTab() : backupTab()}`;
}

document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.wf) ws.form[t.dataset.wf] = t.value;
  else if (t.dataset.wp) ws.pf[t.dataset.wp] = t.value;
  else if (t.id === 'n-search') { ws.q = t.value; const l = $('#n-list'); if (l) { l.innerHTML = notesList(); I.translateTree(l); } }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.pm) { const [i, j] = t.dataset.pm.split(',').map(Number); S.set(s => { const p = s.pp[i] || (s.pp[i] = { m: [], notes: '' }); p.m[j] = t.checked; if (t.checked) s.activity[dayKey()] = true; }); }
  else if (t.dataset.cm) { const [id, j] = t.dataset.cm.split(','); S.set(s => { const c = s.custom.find(x => x.id === id); if (c) { c.milestones[+j].done = t.checked; if (t.checked) s.activity[dayKey()] = true; } }); }
  else if (t.dataset.pn) S.set(s => { if (/^p\d+$/.test(t.dataset.pn)) { const i = +t.dataset.pn.slice(1); (s.pp[i] || (s.pp[i] = { m: [], notes: '' })).notes = t.value; } else { const c = s.custom.find(x => x.id === t.dataset.pn); if (c) c.notes = t.value; } }, { silent: true });
  else if (t.dataset.pf) S.set(s => { s.portfolio[t.dataset.pf] = t.checked; });
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, id = b.dataset.id;
  if (act === 'nsave') {
    const f = ws.form; if (!f.title.trim() || !f.body.trim()) { toast('Add a title and some text first'); return; }
    const editing = ws.edit, n = { id: editing || uid(), title: f.title.trim(), body: f.body.trim(), category: f.cat, week: (nextStep()?.w ?? 0), date: new Date().toISOString() };
    resetNote(); S.set(s => { s.notes = editing ? s.notes.map(x => x.id === editing ? { ...x, ...n, date: x.date } : x) : [...s.notes, n]; }); toast('Note saved');
  } else if (act === 'nedit') { const n = S.get().notes.find(x => x.id === id); if (n) { ws.edit = id; ws.form = { title: n.title, body: n.body, cat: n.category }; render(); window.scrollTo(0, 0); } }
  else if (act === 'ncancel') { resetNote(); render(); }
  else if (act === 'ndel') { if (confirm(I.t('Delete this note?'))) { S.set(s => { s.notes = s.notes.filter(x => x.id !== id); }); toast('Note deleted'); } }
  else if (act === 'nfilter') { ws.f = b.dataset.f; render(); }
  else if (act === 'pcreate') {
    const p = ws.pf; if (!p.name.trim()) { toast('Give your project a name first'); return; }
    const c = { id: uid(), name: p.name.trim(), goal: p.goal.trim(), due: p.due, notes: '', milestones: p.ms.split('\n').map(x => x.trim()).filter(Boolean).map(text => ({ text, done: false })) };
    ws.pf = { name: '', goal: '', due: '', ms: '' }; S.set(s => { s.custom.push(c); }); toast('Project created');
  } else if (act === 'pdel') { if (confirm(I.t('Delete this project?'))) { S.set(s => { s.custom = s.custom.filter(x => x.id !== id); }); toast('Project deleted'); } }
});

/* ---------- router ---------- */
const routes = { workspace: viewWorkspace, practice: viewPractice, quiz: viewQuiz, tutor: viewTutor, today: viewToday, learn: viewLearn, settings: viewSettings, welcome: viewWelcome, review: viewReview, glossary: viewGlossary, start: viewStart, certificate: viewCertificate };
function render() {
  const [r = 'today', arg] = location.hash.replace(/^#\/?/, '').split('/');
  const name = !S.get().onboarded ? 'welcome' : (routes[r] ? r : 'today');
  if (name !== 'quiz') qz = { week: -1 }; else if (quizAllowed(+arg) && qz.week !== +arg) startQuiz(+arg);
  if (name !== 'review') rv = null;
  document.documentElement.dataset.theme = S.get().theme;
  document.documentElement.lang = I.lang();
  document.querySelectorAll('[data-ui]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.ui === I.lang())));
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.r === (name === 'quiz' ? 'learn' : name)));
  const scroll = window.scrollY, same = render.last === location.hash;
  $('#view').innerHTML = WEEKS.length ? routes[name](arg) : '<p class="muted">Loading…</p>';
  document.title = I.t({ workspace: 'Workspace', practice: 'Practice', quiz: 'Weekly quiz', tutor: 'Tutor', today: 'Today', learn: 'Learn', settings: 'Settings', welcome: 'Welcome', review: 'Spaced review', glossary: 'Glossary', start: 'Before you start', certificate: 'Certificate' }[name]) + ' · AI Mastery Lab';
  if (same) window.scrollTo(0, scroll); else window.scrollTo(0, 0);
  render.last = location.hash;
  if (!same) { const h = $('#view h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }   // announce the new page to screen readers
  I.translateTree(document.body);
  const chat = $('#chat'); if (chat) chat.scrollTop = chat.scrollHeight;
}

/* ---------- events (delegated) ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ui],[data-done],[data-log],[data-challenge],[data-send],[data-sendbox],#b-savekey,#b-clearkey,#b-clearchat,#b-export,#b-reset');
  if (!b) return;
  if (b.dataset.ui) { S.set(s => { s.uiLang = b.dataset.ui; }); loadData().then(render); }
  else if (b.dataset.send) sendMsg(b.dataset.send);
  else if (b.hasAttribute('data-sendbox')) sendMsg($('#t-input').value);
  else if (b.id === 'b-savekey') {
    const old = AI.config(), key = $('#ai-key').value.trim() || old.key;
    if (!key) { toast('Paste your API key first'); return; }
    AI.saveConfig({ provider: $('#ai-provider').value, model: ($('#ai-model')?.value || '').trim(), key }); toast('Tutor settings saved'); render();
  } else if (b.id === 'b-clearkey') { AI.clearKey(); toast('Key removed'); render(); }
  else if (b.id === 'b-clearchat') { AI.clearHistory(); err = ''; render(); }
  else if (b.dataset.done) { const [w, t] = b.dataset.done.split(',').map(Number); setTask(w, t, true); toast('Nice work. Step completed.'); }
  else if (b.dataset.log) { S.set(s => { s.hours = (s.hours || 0) + 0.5; s.minutes[dayKey()] = (s.minutes[dayKey()] || 0) + 30; s.activity[dayKey()] = true; }); toast('30 minutes added'); }
  else if (b.dataset.challenge && unlocked(+b.dataset.challenge)) { const i = +b.dataset.challenge; S.set(s => { s.challengeDone = s.challengeDone.includes(i) ? s.challengeDone.filter(x => x !== i) : [...s.challengeDone, i]; }); }
  else if (b.id === 'b-export') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([S.exportJSON()], { type: 'application/json' }));
    a.download = `ai-mastery-backup-${dayKey()}.json`; a.click(); URL.revokeObjectURL(a.href); S.set(s => { s.lastBackup = new Date().toISOString(); }); toast('Backup downloaded');
  } else if (b.id === 'b-reset' && confirm(I.t('Erase all progress and notes in this browser? Download a backup first if unsure.'))) { S.reset(); toast('Progress erased'); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 't-input') draft = t.value; else if (t.id === 'py-code') pyCode = t.value; else if (t.dataset.pw) pw[t.dataset.pw] = t.value;
  else if (t.id === 'g-search') { gls.q = t.value; const l = $('#g-list'); if (l) { l.innerHTML = glossList(); I.translateTree(l); } }
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act;
  if (act === 'run') runPy(); else if (act === 'stop') Py.stop();
  else if (act === 'pyreset') { pyCode = PY_START; render(); } else if (act === 'pyex') { pyCode = EX[+b.dataset.i][1]; render(); }
  else if (act === 'build') buildPrompt(); else if (act === 'copy') copyPrompt();
  else if (act === 'pwpreset') { const p = PW_PRESETS[I.lang()][+b.dataset.i]; if (p) { Object.assign(pw, p[1], { out: '' }); render(); } }
  else if (act === 'improve') { draft = (I.lang() === 'fr' ? 'Aide-moi à améliorer ce prompt. Que manque-t-il et comment le rendre plus fiable ?\n\n' : 'Help me improve this prompt. What is missing and how can I make it more reliable?\n\n') + pw.out; location.hash = '#/tutor'; }
  else if (act === 'usestep') { const n = nextStep(); if (n && !n.quiz) pw.task = WEEKS[n.w].tasks[n.t]; render(); }
  else if (act === 'tpreset') { if (!tm.run) { tm.len = tm.left = +b.dataset.min * 60; render(); } }
  else if (act === 'tstart') { if (tm.run) { tmStop(); render(); } else tmStart(); }
  else if (act === 'treset') { tmStop(); tm.left = tm.len; render(); }
  else if (act === 'quizsubmit') submitQuiz();
  else if (act === 'quiznew') { startQuiz(qz.week); render(); }
  else if (act === 'quizai') { startQuiz(qz.week, true); render(); }
  else if (act === 'rvnew') { newReviewMix(); render(); }
  else if (act === 'rvsubmit') submitReview();
  else if (act === 'toggledone') { hideDone = !hideDone; render(); }
  else if (act === 'printcert') window.print();
});
document.addEventListener('keydown', e => {
  if (e.target.id === 'py-code' && e.key === 'Tab') { e.preventDefault(); const t = e.target; t.setRangeText('    ', t.selectionStart, t.selectionEnd, 'end'); pyCode = t.value; return; } if (e.target.id === 't-input' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg(e.target.value); } });
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.qa) { const [i, j] = t.dataset.qa.split(',').map(Number); qz.answers[i] = j; }
  else if (t.dataset.ra) { const [i, j] = t.dataset.ra.split(',').map(Number); if (rv) rv.answers[i] = j; }
  else if (t.dataset.task) { const [w, k] = t.dataset.task.split(',').map(Number); setTask(w, k, t.checked); announce(t.checked ? 'Task completed' : 'Task marked as not done'); }
  else if (t.dataset.note) { const k = tk(...t.dataset.note.split(',').map(Number)); S.set(s => { if (t.value.trim()) s.taskNotes[k] = t.value.trim(); else delete s.taskNotes[k]; }, { silent: true }); }
  else if (t.id === 'f-goal') S.set(s => { s.goal = t.value; });
  else if (t.id === 'f-level') S.set(s => { s.level = t.value; });
  else if (t.id === 'f-language') S.set(s => { s.language = t.value; });
  else if (t.id === 'f-name') S.set(s => { s.name = t.value.trim(); });
  else if (t.id === 'f-target') S.set(s => { s.dailyTarget = +t.value; });
  else if (t.id === 'f-theme') S.set(s => { s.theme = t.value; });
  else if (t.id === 'b-import' && t.files[0]) {
    const r = new FileReader();
    r.onload = () => { try { const x = JSON.parse(r.result), nt = Object.values(x.tasks || {}).filter(Boolean).length, nn = (x.notes || []).length + Object.keys(x.taskNotes || {}).length; if (confirm(I.t(`Replace your current progress with this backup (${nt} tasks, ${nn} notes)?`))) { S.importJSON(r.result); migrateTasks(); toast('Backup restored'); } } catch (err) { toast(err instanceof SyntaxError ? 'Not a valid backup file.' : (err.message || 'That file could not be read')); } };
    r.readAsText(t.files[0]);
  }
});

document.addEventListener('submit', e => {
  if (e.target.id !== 'welcome') return;
  e.preventDefault();
  const f = new FormData(e.target);
  // The language chosen at first open drives the whole interface and lessons:
  // French opens the path in French; English or both open it in English.
  S.set(s => { s.name = (f.get('name') || '').trim(); s.goal = f.get('goal'); s.level = f.get('level'); s.language = f.get('language');
    s.dailyTarget = +f.get('dailyTarget'); s.uiLang = f.get('language') === 'French' ? 'fr' : 'en'; s.onboarded = true; s.startedAt = Date.now(); });
  loadData().then(() => { location.hash = '#/today'; render(); });
});

/* ---------- start ---------- */
S.subscribe(render);
window.addEventListener('hashchange', render);
let loadSeq = 0;
async function loadData() {
  const seq = ++loadSeq, fr = I.lang() === 'fr', get = u => fetch(u).then(r => { if (!r.ok) throw 0; return r.json(); });
  let res = await get('data/resources.json'), weeks, bank = [], prj = [], gls = [];
  try { gls = await get(fr ? 'data/glossary.fr.json' : 'data/glossary.json'); } catch { try { gls = await get('data/glossary.json'); } catch { /* none */ } }
  try { prj = await get(fr ? 'data/projects.fr.json' : 'data/projects.json'); } catch { try { prj = await get('data/projects.json'); } catch { /* none */ } }
  try { bank = await get(fr ? 'data/quizzes.fr.json' : 'data/quizzes.json'); } catch { try { bank = await get('data/quizzes.json'); } catch { /* no bank */ } }
  if (fr) try { const m = await get('data/resources.fr.json'); res = res.map(r => ({ ...r, ...(m[r.id] || {}) })); } catch { /* English titles */ }
  try { weeks = await get(fr ? 'data/curriculum.fr.json' : 'data/curriculum.json'); } catch { weeks = await get('data/curriculum.json'); }
  if (seq === loadSeq) { RES = res; WEEKS = weeks; QB = mergeExtra(bank); PRJ = prj; GLS = gls; migrateTasks(); }
}
window.addEventListener('offline', () => toast('You are offline. Lessons and progress still work; the tutor and Python need internet.'));
window.addEventListener('online', () => toast('Back online.'));
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('sw.js').then(reg => reg.addEventListener('updatefound', () => {
    const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('A new version is ready. Reload to update.'); });
  })).catch(() => { /* offline support is optional */ });
}
/* ---------- install prompt (Chromium) ---------- */
let installEvt = null;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault(); installEvt = e;
  const b = document.getElementById('b-install'); if (b) b.classList.remove('hidden');
});
document.addEventListener('click', e => {
  if (e.target.id !== 'b-install' || !installEvt) return;
  installEvt.prompt();
  installEvt.userChoice.then(() => { installEvt = null; const b = document.getElementById('b-install'); if (b) b.classList.add('hidden'); });
});
window.addEventListener('appinstalled', () => { installEvt = null; const b = document.getElementById('b-install'); if (b) b.classList.add('hidden'); });

(async () => {
  document.documentElement.dataset.theme = S.get().theme;
  try { await loadData(); }
  catch {
    $('#view').innerHTML = '<p class="muted">Could not load the course data. If you opened index.html directly from your files, run <code>python -m http.server</code> in this folder and visit http://localhost:8000.</p>';
    return;
  }
  render();
})();
