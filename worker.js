// Cloudflare Worker entry: serves public/ as static assets and routes /api/* to the handlers.
import * as state from './functions/api/state.js';
import * as login from './functions/api/login.js';
import * as parse from './functions/api/parse.js';
import * as commit from './functions/api/commit.js';
import * as undo from './functions/api/undo.js';

const ROUTES = { state, login, parse, commit, undo };

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const m = /^\/api\/([a-z]+)\/?$/.exec(url.pathname);
    if (m) {
      const mod = ROUTES[m[1]];
      const method = request.method.charAt(0) + request.method.slice(1).toLowerCase();
      const handler = mod && mod[`onRequest${method}`];
      if (!handler) return new Response('Not found', { status: 404 });
      return handler({ request, env, ctx });
    }
    return env.ASSETS.fetch(request);
  },
};
