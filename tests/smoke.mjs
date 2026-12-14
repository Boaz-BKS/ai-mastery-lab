// Smoke tests: data integrity plus the main learner journeys, run in a simulated browser (jsdom).
import { JSDOM } from 'jsdom';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = f => JSON.parse(fs.readFileSync(ROOT + f, 'utf8'));
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };

/* ---------- data integrity ---------- */
const cur = read('data/curriculum.json'), curFr = read('data/curriculum.fr.json');
ok(cur.length === curFr.length, 'EN/FR curriculum have the same number of weeks');
ok(cur.every((w, i) => ['outcomes', 'days', 'tasks'].every(k => w[k].length === curFr[i][k].length) && JSON.stringify(w.resources) === JSON.stringify(curFr[i].resources)), 'EN/FR curriculum have the same shape');
const qb = read('data/quizzes.json'), qbFr = read('data/quizzes.fr.json');
ok([qb, qbFr].every(b => b.length === cur.length && b.every(wk => wk.length >= 12 && wk.every(q => q.options.length === 4 && new Set(q.options).size === 4 && q.answer === 0))), 'quiz banks: every week has well-formed questions');
ok([cur, curFr].every(c => c.every(w => w.taskIds?.length === 5 && new Set(w.taskIds).size === 5 && w.hints?.length === 5)), 'every week has 5 stable task ids and 5 hints');
const gl = read('data/glossary.json'), glFr = read('data/glossary.fr.json');
ok(gl.length === glFr.length && gl.length >= 20 && gl.every((g, i) => g.term && g.def && glFr[i].term && glFr[i].def), 'glossary has matching EN/FR entries');
const res = read('data/resources.json'), resFr = read('data/resources.fr.json');
ok(res.every(r => resFr[r.id]?.title && resFr[r.id]?.desc), 'every resource has a French title and description');
ok(cur.every(w => w.resources.every(id => res.some(r => r.id === id))), 'curriculum resource ids all exist');
const prj = read('data/projects.json'), prjFr = read('data/projects.fr.json');
ok(prj.length === prjFr.length && prj.every((p, i) => p.items.length === prjFr[i].items.length), 'EN/FR projects have the same shape');
const sw = fs.readFileSync(ROOT + 'sw.js', 'utf8');
ok([...sw.matchAll(/'((?:data|js|css|icons)\/[^']+|index\.html|manifest\.webmanifest)'/g)].every(m => fs.existsSync(ROOT + m[1])), 'every file the service worker caches exists');

/* ---------- simulated browser ---------- */
const html = fs.readFileSync(ROOT + 'index.html', 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
const dom = new JSDOM(html, { url: 'http://localhost/', pretendToBeVisual: true }), w = dom.window;
Object.assign(globalThis, { window: w, document: w.document, localStorage: w.localStorage, location: w.location, NodeFilter: w.NodeFilter, FormData: w.FormData, confirm: () => true });
Object.defineProperty(globalThis, 'navigator', { value: w.navigator, configurable: true });
w.scrollTo = () => {}; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {}; w.HTMLAnchorElement.prototype.click = () => {};
globalThis.URL.createObjectURL = () => 'blob:x'; globalThis.URL.revokeObjectURL = () => {};
globalThis.fetch = async u => { if (String(u).startsWith('data/')) { const t = fs.readFileSync(ROOT + u, 'utf8'); return { ok: true, json: async () => JSON.parse(t) }; } throw new Error('offline'); };
const errs = []; process.on('unhandledRejection', e => errs.push(String(e))); w.addEventListener('error', e => errs.push(e.message));

const S = await import('../js/store.js'); const { COUNT } = await import('../js/quiz.js'); await import('../js/app.js');
const tick = (ms = 40) => new Promise(r => setTimeout(r, ms)), go = async h => { w.location.hash = h; await tick(120); };
const view = () => document.querySelector('#view').textContent.replace(/\s+/g, ' ');
const q1 = s => document.querySelector(s), click = s => q1(s).click();
const type = (s, v) => { const el = q1(s); el.value = v; el.dispatchEvent(new w.Event('input', { bubbles: true })); el.dispatchEvent(new w.Event('change', { bubbles: true })); };
const tickBox = (s, v = true) => { const el = q1(s); el.checked = v; el.dispatchEvent(new w.Event('change', { bubbles: true })); };
async function quiz(lang, right) {
  [...document.querySelectorAll('fieldset.qz')].forEach(f => {
    const text = f.querySelector('legend').textContent.replace(/^\d+\.\s*/, ''), item = (lang === 'fr' ? qbFr : qb).flat().find(x => x.q === text);
    const labels = [...f.querySelectorAll('label.qopt')], good = labels.find(l => l.textContent.trim() === item.options[0]);
    const inp = (right ? good : labels.find(l => l !== good)).querySelector('input'); inp.checked = true; inp.dispatchEvent(new w.Event('change', { bubbles: true }));
  });
  click('[data-act="quizsubmit"]'); await tick(80);
}

await tick(150);
ok(/set up your path/.test(view()), 'first run shows the welcome questions');
q1('#welcome').dispatchEvent(new w.Event('submit', { cancelable: true, bubbles: true })); await tick(80);
ok(/Mark as done/.test(view()), 'Today shows the next step after welcome');
for (const r of ['#/learn', '#/learn/3', '#/tutor', '#/practice/python', '#/practice/prompt', '#/practice/timer', '#/workspace/notes', '#/workspace/projects', '#/workspace/backup', '#/glossary', '#/start', '#/review', '#/certificate', '#/settings'])
  { await go(r); ok(view().length > 40, 'route renders: ' + r); }
await go('#/learn/3'); ok(/Coming up/.test(view()) && q1('[data-task]').disabled, 'a later week is locked (read-only)');
await go('#/glossary'); type('#g-search', 'retrieval'); await tick(40); ok(/RAG/.test(q1('#g-list').textContent), 'glossary: search filters');
type('#g-search', 'zzzz'); await tick(40); ok(/No term matches/.test(q1('#g-list').textContent), 'glossary: empty state'); type('#g-search', '');

S.set(s => { cur[0].taskIds.forEach(id => s.tasks['w0_' + id] = true); }); await go('#/today');
ok(/Take the Week 1 quiz/.test(view()), 'finishing a week leads to its quiz');
await go('#/quiz/0'); ok(document.querySelectorAll('fieldset.qz').length === COUNT, 'quiz: ' + COUNT + ' questions from the built-in bank');
await quiz('en', false); ok(/Not quite/.test(view()) && /questions you missed/.test(view()), 'quiz: failing lists the missed questions');
await go('#/learn/1'); ok(/Coming up\. Finish/.test(view()), 'week 2 stays locked after a fail');
await go('#/quiz/0'); await quiz('en', true); ok(new RegExp('You scored ' + COUNT + ' of ' + COUNT).test(view()), 'quiz: all correct passes');
await go('#/learn/1'); ok(!/Coming up\. Finish/.test(view()), 'week 2 unlocks after passing');
await go('#/today'); ok(/around /.test(view()), 'today: ETA to finish the remaining weeks');
await go('#/learn/0'); ok(/Hint/.test(view()) && /Week complete/.test(view()) && /Quiz best/.test(view()), 'learn: hints and weekly digest on a completed week');
await go('#/review'); click('[data-act="rvnew"]'); await tick(80);
ok(document.querySelectorAll('fieldset.qz').length === 5, 'spaced review: a 5-question mix from passed weeks');

await go('#/workspace');
type('[data-wf="title"]', 'Idea'); type('[data-wf="body"]', 'Role + task + format'); click('[data-act="nsave"]'); await tick(80);
ok(/Idea/.test(q1('#n-list').textContent), 'notes: add');
type('#n-search', 'zzz'); ok(/No notes match/.test(q1('#n-list').textContent), 'notes: search'); type('#n-search', '');
click('[data-act="ndel"]'); await tick(80); ok(S.get().notes.length === 0, 'notes: delete');
await go('#/workspace/projects'); tickBox('[data-pm="0,0"]'); await tick(60); ok(/1 of 4 milestones/.test(view()), 'projects: milestone progress');
type('[data-wp="name"]', 'Mine'); click('[data-act="pcreate"]'); await tick(80); ok(document.querySelectorAll('.proj').length === 5, 'projects: create your own');
click('[data-act="pdel"]'); await tick(80); ok(S.get().custom.length === 0, 'projects: delete');
await go('#/workspace/backup'); click('#b-export'); await tick(60); ok(!!S.get().lastBackup, 'backup: export records the date');

q1('[data-ui="fr"]').click(); await tick(250);
await go('#/today'); ok(/Marquer comme fait|Passez le quiz/.test(view()) || /Semaine/.test(view()), 'French interface on Today');
await go('#/learn/1'); ok(/Défi de la semaine/.test(view()), 'French curriculum in Learn');
await go('#/workspace/projects'); ok(/Assistant de productivité/.test(view()), 'French projects');
await go('#/glossary'); ok(/Modèle/.test(view()), 'French glossary');
await go('#/review'); ok(/Révision espacée/.test(view()), 'French review page');
await go('#/learn/0'); ok(/Indice/.test(view()) && /Semaine terminée/.test(view()), 'French hints and digest');
q1('[data-ui="en"]').click(); await tick(250);
ok(document.documentElement.lang === 'en', 'switching back to English works');
ok(errs.length === 0, 'no runtime errors' + (errs.length ? ': ' + errs.join(' | ') : ''));
console.log(fails ? `\n${fails} check(s) failed` : '\nAll checks passed'); process.exit(fails ? 1 : 0);
