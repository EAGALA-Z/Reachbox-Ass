export interface RawEmail {
  id: string; // unique id (imap uid or message-id)
  account: string;
  folder: string;
  subject?: string;
  from?: string;
  to?: string;
  date?: string;
  text?: string;
  html?: string;
  snippet?: string;
  rawHeaders?: Record<string,string>;
  labels?: string[]; // AI categories
  receivedAt?: string; // ISO
}
