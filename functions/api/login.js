import { authorized, json } from '../../lib/store.js';

export async function onRequestPost({ request, env }) {
  if (!env.JOURNAL_PASSWORD) {
    return json({ error: 'JOURNAL_PASSWORD is not set on this Worker. Add it under Settings → Variables and Secrets.' }, 401);
  }
  if (!(await authorized(request, env))) return json({ error: 'Wrong password' }, 401);
  return json({ ok: true });
}
