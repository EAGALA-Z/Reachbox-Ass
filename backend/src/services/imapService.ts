// src/services/imapService.ts
import { ImapFlow, FetchMessageObject } from 'imapflow';
import dotenv from 'dotenv';
import { ensureIndex, indexEmail } from './elasticsearchService';
import { categorizeEmail } from './aiService';
import { notifySlack, triggerWebhook } from './notifyService';
import { log } from '../utils/logger';
import { RawEmail } from '../types/email';
dotenv.config();

function getAccountConfigs() {
  const accounts: any[] = [];
  for (let i = 1; i <= 2; i++) {
    const host = process.env[`IMAP${i}_HOST`];
    if (!host) continue;
    accounts.push({
      id: `IMAP${i}`,
      host,
      port: Number(process.env[`IMAP${i}_PORT`] || 993),
      secure: (process.env[`IMAP${i}_TLS`] ?? 'true') === 'true',
      auth: {
        user: process.env[`IMAP${i}_USER`],
        pass: process.env[`IMAP${i}_PASS`]
      }
    });
  }
  return accounts;
}

async function parseMessage(
  client: ImapFlow,
  messageId: number | string,
  accountId: string,
  mailbox: string
): Promise<RawEmail | null> {
  // fetch message; fetchOne can return false if not found
  const msg = await client.fetchOne(messageId as any, { source: true, envelope: true, bodyStructure: true, flags: true });

  if (!msg) {
    log.warn(`Message ${messageId} not found for account ${accountId}`);
    return null;
  }

  // msg is FetchMessageObject, but we remain defensive
  const envelope = (msg as FetchMessageObject).envelope ?? {};
  const subject = (envelope.subject ? String(envelope.subject) : '') ?? '';
  const from = Array.isArray(envelope.from) ? envelope.from.map((f: any) => f?.address ?? '').join(', ') : '';
  const to = Array.isArray(envelope.to) ? envelope.to.map((t: any) => t?.address ?? '').join(', ') : '';

  // Attempt to read text content (fallback)
  let text = '';
  try {
    const parts = await client.fetchOne(messageId as any, { bodyStructure: true, source: true });
    if (parts && parts.source) {
      // parts.source may be a Buffer
      try {
        text = parts.source.toString();
      } catch (e) {
        text = String(parts.source);
      }
    }
  } catch (e) {
    log.warn('failed to read body', e);
  }

  const email: RawEmail = {
    id: String(messageId),
    account: accountId,
    folder: mailbox,
    subject,
    from,
    to,
    date: new Date().toISOString(),
    text,
    snippet: (text && text.length > 0) ? text.slice(0, 400) : '',
    receivedAt: new Date().toISOString()
  };

  return email;
}

export async function startImapSync() {
  await ensureIndex();
  const accounts = getAccountConfigs();
  if (!accounts.length) {
    log.warn('No IMAP accounts configured in env (IMAP1_*, IMAP2_*)');
    return;
  }

  for (const acc of accounts) {
    (async () => {
      const client = new ImapFlow({
        host: acc.host,
        port: acc.port,
        secure: acc.secure,
        auth: acc.auth,
        logger: false
      });

      client.on('error', err => log.error('IMAP client error', err));
      try {
        await client.connect();
        log.info('Connected to IMAP', acc.auth.user);
        const mailbox = 'INBOX';
        await client.mailboxOpen(mailbox);

        // fetch last 30 days messages
        const sinceDate = new Date();
        sinceDate.setDate(sinceDate.getDate() - 30);

        const searchResult = await client.search({ since: sinceDate.toISOString().slice(0, 10) });
        const uids: number[] = Array.isArray(searchResult) ? searchResult : [];
        const safeUids = uids.slice(-500); // cap for safety

        for (const uid of safeUids) {
          try {
            const email = await parseMessage(client, uid, acc.auth.user, mailbox);
            if (!email) continue;
            const label = await categorizeEmail(email);
            email.labels = [label];
            await indexEmail(email);
            if (label === 'Interested') {
              await notifySlack(email);
              await triggerWebhook(email);
            }
          } catch (e) {
            log.error('error processing uid', uid, e);
          }
        }

        // IMAP 'exists' event -> new messages arrived
        client.on('exists', async () => {
          try {
            // Use uidNext (correct casing) from status
            const mailboxInfo = await client.status(mailbox, { uidNext: true });
            const uidNext = (mailboxInfo && (mailboxInfo as any).uidNext) ?? null;
            const uid = uidNext ? uidNext - 1 : null;
            if (!uid || uid <= 0) {
              log.warn('Could not determine latest uid on exists event', mailboxInfo);
              return;
            }
            const email = await parseMessage(client, uid, acc.auth.user, mailbox);
            if (!email) return;
            const label = await categorizeEmail(email);
            email.labels = [label];
            await indexEmail(email);
            if (email.labels?.includes('Interested')) {
              await notifySlack(email);
              await triggerWebhook(email);
            }
          } catch (e) {
            log.error('on exists handler error', e);
          }
        });

        log.info('IMAP idle listening for', acc.auth.user);
      } catch (err) {
        log.error('IMAP connect error', err);
      }
    })();
  }
}
