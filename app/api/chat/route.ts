import { NextResponse } from 'next/server';
import { buildSystemPrompt, respond } from '../../../lib/chatbot';

export const runtime = 'nodejs';
export const maxDuration = 60;

type ProviderConfig = {
  apiKey: string;
  baseUrl: string;
  model: string;
};

/**
 * Resolve API key, base URL, and default model atomically from the first
 * configured provider so keys and endpoints can never mismatch.
 */
function resolveProvider(): ProviderConfig | null {
  const explicitBase = (process.env.OPENCODE_ZEN_BASE_URL || process.env.AI_BASE_URL || '').replace(/\/+$/, '');
  const explicitModel = process.env.OPENCODE_ZEN_MODEL || process.env.AI_MODEL || '';

  const candidates: Array<{ key?: string; baseUrl: string; model: string }> = [
    {
      key: process.env.OPENCODE_ZEN_API_KEY,
      baseUrl: explicitBase || 'https://opencode.ai/zen/v1',
      model: explicitModel || 'deepseek-v4-flash-free',
    },
    {
      key: process.env.OPENAI_API_KEY,
      baseUrl: explicitBase || 'https://api.openai.com/v1',
      model: explicitModel || 'gpt-4o-mini',
    },
    {
      key: process.env.GROQ_API_KEY,
      baseUrl: explicitBase || 'https://api.groq.com/openai/v1',
      model: explicitModel || 'llama-3.3-70b-versatile',
    },
    {
      key: process.env.DEEPSEEK_API_KEY,
      baseUrl: explicitBase || 'https://api.deepseek.com/v1',
      model: explicitModel || 'deepseek-chat',
    },
    {
      key: process.env.GEMINI_API_KEY,
      baseUrl: explicitBase || 'https://generativelanguage.googleapis.com/v1beta/openai',
      model: explicitModel || 'gemini-2.5-flash',
    },
    {
      key: process.env.API_KEY || process.env.AI_API_KEY,
      baseUrl: explicitBase || 'https://opencode.ai/zen/v1',
      model: explicitModel || 'deepseek-v4-flash-free',
    },
  ];

  for (const c of candidates) {
    if (c.key && c.key.trim()) {
      return { apiKey: c.key.trim(), baseUrl: c.baseUrl, model: c.model };
    }
  }
  return null;
}

const MAX_MESSAGES = 10;
const MAX_CHARS_PER_MESSAGE = 600;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 24;

const ipBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (ipBuckets.size > 500) {
    for (const [k, timestamps] of ipBuckets) {
      const active = timestamps.filter((t) => now - t < RATE_WINDOW_MS);
      if (active.length === 0) ipBuckets.delete(k);
      else ipBuckets.set(k, active);
    }
  }
  const recent = (ipBuckets.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipBuckets.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipBuckets.set(ip, recent);
  return false;
}

function isAllowedOrigin(request: Request): boolean {
  if (process.env.NODE_ENV !== 'production') return true;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const { hostname } = new URL(origin);
    return (
      hostname === 'niconet.my.id' ||
      hostname === 'www.niconet.my.id' ||
      hostname === 'nicholasedmund.vercel.app' ||
      hostname.endsWith('.vercel.app')
    );
  } catch {
    return false;
  }
}

type ChatMessage = { role: 'user' | 'assistant'; content: string };

/**
 * Strip any non-user/assistant roles (blocking client-side system prompt injection),
 * cap message lengths, and keep only the latest conversation window.
 */
function sanitizeMessages(raw: unknown): ChatMessage[] | null {
  if (!Array.isArray(raw)) return null;
  const cleaned: ChatMessage[] = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as { role?: unknown }).role;
    const content = (item as { content?: unknown }).content;
    if ((role !== 'user' && role !== 'assistant') || typeof content !== 'string') continue;
    const trimmed = content.trim().slice(0, MAX_CHARS_PER_MESSAGE);
    if (!trimmed) continue;
    cleaned.push({ role, content: trimmed });
  }

  return cleaned.slice(-MAX_MESSAGES);
}

function streamText(text: string, status = 200): Response {
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(text));
      controller.close();
    },
  });
  return new Response(stream, {
    status,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
    },
  });
}

function getFallbackReply(messages: ChatMessage[]): Response {
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  const reply = lastUserMessage ? respond(lastUserMessage.content) : respond('');
  return streamText(reply);
}

export async function POST(request: Request) {
  if (!isAllowedOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden origin' }, { status: 403 });
  }

  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0].trim() : request.headers.get('x-real-ip') || 'local';
  if (isRateLimited(ip)) {
    return streamText(
      'You have sent quite a few messages in a short window. Feel free to browse the projects directly or email nicholasedmund18@gmail.com, and try chatting again in a few minutes.',
    );
  }

  let messages: ChatMessage[] = [];

  try {
    const body = await request.json();
    const sanitized = sanitizeMessages(body?.messages);
    if (!sanitized || sanitized.length === 0 || sanitized[sanitized.length - 1].role !== 'user') {
      return NextResponse.json({ error: 'Valid user message is required' }, { status: 400 });
    }
    messages = sanitized;

    const provider = resolveProvider();
    if (provider) {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const upstream = await fetch(`${provider.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${provider.apiKey}`,
          },
          body: JSON.stringify({
            model: provider.model,
            stream: true,
            messages: [{ role: 'system', content: buildSystemPrompt() }, ...messages],
            temperature: 0.7,
            max_tokens: 600,
          }),
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (upstream.ok && upstream.body) {
          const encoder = new TextEncoder();
          const decoder = new TextDecoder();

          const stream = new ReadableStream({
            async start(streamController) {
              const reader = upstream.body!.getReader();
              let buffer = '';
              let emittedContent = false;
              let reasoningFallback = '';

              try {
                while (true) {
                  const { done, value } = await reader.read();
                  if (done) break;
                  buffer += decoder.decode(value, { stream: true });

                  const lines = buffer.split('\n');
                  buffer = lines.pop() || '';

                  for (const line of lines) {
                    const trimmed = line.trim();
                    if (!trimmed || !trimmed.startsWith('data:')) continue;
                    const payload = trimmed.slice(5).trim();
                    if (payload === '[DONE]') continue;

                    try {
                      const json = JSON.parse(payload);
                      const delta = json.choices?.[0]?.delta || {};
                      if (typeof delta.content === 'string' && delta.content) {
                        emittedContent = true;
                        streamController.enqueue(encoder.encode(delta.content));
                      } else if (typeof delta.reasoning_content === 'string') {
                        reasoningFallback += delta.reasoning_content;
                      }
                    } catch {
                      // ignore non-JSON SSE comments
                    }
                  }
                }

                if (!emittedContent && reasoningFallback.trim()) {
                  streamController.enqueue(encoder.encode(reasoningFallback.trim()));
                }
              } catch (err) {
                console.error('Stream relay error:', err);
              } finally {
                streamController.close();
              }
            },
          });

          return new Response(stream, {
            headers: {
              'Content-Type': 'text/plain; charset=utf-8',
              'Cache-Control': 'no-cache, no-transform',
            },
          });
        }

        console.warn('AI API returned status:', upstream.status, '- Falling back to portfolio engine');
      } catch (err: unknown) {
        clearTimeout(timeoutId);
        console.warn('AI API upstream request failed, using fallback engine:', err);
      }
    }

    return getFallbackReply(messages);
  } catch (err) {
    console.error('Chat API error:', err);
    return getFallbackReply(messages);
  }
}
