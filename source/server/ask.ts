/* Website assistant: the server side of the "Text us" chat.
   The chat posts { messages: [{ role, content }] } here and gets back { text }.
   If this fails or is not deployed, the chat falls back to its built in answers, so the site never breaks.

   Switching it on (Ben does this himself, never commit the key):
   1. Deploy this file as a serverless function on the chosen host (Netlify, Vercel or Cloudflare all take
      a function that receives a Request and returns a Response, which is what the default export is).
   2. Set ANTHROPIC_API_KEY in the host's environment settings.
   3. Put the function's URL in data-ai-endpoint in src/components/Concierge.astro (for example /api/ask). */
import Anthropic from '@anthropic-ai/sdk';
import { assistantRules } from '../src/data/kb';

const MODEL = 'claude-opus-5-5';
const MAX_TURNS = 12;        /* only the latest turns are sent */
const MAX_CHARS = 1000;      /* per visitor message */
const FALLBACK_TEXT = 'I cannot help with that here. Tap Text Jason below and he will text you back, or call 480.392.1001.';

type Turn = { role: 'user' | 'assistant'; content: string };

/* Clean up what the browser sent: right roles, plain strings, short, starting and ending with the visitor */
function cleanTurns(input: unknown): Turn[] | null {
  if (!Array.isArray(input)) return null;
  const turns: Turn[] = [];
  for (const m of input.slice(-MAX_TURNS * 2)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') continue;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (!content) continue;
    const last = turns[turns.length - 1];
    if (last && last.role === m.role) last.content += '\n' + content; /* the chat can send two visitor lines in a row */
    else turns.push({ role: m.role, content });
  }
  while (turns.length && turns[0].role !== 'user') turns.shift();
  const out = turns.slice(-MAX_TURNS);
  while (out.length && out[0].role !== 'user') out.shift();
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

export async function handleAsk(req: Request, apiKey: string | undefined): Promise<Response> {
  if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
  if (!apiKey) return json({ error: 'not configured' }, 503);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
  const messages = cleanTurns(body?.messages);
  if (!messages) return json({ error: 'no question' }, 400);

  const client = new Anthropic({ apiKey });
  try {
    const res = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 2000,
      /* short factual answers: low effort keeps replies quick */
      output_config: { effort: 'low' },
      /* if a request is declined, the API retries it on Anthropic's recommended fallback model */
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: assistantRules, cache_control: { type: 'ephemeral' } }],
      messages,
    });
    if (res.stop_reason === 'refusal') return json({ text: FALLBACK_TEXT });
    const text = res.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('').trim();
    return json({ text: text || FALLBACK_TEXT });
  } catch (err) {
    /* the chat shows its built in answer when this is not ok */
    return json({ error: 'upstream' }, 502);
  }
}

/* Web standard handler: works as a Netlify function, a Vercel function or a Cloudflare worker with a small wrapper */
export default (req: Request) => handleAsk(req, process.env.ANTHROPIC_API_KEY);
