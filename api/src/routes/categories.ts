import express from 'express';
import {
  getCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from '../database';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const categories = await getCategories();
    res.json(categories);
  } catch (error) {
    console.error('[API] 获取分类列表失败:', error);
    res.status(500).json({ error: '获取分类列表失败' });
  }
});

router.post('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const { name, icon } = req.body;

    if (!name || !icon) {
      return res.status(400).json({ error: '缺少必填字段' });
    }

    const id = await addCategory({ name, icon, sortOrder: req.body.sortOrder ?? 0 });
    res.status(201).json({ id, message: '分类添加成功' });
  } catch (error) {
    console.error('[API] 添加分类失败:', error);
    res.status(500).json({ error: '添加分类失败' });
  }
});

router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    await updateCategory(id, updateData);
    res.json({ message: '分类更新成功' });
  } catch (error) {
    console.error('[API] 更新分类失败:', error);
    res.status(500).json({ error: '更新分类失败' });
  }
});

router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    if (id === 'all') {
      return res.status(400).json({ error: '不能删除"全部应用"分类' });
    }

    await deleteCategory(id);
    res.json({ message: '分类删除成功' });
  } catch (error) {
    console.error('[API] 删除分类失败:', error);
    res.status(500).json({ error: '删除分类失败' });
  }
});

export default router;
