import { authorized, loadState, saveState, json } from '../../lib/store.js';
import { applyEntry } from '../../lib/engine.js';

export async function onRequestPost({ request, env }) {
  if (!(await authorized(request, env))) return json({ error: 'Wrong password' }, 401);
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const state = await loadState(env);
  await env.QUEST.put('undo', JSON.stringify(state));
  const id = crypto.randomUUID();
  const result = applyEntry(state, {
    id,
    date: body.date,
    summary: body.summary,
    events: Array.isArray(body.events) ? body.events : [],
    status: body.status,
  });
  await env.QUEST.put(`entry:${id}`, JSON.stringify({ date: body.date, text: String(body.text || ''), events: body.events }));
  await saveState(env, state);
  return json({ ok: true, ...result });
}
