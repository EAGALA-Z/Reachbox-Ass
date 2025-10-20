// src/services/aiService.ts
import dotenv from 'dotenv';
dotenv.config();
import { RawEmail } from '../types/email';
import { log } from '../utils/logger';
import OpenAI from 'openai';

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const LABELS = ['Interested', 'Meeting Booked', 'Not Interested', 'Spam', 'Out of Office'];

function extractTextFromResponse(resp: any): string {
  // OpenAI SDK shapes may vary; be defensive
  if (!resp) return '';
  if (typeof resp.output_text === 'string' && resp.output_text.trim().length > 0) {
    return resp.output_text;
  }
  // older/newer shapes: resp.output could be an array of strings or objects with content
  if (Array.isArray(resp.output)) {
    let out = '';
    for (const item of resp.output) {
      if (typeof item === 'string') {
        out += item;
        continue;
      }
      if (item?.content && Array.isArray(item.content)) {
        for (const c of item.content) {
          if (typeof c === 'string') out += c;
          else if (c?.text) out += c.text;
        }
      } else if (typeof item?.text === 'string') {
        out += item.text;
      }
    }
    if (out.trim().length > 0) return out;
  }

  // fallback: try other nested access patterns
  try {
    const maybe = resp.output?.[0]?.content?.map((c: any) => c?.text ?? '').join('') ?? '';
    if (maybe.trim().length > 0) return maybe;
  } catch (_e) {}

  return '';
}

export async function categorizeEmail(email: RawEmail): Promise<string> {
  try {
    const prompt = `You are an assistant that classifies incoming prospect emails into one of these labels: ${LABELS.join(
      ', '
    )}.
Classify the following email into the *single most appropriate* label from that list. Return only the label name and nothing else.

Email subject: ${email.subject ?? ''}
Email body: ${email.text ?? email.html ?? ''}

If unsure, pick "Not Interested".`;

    const completion: any = await client.responses.create({
      model: 'gpt-4o-mini',
      input: prompt,
      max_output_tokens: 60
    });

    const raw = extractTextFromResponse(completion).trim();
    const found = LABELS.find(l => raw.toLowerCase().includes(l.toLowerCase()));
    const label = found ?? 'Not Interested';
    log.info('AI categorized', email.id, '->', label, 'raw:', raw.slice(0, 200));
    return label;
  } catch (err: any) {
    log.error('AI categorize error', err?.message ?? err);
    return 'Not Interested';
  }
}
