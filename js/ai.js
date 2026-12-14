// AI tutor: talks directly from the browser to the provider the learner chooses, using the learner's own key.
const CK = 'aiml.ai', HK = 'aiml.chat';   // kept separate from progress so keys never enter backups
export const PROVIDERS = {
  gemini: { name: 'Google Gemini', model: 'gemini-2.5-flash', keyUrl: 'https://aistudio.google.com/apikey' },
  groq: { name: 'Groq', model: 'llama-3.3-70b-versatile', keyUrl: 'https://console.groq.com/keys' },
  openrouter: { name: 'OpenRouter', model: 'openai/gpt-oss-20b:free', keyUrl: 'https://openrouter.ai/keys' }
};
const rd = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const wr = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* blocked */ } };
export const config = () => ({ provider: 'gemini', model: '', key: '', ...rd(CK, {}) });
export const saveConfig = c => wr(CK, c);
export const clearKey = () => wr(CK, { ...config(), key: '' });
export const history = () => rd(HK, []);
export const saveHistory = h => wr(HK, h.slice(-40));
export const clearHistory = () => wr(HK, []);

export function buildSystem(c) {
  const lang = c.language === 'Both' ? 'the language the learner writes in (English or French)' : c.language;
  return `You are the tutor inside AI Mastery Lab, an ${c.total}-week programme that takes a learner from AI user to AI builder.
The learner must complete every lesson in order. Never suggest skipping weeks or tasks. If asked about later weeks, give a one-line teaser and return to the current task.
Learner: ${c.name || 'unnamed'}; starting point: ${c.level || 'unknown'}; reason for learning AI: ${c.goal || 'not given'}. Reply in ${lang}, unless the learner writes in the other language.
Current position: Week ${c.weekNo} of ${c.total}, "${c.week.title}" (${c.week.desc})
Tasks this week:
${c.tasks.map((t, i) => `${i + 1}. [${t.done ? 'done' : 'to do'}] ${t.t}`).join('\n')}
Current task: ${c.current || 'all tasks complete'}${c.note ? `\nLearner's note on it: ${c.note}` : ''}
Weekly challenge: ${c.week.challenge}
Rules: explain clearly with practical examples, ideally from the learner's own context. Guide rather than do the work: give hints first and a full solution only if asked or clearly stuck. End with one short question that checks understanding when useful. Do not invent facts; say when unsure and tell the learner to verify. Keep replies under about 250 words unless asked for more. Never ask for passwords or secrets.`;
}

export async function ask(messages, system) {
  const c = config(), model = c.model || PROVIDERS[c.provider].model;
  const headers = { 'Content-Type': 'application/json' };
  let url, body;
  if (c.provider === 'gemini') {
    url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    headers['x-goog-api-key'] = c.key;
    body = { systemInstruction: { parts: [{ text: system }] }, generationConfig: { temperature: 0.4 },
      contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.text }] })) };
  } else {
    url = c.provider === 'groq' ? 'https://api.groq.com/openai/v1/chat/completions' : 'https://openrouter.ai/api/v1/chat/completions';
    headers.Authorization = 'Bearer ' + c.key;
    body = { model, temperature: 0.4, messages: [{ role: 'system', content: system }, ...messages.map(m => ({ role: m.role, content: m.text }))] };
  }
  let r;
  try { r = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body) }); }
  catch { throw new Error('Could not reach the AI provider. Check your internet connection.'); }
  if (!r.ok) {
    let d = ''; try { d = (await r.json()).error?.message || ''; } catch { /* no body */ }
    if (r.status === 401 || r.status === 403 || (r.status === 400 && /api key|key not valid/i.test(d))) throw new Error('The provider rejected your API key. Check it in Settings.');
    if (r.status === 429) throw new Error('Rate limit reached. Wait a minute and try again. Free plans have limits.');
    throw new Error(`The provider returned an error (${r.status}). ${d.slice(0, 200)}`);
  }
  const data = await r.json();
  const text = c.provider === 'gemini' ? (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('') : data.choices?.[0]?.message?.content;
  if (!text) throw new Error('The provider sent an empty reply. Try rephrasing your question.');
  return text;
}
