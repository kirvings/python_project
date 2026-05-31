import express from 'express';
import { getStatistics } from '../database';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const statistics = await getStatistics();
    res.json(statistics);
  } catch (error) {
    console.error('[API] 获取统计数据失败:', error);
    res.status(500).json({ error: '获取统计数据失败' });
  }
});

export default router;