import { Request, Response } from 'express';
import { query } from '../config/database';

export const getAll = async (req: Request, res: Response) => {
  try {
    console.log('[Industry] Starting query...');
    const result = await query('SELECT * FROM industries ORDER BY sort_order ASC');
    console.log('[Industry] Query result:', result);
    const [industries] = result;
    console.log('[Industry] Industries:', industries);
    res.json({ data: industries });
  } catch (error: any) {
    console.error('[Industry] Error:', error);
    res.status(500).json({ error: '服务器错误: ' + error.message });
  }
};