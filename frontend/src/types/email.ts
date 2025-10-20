// src/types/email.ts
export interface RawEmail {
  id: string;
  account?: string;
  folder?: string;
  subject?: string;
  from?: string;
  to?: string;
  date?: string;
  text?: string;
  html?: string;
  snippet?: string;
  labels?: string[];
  receivedAt?: string;
}
