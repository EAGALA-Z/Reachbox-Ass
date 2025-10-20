import express from 'express';
import emailsRouter from './routes/emails';
import dotenv from 'dotenv';
dotenv.config();

export const app = express();
app.use(express.json());

app.use('/emails', emailsRouter);

// health
app.get('/health', (_, res) => res.json({ ok: true }));
