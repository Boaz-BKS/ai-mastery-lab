// Single source of truth. Everything is saved in this browser only.
const KEY = 'aiml.v3', OLD = 'aiMasteryLab_v1';
const defaults = { name: '', dailyTarget: 2, theme: 'system', tasks: {}, hours: 0,
  activity: {}, minutes: {}, taskNotes: {}, quizzes: {}, pp: {}, custom: [], portfolio: {}, lastBackup: '', onboarded: false, uiLang: '', goal: '', level: '', language: 'English',
  startedAt: 0, finishedAt: '', quizExtra: {},
  notes: [], projects: {}, challengeDone: [] };

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) return { ...defaults, ...s }; } catch {}
  try { // one-time migration from the desktop version's data
    const o = JSON.parse(localStorage.getItem(OLD));
    if (o) return { ...defaults, tasks: o.tasks || {}, hours: o.hours || 0, notes: o.notes || [],
      projects: o.projects || {}, challengeDone: o.challengeDone || [], onboarded: Object.keys(o.tasks || {}).length > 0,
      name: o.settings?.name && o.settings.name !== 'Learner' ? o.settings.name : '',
      dailyTarget: +o.settings?.dailyTarget || 2 };
  } catch {}
  return { ...defaults };
}
let state = load();
const subs = new Set();
export const get = () => state;
export const subscribe = f => subs.add(f);
export function set(fn, opts = {}) {
  fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full/blocked */ }
  if (!opts.silent) subs.forEach(f => f());
}
export const exportJSON = () => JSON.stringify(state, null, 2);
export function importJSON(text) {
  const x = JSON.parse(text);
  if (!x || typeof x !== 'object' || typeof x.tasks !== 'object') throw new Error('Not a valid backup file.');
  state = { ...defaults, ...x };
  set(() => {});
}
export function reset() { state = { ...defaults }; set(() => {}); }
