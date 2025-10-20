// src/services/elasticsearchService.ts
import { Client } from '@elastic/elasticsearch';
import dotenv from 'dotenv';
import { RawEmail } from '../types/email';
import { log } from '../utils/logger';

dotenv.config();

const node = process.env.ELASTICSEARCH_NODE || 'http://localhost:9200';
export const ES_INDEX = process.env.ES_INDEX || 'emails';

export const esClient = new Client({ node });

/**
 * Ensure the index exists. If not, create it with mappings.
 * We cast to `any` for the client calls to avoid strict typing overload issues
 * with @elastic/elasticsearch v9's TypeScript definitions in a quick dev setup.
 */
export async function ensureIndex() {
  try {
    // Attempt to create index; if it already exists, ignore the error.
    await esClient.indices.create({
      index: ES_INDEX,
      // `body` typed as any to avoid strict overload mismatch errors in TS.
      body: {
        mappings: {
          properties: {
            id: { type: 'keyword' },
            account: { type: 'keyword' },
            folder: { type: 'keyword' },
            subject: { type: 'text' },
            from: { type: 'text' },
            to: { type: 'text' },
            date: { type: 'date' },
            text: { type: 'text' },
            snippet: { type: 'text' },
            labels: { type: 'keyword' },
            receivedAt: { type: 'date' }
          }
        }
      }
    } as any);
    log.info(`Created Elasticsearch index: ${ES_INDEX}`);
  } catch (err: any) {
    // If index already exists, ES throws an error. Ignore that specific case.
    const msg = (err?.meta?.body?.error?.type ?? err?.message ?? '').toString();
    if (msg.includes('resource_already_exists_exception') || msg.includes('already exists')) {
      log.info(`Index ${ES_INDEX} already exists — continuing.`);
    } else {
      log.error('ensureIndex error', err);
      throw err;
    }
  }
}

/**
 * Index a single email into ES.
 */
export async function indexEmail(email: RawEmail) {
  try {
    const id = `${email.account}_${email.id}`;
    // use `document` param (v8+/v9) but cast whole params to any to avoid TS overload errors
    const resp = await esClient.index({
      index: ES_INDEX,
      id,
      document: email,
      refresh: false
    } as any);
    return resp;
  } catch (err) {
    log.error('indexEmail error', err);
    throw err;
  }
}

/**
 * Search emails.
 */
export async function searchEmails(
  q: string,
  account?: string,
  folder?: string,
  from = 0,
  size = 20
) {
  try {
    const must: any[] = [];

    if (q && q.trim().length > 0) {
      must.push({
        multi_match: {
          query: q,
          fields: ['subject^3', 'text', 'snippet', 'from', 'to']
        }
      });
    }

    if (account) must.push({ term: { account } });
    if (folder) must.push({ term: { folder } });

    const query = must.length ? { bool: { must } } : { match_all: {} };

    // Cast params to any to avoid TypeScript overload errors with the client's defs.
    const resp = await esClient.search({
      index: ES_INDEX,
      from,
      size,
      query,
      sort: [{ receivedAt: { order: 'desc' } }]
    } as any);

    // Defensive runtime handling: resp.hits.hits may be undefined in some failure states.
    const hits = (resp && resp.hits && resp.hits.hits) ? resp.hits.hits : [];

    const results = hits.map((h: any) => {
      const src = (h._source ?? {}) as Record<string, any>;
      return {
        _es_id: h._id,
        score: h._score,
        ...src
      };
    });

    return results;
  } catch (err) {
    log.error('searchEmails error', err);
    throw err;
  }
}
