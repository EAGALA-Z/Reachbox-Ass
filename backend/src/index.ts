import { app } from './app';
import dotenv from 'dotenv';
dotenv.config();
import { startImapSync } from './services/imapService';
import { log } from './utils/logger';

const port = process.env.PORT || 4000;

app.listen(port, async () => {
  log.info(`Server running on http://localhost:${port}`);
  // start IMAP sync in background (non-blocking)
  await startImapSync();
});
