import { loadState, json } from '../../lib/store.js';
import { publicView } from '../../lib/engine.js';

export async function onRequestGet({ env }) {
  const state = await loadState(env);
  return json(publicView(state));
}
