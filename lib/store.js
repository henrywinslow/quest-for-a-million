import { emptyState } from './engine.js';

// KV binding: QUEST. Keys: "state" (public game state), "undo" (state before the last entry),
// "entry:<id>" (full private journal text).
export async function loadState(env) {
  const raw = await env.QUEST.get('state');
  return raw ? JSON.parse(raw) : emptyState();
}

export async function saveState(env, state) {
  await env.QUEST.put('state', JSON.stringify(state));
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

async function sha(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return new Uint8Array(buf);
}

// Compares the password from the Authorization header with JOURNAL_PASSWORD.
export async function authorized(request, env) {
  if (!env.JOURNAL_PASSWORD) return false;
  let given = (request.headers.get('authorization') || '').replace(/^Bearer\s+/i, '');
  try { given = decodeURIComponent(given); } catch {}
  given = given.trim();
  const [a, b] = await Promise.all([sha(given), sha(String(env.JOURNAL_PASSWORD).trim())]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}
