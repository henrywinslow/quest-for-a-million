import { authorized, json } from '../../lib/store.js';

export async function onRequestPost({ request, env }) {
  if (!(await authorized(request, env))) return json({ error: 'Wrong password' }, 401);
  return json({ ok: true });
}
