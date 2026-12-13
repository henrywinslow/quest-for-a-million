import { authorized, saveState, json } from '../../lib/store.js';

export async function onRequestPost({ request, env }) {
  if (!(await authorized(request, env))) return json({ error: 'Wrong password' }, 401);
  const prev = await env.QUEST.get('undo');
  if (!prev) return json({ error: 'Nothing to undo' }, 400);
  await saveState(env, JSON.parse(prev));
  await env.QUEST.delete('undo');
  return json({ ok: true });
}
