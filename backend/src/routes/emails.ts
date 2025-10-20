import { Router } from 'express';
import { searchEmails } from '../services/elasticsearchService';
import { log } from '../utils/logger';

const router = Router();

/**
 * GET /emails
 * query:
 *   q - search query
 *   account - optional
 *   folder - optional
 *   page - optional
 */
router.get('/', async (req, res) => {
  try {
    const { q = '', account, folder, page = '0', size = '20' } = req.query as any;
    const from = Number(page) * Number(size);
    const results = await searchEmails(String(q), account, folder, from, Number(size));
    res.json({ ok: true, results });
  } catch (err) {
    log.error(err);
    res.status(500).json({ ok: false, err: 'search failed' });
  }
});

export default router;
