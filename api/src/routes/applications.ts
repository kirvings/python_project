import express from 'express';
import jwt from 'jsonwebtoken';
import {
  getApplications,
  getApplicationById,
  searchApplications,
  addApplication,
  updateApplication,
  deleteApplication,
  recordUsage,
  addRating,
} from '../database';
import { authenticate, requireAdmin } from '../middleware/auth';
import { User } from '../types';
import { JWT_SECRET } from '../config';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { category, q } = req.query;

    if (q) {
      const results = await searchApplications(q as string);
      return res.json(results);
    }

    const applications = await getApplications(category as string);
    res.json(applications);
  } catch (error) {
    console.error('[API] 获取应用列表失败:', error);
    res.status(500).json({ error: '获取应用列表失败' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    // 尝试提取用户ID（不强制认证），用于返回该用户的评分
    let userId: string | undefined;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, JWT_SECRET) as unknown as User;
        userId = decoded.id;
      } catch { /* token无效则忽略 */ }
    }
    const application = await getApplicationById(id, userId);

    if (!application) {
      return res.status(404).json({ error: '应用不存在' });
    }

    res.json(application);
  } catch (error) {
    console.error('[API] 获取应用详情失败:', error);
    res.status(500).json({ error: '获取应用详情失败' });
  }
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, description, icon, category, categoryName, url, tags, features } = req.body;

    if (!name || !description || !icon || !category || !categoryName || !url) {
      return res.status(400).json({ error: '缺少必填字段' });
    }

    const id = await addApplication({
      name,
      description,
      icon,
      category,
      categoryName,
      url,
      tags: tags || [],
      features: features || [],
      usageCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
    });

    res.status(201).json({ id, message: '应用添加成功' });
  } catch (error) {
    console.error('[API] 添加应用失败:', error);
    res.status(500).json({ error: '添加应用失败' });
  }
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    await updateApplication(id, updateData);
    res.json({ message: '应用更新成功' });
  } catch (error) {
    console.error('[API] 更新应用失败:', error);
    res.status(500).json({ error: '更新应用失败' });
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await deleteApplication(id);
    res.json({ message: '应用删除成功' });
  } catch (error) {
    console.error('[API] 删除应用失败:', error);
    res.status(500).json({ error: '删除应用失败' });
  }
});

router.post('/:id/usage', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id || 'anonymous';

    await recordUsage(id, userId);
    res.json({ message: '使用记录成功' });
  } catch (error) {
    console.error('[API] 记录使用失败:', error);
    res.status(500).json({ error: '记录使用失败' });
  }
});

router.post('/:id/rating', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      res.status(400).json({ error: '评分必须在1-5之间' });
      return;
    }

    const userId = req.user!.id;
    await addRating(id, userId, rating);

    // 返回新的平均评分
    const app = await getApplicationById(id);
    res.json({ message: '评分成功', rating: app?.rating });
  } catch (error) {
    console.error('[API] 评分失败:', error);
    res.status(500).json({ error: '评分失败' });
  }
});

export default router;
