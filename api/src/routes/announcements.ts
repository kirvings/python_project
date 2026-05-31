import express from 'express';
import {
  getAnnouncements,
  getUnreadCount,
  createAnnouncement,
  deleteAnnouncement,
  markAsRead,
} from '../database';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const userId = (req as any).user?.id;
    const announcements = await getAnnouncements(userId);
    res.json(announcements);
  } catch (error) {
    console.error('[API] 获取公告失败:', error);
    res.status(500).json({ error: '获取公告失败' });
  }
});

router.get('/unread-count', authenticate, async (req, res) => {
  try {
    const count = await getUnreadCount(req.user!.id);
    res.json({ count });
  } catch (error) {
    console.error('[API] 获取未读数量失败:', error);
    res.status(500).json({ error: '获取未读数量失败' });
  }
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || !content) {
      res.status(400).json({ error: '请输入标题和内容' });
      return;
    }

    const id = await createAnnouncement(title, content, req.user!.id, req.user!.displayName);
    res.status(201).json({ id, message: '公告发布成功' });
  } catch (error) {
    console.error('[API] 发布公告失败:', error);
    res.status(500).json({ error: '发布公告失败' });
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await deleteAnnouncement(req.params.id);
    res.json({ message: '公告删除成功' });
  } catch (error) {
    console.error('[API] 删除公告失败:', error);
    res.status(500).json({ error: '删除公告失败' });
  }
});

router.post('/:id/read', authenticate, async (req, res) => {
  try {
    await markAsRead(req.params.id, req.user!.id);
    res.json({ message: '标记已读成功' });
  } catch (error) {
    console.error('[API] 标记已读失败:', error);
    res.status(500).json({ error: '标记已读失败' });
  }
});

export default router;
