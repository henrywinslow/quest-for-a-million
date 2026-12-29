import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { authorized, loadState, json } from '../../lib/store.js';
import { localParts } from '../../lib/engine.js';

const Event = z.object({
  type: z.enum([
    'revenue',
    'ship',
    'agent_recruited',
    'agent_stat',
    'workflow_automated',
    'workflow_30_days',
    'idea_retired',
    'quarterly_review',
  ]),
  amount: z.number().nullable().describe('revenue only: dollars received (negative for a refund)'),
  count: z.number().nullable().describe('revenue only: number of NEW paying customers in this revenue'),
  name: z.string().nullable().describe('agent name, for agent events and workflow_automated'),
  job: z.string().nullable().describe('agent_recruited only: RPG-flavored job title, e.g. "Scout of Leads"'),
  cls: z.enum(['valkyrie', 'locke', 'robo', 'tia', 'steel', 'android', 'rusty', 'red', 'alien', 'golem', 'skeleton', 'screen']).nullable()
    .describe('agent_recruited only: the sprite for this agent. Use the custom art made for it; never one already in the party.'),
  scope: z.string().nullable().describe('agent_recruited only: what the agent is responsible for'),
  metric: z.string().nullable().describe('agent_recruited only: the one metric it is judged on'),
  text: z.string().nullable().describe('short description of the event; for agent_stat, the metric reading, e.g. "42 leads/wk"'),
});

const Proposal = z.object({
  summary: z.string().describe('One or two short sentences for the public quest log. Plain, warm, a little playful.'),
  events: z.array(Event),
  status: z.object({
    current: z.string().nullable().describe('New "current status" line if the entry changes it, else null'),
    next: z.string().nullable().describe('New "next step" line if the entry names one, else null'),
  }),
});

const SYSTEM = `You turn Henry's journal entries into updates for his RPG-style progress dashboard.
Henry is building a one-person, AI-agent-run business aiming for $1,000,000 revenue in 2027, on 5 to 10 hours a week alongside a day job. It is a game.

Extract only what the entry actually says happened. Never invent revenue, customers, ships or agents.
Event types:
- revenue: money actually received. amount in dollars. count = new paying customers (0 if repeat customers or unknown).
- ship: something shipped or released this week (a page, product, feature, offer, post). One event per distinct thing shipped.
- agent_recruited: a new AI agent was set up and joins the party. Give it a short name (use Henry's name for it if he gives one), an RPG-flavored job title, a robot sprite, a one-line scope, and one metric.
  Sprites: Henry draws custom art for each new agent. Custom art: valkyrie (winged robot valkyrie in blue and gold armor with purple wings; she floats), locke (robot rogue with a blue bandana, blond hair, a jacket and a dagger; made for the agent named Locke), robo (round brass-yellow steam robot with a smokestack and an arm cannon; made for the agent named Robo), tia (robot maiden with long blue hair, white and pink armor with gold trim; made for the agent named Tia). Use the custom art made for that agent (match by name), or else custom art that isn't in the party yet, even if the job doesn't obviously match. Only when no custom art is left, fall back to a stock robot: steel, android, rusty, red, alien, golem, skeleton, screen.
  Use the exact name Henry gives the agent.
- agent_stat: Henry reports a number for an existing agent's metric.
- workflow_automated: a workflow now runs without Henry doing it by hand. name = the agent that runs it, if known.
- workflow_30_days: Henry says a workflow has run for 30 days without him touching it.
- idea_retired: an idea or business was killed or retired.
- quarterly_review: Henry did a quarterly review.

Unused fields are null. If nothing happened beyond reflection, return an empty events list.
Only set status.current or status.next when the entry clearly changes where he is or what's next. Keep them under 90 characters.
The summary must not repeat private details such as customer names, health, family or Althea matters.`;

export async function onRequestPost({ request, env }) {
  if (!(await authorized(request, env))) return json({ error: 'Wrong password' }, 401);
  if (!env.ANTHROPIC_API_KEY) return json({ error: 'ANTHROPIC_API_KEY is not set in Cloudflare' }, 500);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request' }, 400); }
  const text = String(body.text || '').trim();
  if (!text) return json({ error: 'Write something first' }, 400);

  const state = await loadState(env);
  const today = localParts().ymd;
  const context = {
    today,
    entry_date: body.date || today,
    revenue_so_far: `$${(state.gold / 100).toLocaleString('en-US')}`,
    status: state.status,
    party: state.party.map((a) => ({ name: a.name, job: a.job, metric: a.metric, robot: a.cls })),
    recent_log: state.log.slice(0, 5).map((l) => `${l.date}: ${l.summary}`),
  };

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
  try {
    const response = await client.beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'low', format: betaZodOutputFormat(Proposal) },
      system: SYSTEM,
      messages: [
        {
          role: 'user',
          content: `Dashboard context:\n${JSON.stringify(context, null, 2)}\n\nJournal entry:\n<entry>\n${text}\n</entry>`,
        },
      ],
    });
    if (response.stop_reason === 'refusal' || !response.parsed_output) {
      return json({ error: 'Claude could not read that entry. Try rewording it.' }, 502);
    }
    return json(response.parsed_output);
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) return json({ error: 'The Anthropic API key was rejected' }, 502);
    if (err instanceof Anthropic.RateLimitError) return json({ error: 'Rate limited. Try again in a minute.' }, 429);
    if (err instanceof Anthropic.APIError) return json({ error: `Claude API error (${err.status ?? 'network'})` }, 502);
    throw err;
  }
}
