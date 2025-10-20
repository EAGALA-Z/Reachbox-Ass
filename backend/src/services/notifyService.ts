import axios from 'axios';
import dotenv from 'dotenv';
import { log } from '../utils/logger';
dotenv.config();

const slackWebhook = process.env.SLACK_WEBHOOK_URL;
const webhookSite = process.env.WEBHOOK_SITE_URL;

export async function notifySlack(email: { subject?: string; from?: string; account: string; snippet?: string }) {
  if (!slackWebhook) return;
  try {
    await axios.post(slackWebhook, {
      text: `*Interested* email from ${email.from} (account: ${email.account})\n*Subject:* ${email.subject}\n${email.snippet ?? ''}`
    });
  } catch (e) {
    log.error('Slack notification failed', e);
  }
}

export async function triggerWebhook(email: any) {
  if (!webhookSite) return;
  try {
    await axios.post(webhookSite, { event: 'interested_email', payload: email });
  } catch (e) {
    log.error('Webhook trigger failed', e);
  }
}
