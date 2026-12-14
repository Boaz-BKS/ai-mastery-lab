// Weekly quiz. The built-in question bank is the default; the tutor can also write fresh questions.
import * as AI from './ai.js';
// Every bank holds 16 questions; each attempt draws COUNT of them at random, so a retake
// shows a different mix. COUNT is the bank maximum the data was sized for.
export const COUNT = 12;
export const passMark = n => Math.ceil(n * 0.8);

const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function arrange(q) {   // shuffle the options and track where the correct one lands
  const idx = shuffle([0, 1, 2, 3]);
  return { q: q.q, options: idx.map(i => q.options[i]), answer: idx.indexOf(q.answer), why: String(q.why || '') };
}
export const fromBank = pool => shuffle([...pool]).slice(0, COUNT).map(arrange);

export function quizPrompt(week, lang) {
  const system = `You write quizzes for learners. Output ONLY valid JSON: no markdown fences, no commentary. Write all text in ${lang === 'fr' ? 'French' : 'English'}.`;
  const material = `Week: ${week.title}\nDescription: ${week.desc}\nOutcomes: ${week.outcomes.join('; ')}\nDaily plan:\n- ${week.days.join('\n- ')}\nTasks:\n- ${week.tasks.join('\n- ')}`;
  const text = `Create ${COUNT} multiple-choice questions that test understanding and practical application of this week's material. Avoid trivia and "all of the above". Each question has exactly 4 plausible options and exactly one correct answer.\nSchema: {"questions":[{"q":"...","options":["...","...","...","..."],"answer":0,"why":"one-sentence explanation"}]}\n"answer" is the zero-based index of the correct option.\n\n${material}`;
  return { system, messages: [{ role: 'user', text }] };
}
export function parseQuiz(raw) {
  const s = String(raw).replace(/```(?:json)?/gi, '');
  const obj = JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
  const ok = (obj.questions || []).filter(q => q && typeof q.q === 'string' && Array.isArray(q.options) && q.options.length === 4
    && q.options.every(o => typeof o === 'string') && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
  if (ok.length < 3) throw new Error('bad quiz');
  return ok.slice(0, COUNT).map(arrange);
}
export async function makeQuiz(week, lang) {
  for (let attempt = 0; attempt < 2; attempt++) {
    const { system, messages } = quizPrompt(week, lang);
    try { return parseQuiz(await AI.ask(messages, system)); }
    catch (e) { if (!(e instanceof SyntaxError || e.message === 'bad quiz')) throw e; }
  }
  throw new Error('The tutor could not build a valid quiz. Please try again.');
}
