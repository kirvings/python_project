import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { initData } from './database';
import applicationsRouter from './routes/applications';
import categoriesRouter from './routes/categories';
import statisticsRouter from './routes/statistics';
import authRouter from './routes/auth';
import announcementsRouter from './routes/announcements';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/announcements', announcementsRouter);
app.use('/api/applications', applicationsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/statistics', statisticsRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

async function startServer() {
  try {
    await initData();
    console.log('[DB] 数据库初始化完成');

    app.listen(PORT, () => {
      console.log(`[API] 服务器运行在 http://localhost:${PORT}`);
      console.log(`[API] 可用接口:`);
      console.log(`  - POST /api/auth/login - 用户登录`);
      console.log(`  - GET  /api/auth/me - 获取当前用户`);
      console.log(`  - GET  /api/applications - 获取应用列表`);
      console.log(`  - GET  /api/applications/:id - 获取应用详情`);
      console.log(`  - POST /api/applications - 添加应用 [管理员]`);
      console.log(`  - PUT  /api/applications/:id - 更新应用 [管理员]`);
      console.log(`  - DELETE /api/applications/:id - 删除应用 [管理员]`);
      console.log(`  - POST /api/applications/:id/usage - 记录使用 [需登录]`);
      console.log(`  - GET  /api/categories - 获取分类列表`);
      console.log(`  - GET  /api/statistics - 获取统计数据`);
    });
  } catch (error) {
    console.error('[API] 启动失败:', error);
    process.exit(1);
  }
}

startServer();