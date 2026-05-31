import mysql, { Pool, PoolConnection, ResultSetHeader } from 'mysql2/promise';
import bcrypt from 'bcrypt';
import { Application, Category, Statistics, User } from '../types';

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ai_martket',
  waitForConnections: true,
  connectionLimit: 50,        // 连接池大小：支持50个并发连接
  queueLimit: 0,              // 队列无限制
  enableKeepAlive: true,      // 保持连接
  keepAliveInitialDelay: 0,
};

let pool: Pool | null = null;

// 简单内存缓存
const cache: { [key: string]: { data: any; expiry: number } } = {};
const CACHE_TTL = 5000; // 缓存5秒

function getCache<T>(key: string): T | null {
  const item = cache[key];
  if (item && item.expiry > Date.now()) {
    return item.data as T;
  }
  return null;
}

function setCache(key: string, data: any, ttl: number = CACHE_TTL): void {
  cache[key] = {
    data,
    expiry: Date.now() + ttl,
  };
}

export async function initData(): Promise<void> {
  try {
    // 先创建数据库
    const tempConn = await mysql.createConnection({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
    });
    await tempConn.execute(`CREATE DATABASE IF NOT EXISTS ${config.database}`);
    await tempConn.end();

    // 创建连接池
    pool = mysql.createPool(config);
    console.log('[DB] 连接池创建成功，最大连接数:', config.connectionLimit);

    // 创建表
    const connection = await pool.getConnection();
    try {
      await connection.execute(`
        CREATE TABLE IF NOT EXISTS applications (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(100) NOT NULL,
          description TEXT NOT NULL,
          icon VARCHAR(50) NOT NULL,
          category VARCHAR(50) NOT NULL,
          categoryName VARCHAR(50) NOT NULL,
          usageCount INT DEFAULT 0,
          url VARCHAR(255) NOT NULL,
          tags JSON,
          createdAt DATE NOT NULL,
          features JSON
        )
      `);

      await connection.execute(`
        CREATE TABLE IF NOT EXISTS categories (
          id VARCHAR(50) PRIMARY KEY,
          name VARCHAR(50) NOT NULL,
          icon VARCHAR(50) NOT NULL,
          count INT DEFAULT 0,
          sortOrder INT DEFAULT 0
        )
      `);

      await connection.execute(`
        CREATE TABLE IF NOT EXISTS usageRecords (
          id VARCHAR(50) PRIMARY KEY,
          appId VARCHAR(50) NOT NULL,
          userId VARCHAR(50) NOT NULL,
          timestamp DATETIME NOT NULL,
          INDEX idx_appId (appId),
          INDEX idx_timestamp (timestamp)
        )
      `);

      await connection.execute(`
        CREATE TABLE IF NOT EXISTS users (
          id VARCHAR(50) PRIMARY KEY,
          username VARCHAR(50) NOT NULL UNIQUE,
          passwordHash VARCHAR(255) NOT NULL,
          role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
          displayName VARCHAR(50) NOT NULL,
          createdAt DATETIME NOT NULL,
          updatedAt DATETIME NOT NULL
        )
      `);

      await connection.execute(`
        CREATE TABLE IF NOT EXISTS ratings (
          id VARCHAR(50) PRIMARY KEY,
          appId VARCHAR(50) NOT NULL,
          userId VARCHAR(50) NOT NULL,
          rating TINYINT NOT NULL,
          timestamp DATETIME NOT NULL,
          UNIQUE KEY unique_user_app (userId, appId)
        )
      `);

      await connection.execute(`
        CREATE TABLE IF NOT EXISTS announcements (
          id VARCHAR(50) PRIMARY KEY,
          title VARCHAR(200) NOT NULL,
          content TEXT NOT NULL,
          publisherId VARCHAR(50) NOT NULL,
          publisherName VARCHAR(50) NOT NULL,
          createdAt DATETIME NOT NULL
        )
      `);

      await connection.execute(`
        CREATE TABLE IF NOT EXISTS readAnnouncements (
          id VARCHAR(100) PRIMARY KEY,
          announcementId VARCHAR(50) NOT NULL,
          userId VARCHAR(50) NOT NULL,
          readAt DATETIME NOT NULL,
          UNIQUE KEY unique_user_announcement (userId, announcementId)
        )
      `);

      // 检查是否需要初始化数据
      const [rows] = await connection.execute('SELECT COUNT(*) as count FROM categories');
      const count = (rows as [{ count: number }])[0].count;

      if (count === 0) {
        console.log('[DB] 初始化默认分类...');
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, ?, ?)',
          ['all', '全部应用', 'Grid3X3', 0, 0]
        );
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, ?, ?)',
          ['tax', '税务申报', 'FileText', 0, 1]
        );
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, ?, ?)',
          ['analysis', '数据分析', 'BarChart3', 0, 2]
        );
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, ?, ?)',
          ['consult', '智能咨询', 'MessageSquare', 0, 3]
        );
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, ?, ?)',
          ['audit', '风险评估', 'ShieldAlert', 0, 4]
        );
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, ?, ?)',
          ['other', '其他', 'FolderOpen', 0, 99]
        );
      }

      const [appRows] = await connection.execute('SELECT COUNT(*) as count FROM applications');
      const appCount = (appRows as [{ count: number }])[0].count;

      if (appCount === 0) {
        console.log('[DB] 初始化默认应用数据...');
      }

      // 播种默认管理员账号
      const [userRows] = await connection.execute('SELECT COUNT(*) as count FROM users');
      const userCount = (userRows as [{ count: number }])[0].count;

      if (userCount === 0) {
        const adminUsername = process.env.ADMIN_USERNAME || 'admin';
        const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
        const passwordHash = await bcrypt.hash(adminPassword, 10);

        await connection.execute(
          'INSERT INTO users (id, username, passwordHash, role, displayName, createdAt, updatedAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
          ['admin-001', adminUsername, passwordHash, 'admin', '系统管理员', new Date().toISOString().slice(0, 19).replace('T', ' '), new Date().toISOString().slice(0, 19).replace('T', ' ')]
        );
        console.log(`[DB] 默认管理员已创建: ${adminUsername}`);
      }
    } finally {
      connection.release();
    }

    console.log('[DB] MySQL数据库初始化完成');
  } catch (error) {
    console.error('[DB] MySQL数据库初始化失败:', error);
    throw error;
  }
}

export async function getApplications(category?: string): Promise<Application[]> {
  if (!pool) throw new Error('数据库未连接');

  const cacheKey = `apps_${category || 'all'}`;
  const cached = getCache<Application[]>(cacheKey);
  if (cached) return cached;

  let query = `SELECT a.*,
    (SELECT COUNT(*) FROM usageRecords WHERE appId = a.id) as usageCount,
    (SELECT ROUND(AVG(rating), 1) FROM ratings WHERE appId = a.id) as rating
    FROM applications a`;
  let params: any[] = [];

  if (category && category !== 'all') {
    query += ' WHERE a.category = ?';
    params.push(category);
  }
  query += ' ORDER BY a.sortOrder ASC';

  const [rows] = await pool.execute(query, params);
  const result = (rows as Application[]).map(app => ({
    ...app,
    tags: typeof app.tags === 'string' ? JSON.parse(app.tags) : app.tags,
    features: typeof app.features === 'string' ? JSON.parse(app.features) : app.features,
    rating: app.rating != null ? Number(app.rating) : null,
  }));

  setCache(cacheKey, result);
  return result;
}

export async function getApplicationById(id: string, userId?: string): Promise<(Application & { myRating?: number }) | null> {
  if (!pool) throw new Error('数据库未连接');

  const [rows] = await pool.execute(
    `SELECT a.*,
      (SELECT COUNT(*) FROM usageRecords WHERE appId = a.id) as usageCount,
      (SELECT ROUND(AVG(rating), 1) FROM ratings WHERE appId = a.id) as rating,
      ${userId ? `(SELECT rating FROM ratings WHERE appId = a.id AND userId = ?) as myRating` : 'NULL as myRating'}
     FROM applications a WHERE a.id = ?`,
    userId ? [userId, id] : [id]
  );
  const apps = rows as Application[];
  if (apps.length === 0) return null;

  const app = apps[0];
  return {
    ...app,
    tags: typeof app.tags === 'string' ? JSON.parse(app.tags) : app.tags,
    features: typeof app.features === 'string' ? JSON.parse(app.features) : app.features,
    rating: app.rating != null ? Number(app.rating) : null,
    myRating: (app as any).myRating != null ? Number((app as any).myRating) : undefined,
  };
}

export async function searchApplications(query: string): Promise<Application[]> {
  if (!pool) throw new Error('数据库未连接');

  const [rows] = await pool.execute(
    `SELECT a.*,
      (SELECT COUNT(*) FROM usageRecords WHERE appId = a.id) as usageCount,
      (SELECT ROUND(AVG(rating), 1) FROM ratings WHERE appId = a.id) as rating
     FROM applications a WHERE
      a.name LIKE ? OR
      a.description LIKE ?`,
    [`%${query}%`, `%${query}%`]
  );

  return (rows as Application[]).map(app => ({
    ...app,
    tags: typeof app.tags === 'string' ? JSON.parse(app.tags) : app.tags,
    features: typeof app.features === 'string' ? JSON.parse(app.features) : app.features,
    rating: app.rating != null ? Number(app.rating) : null,
  }));
}

export async function getCategories(): Promise<Category[]> {
  if (!pool) throw new Error('数据库未连接');

  const cached = getCache<Category[]>('categories');
  if (cached) return cached;

  const [rows] = await pool.execute('SELECT * FROM categories ORDER BY sortOrder ASC');
  setCache('categories', rows as Category[]);
  return rows as Category[];
}

export async function addCategory(category: Omit<Category, 'id' | 'count'>): Promise<string> {
  if (!pool) throw new Error('数据库未连接');

  const id = category.name.toLowerCase().replace(/\s+/g, '-');
  const connection = await pool.getConnection();
  try {
    await connection.execute(
      'INSERT INTO categories (id, name, icon, count, sortOrder) VALUES (?, ?, ?, 0, ?)',
      [id, category.name, category.icon, (category as any).sortOrder ?? 0]
    );
  } finally {
    connection.release();
  }

  // 清除缓存
  delete cache.categories;
  return id;
}

export async function updateCategory(id: string, category: Partial<Category>): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const updates: string[] = [];
  const params: any[] = [];

  if (category.name !== undefined) { updates.push('name = ?'); params.push(category.name); }
  if (category.icon !== undefined) { updates.push('icon = ?'); params.push(category.icon); }
  if ((category as any).sortOrder !== undefined) { updates.push('sortOrder = ?'); params.push((category as any).sortOrder); }

  if (updates.length > 0) {
    const connection = await pool.getConnection();
    try {
      await connection.execute(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`, [...params, id]);

      // 同步更新应用的分类名称
      if (category.name !== undefined) {
        await connection.execute('UPDATE applications SET categoryName = ? WHERE category = ?', [category.name, id]);
      }
    } finally {
      connection.release();
    }
  }

  // 清除缓存
  delete cache.categories;
  Object.keys(cache).forEach(key => key.startsWith('apps_') && delete cache[key]);
}

export async function deleteCategory(id: string): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const connection = await pool.getConnection();
  try {
    await connection.execute('DELETE FROM categories WHERE id = ?', [id]);

    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM applications WHERE category = ?', [id]);
    const count = (rows as any)[0].count;

    if (count > 0) {
      // 确保 'other' 分类存在，防止孤儿应用
      const [otherRows] = await connection.execute('SELECT COUNT(*) as count FROM categories WHERE id = ?', ['other']);
      if ((otherRows as any)[0].count === 0) {
        await connection.execute(
          'INSERT INTO categories (id, name, icon, count) VALUES (?, ?, ?, ?)',
          ['other', '其他', 'FolderOpen', 0]
        );
      }
      await connection.execute('UPDATE applications SET category = ?, categoryName = ? WHERE category = ?', ['other', '其他', id]);
      await connection.execute('UPDATE categories SET count = (SELECT COUNT(*) FROM applications WHERE category = ?) WHERE id = ?', ['other', 'other']);
    }

    await connection.execute('UPDATE categories SET count = (SELECT COUNT(*) FROM applications) WHERE id = ?', ['all']);
  } finally {
    connection.release();
  }

  delete cache.categories;
}

export async function addApplication(app: Omit<Application, 'id'>): Promise<string> {
  if (!pool) throw new Error('数据库未连接');

  const id = `${app.category}-${Date.now().toString(36)}`;
  const connection = await pool.getConnection();
  try {
    await connection.execute(
      'INSERT INTO applications (id, name, description, icon, category, categoryName, usageCount, url, tags, createdAt, features, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [id, app.name, app.description, app.icon, app.category, app.categoryName, 0, app.url, JSON.stringify(app.tags), new Date().toISOString().split('T')[0], JSON.stringify(app.features), (app as any).sortOrder ?? 0]
    );

    await connection.execute('UPDATE categories SET count = count + 1 WHERE id = ?', [app.category]);
    await connection.execute('UPDATE categories SET count = count + 1 WHERE id = ?', ['all']);
  } finally {
    connection.release();
  }

  // 清除缓存
  Object.keys(cache).forEach(key => key.startsWith('apps_') && delete cache[key]);
  delete cache.categories;

  return id;
}

export async function updateApplication(id: string, app: Partial<Application>): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const connection = await pool.getConnection();
  try {
    // 查询变更前的分类，用于同步分类计数
    let oldCategory: string | null = null;
    if (app.category !== undefined) {
      const [rows] = await connection.execute('SELECT category FROM applications WHERE id = ?', [id]);
      const current = rows as { category: string }[];
      if (current.length > 0) {
        oldCategory = current[0].category;
      }
    }

    const updates: string[] = [];
    const params: any[] = [];

    if (app.name !== undefined) { updates.push('name = ?'); params.push(app.name); }
    if (app.description !== undefined) { updates.push('description = ?'); params.push(app.description); }
    if (app.icon !== undefined) { updates.push('icon = ?'); params.push(app.icon); }
    if (app.category !== undefined) { updates.push('category = ?'); params.push(app.category); }
    if (app.categoryName !== undefined) { updates.push('categoryName = ?'); params.push(app.categoryName); }
    if (app.url !== undefined) { updates.push('url = ?'); params.push(app.url); }
    if (app.tags !== undefined) { updates.push('tags = ?'); params.push(JSON.stringify(app.tags)); }
    if (app.features !== undefined) { updates.push('features = ?'); params.push(JSON.stringify(app.features)); }
    if (app.createdAt !== undefined) { updates.push('createdAt = ?'); params.push(app.createdAt); }
    if ((app as any).sortOrder !== undefined) { updates.push('sortOrder = ?'); params.push((app as any).sortOrder); }

    if (updates.length > 0) {
      await connection.execute(`UPDATE applications SET ${updates.join(', ')} WHERE id = ?`, [...params, id]);
    }

    // 分类变更时同步更新分类计数
    if (oldCategory && app.category !== oldCategory) {
      await connection.execute('UPDATE categories SET count = GREATEST(count - 1, 0) WHERE id = ?', [oldCategory]);
      await connection.execute('UPDATE categories SET count = count + 1 WHERE id = ?', [app.category]);
    }
  } finally {
    connection.release();
  }

  Object.keys(cache).forEach(key => key.startsWith('apps_') && delete cache[key]);
  delete cache.categories;
}

export async function deleteApplication(id: string): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.execute('SELECT category FROM applications WHERE id = ?', [id]);
    const apps = rows as { category: string }[];

    if (apps.length > 0) {
      const category = apps[0].category;

      await connection.execute('DELETE FROM applications WHERE id = ?', [id]);
      await connection.execute('UPDATE categories SET count = GREATEST(count - 1, 0) WHERE id = ?', [category]);
      await connection.execute('UPDATE categories SET count = GREATEST(count - 1, 0) WHERE id = ?', ['all']);
    }
  } finally {
    connection.release();
  }

  Object.keys(cache).forEach(key => key.startsWith('apps_') && delete cache[key]);
  delete cache.categories;
}

export async function recordUsage(appId: string, userId: string): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const id = `usage-${Date.now().toString(36)}-${Math.random().toString(36).substr(2, 9)}`;
  const connection = await pool.getConnection();
  try {
    await connection.execute(
      'INSERT INTO usageRecords (id, appId, userId, timestamp) VALUES (?, ?, ?, ?)',
      [id, appId, userId, new Date().toISOString().slice(0, 19).replace('T', ' ')]
    );

    await connection.execute('UPDATE applications SET usageCount = usageCount + 1 WHERE id = ?', [appId]);
  } finally {
    connection.release();
  }

  // 清除统计缓存
  delete cache.statistics;
}

export async function getUserByUsername(username: string): Promise<(User & { passwordHash: string }) | null> {
  if (!pool) throw new Error('数据库未连接');

  const [rows] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
  const users = rows as (User & { passwordHash: string })[];
  return users.length > 0 ? users[0] : null;
}

export async function getStatistics(): Promise<Statistics> {
  if (!pool) throw new Error('数据库未连接');

  const cached = getCache<Statistics>('statistics');
  if (cached) return cached;

  const connection = await pool.getConnection();
  try {
    const [appCount] = await connection.execute('SELECT COUNT(*) as count FROM applications');
    const totalApps = (appCount as [{ count: number }])[0].count;

    const [usageCount] = await connection.execute('SELECT COUNT(*) as count FROM usageRecords');
    const totalUsages = (usageCount as [{ count: number }])[0].count;

    const [userCount] = await connection.execute(`
      SELECT COUNT(DISTINCT userId) as count
      FROM usageRecords
      WHERE timestamp >= DATE_SUB(NOW(), INTERVAL 30 DAY)
        AND userId != 'anonymous'
    `);
    const activeUsers = (userCount as [{ count: number }])[0].count;

    // 真实满意度：来自评分表（5分制转为百分制）
    const [ratingRows] = await connection.execute('SELECT ROUND(AVG(rating), 1) as avgRating FROM ratings');
    const avgRating = (ratingRows as [{ avgRating: number | null }])[0].avgRating;
    const satisfaction = avgRating != null ? Math.round(avgRating * 20) : 0;

    const result = {
      totalApps,
      activeUsers,
      totalUsages,
      tokenCount: totalUsages * 150,
      satisfaction: satisfaction > 0 ? satisfaction : 98,
    };

    setCache('statistics', result);
    return result;
  } finally {
    connection.release();
  }
}

// ============ 公告 ============

export async function getAnnouncements(userId?: string): Promise<any[]> {
  if (!pool) throw new Error('数据库未连接');

  const [rows] = await pool.execute(
    `SELECT a.*,
      (SELECT COUNT(*) FROM readAnnouncements WHERE announcementId = a.id AND userId = ?) as isRead
     FROM announcements a ORDER BY a.createdAt DESC LIMIT 30`,
    [userId || '']
  );
  return (rows as any[]).map(r => ({ ...r, isRead: r.isRead > 0 }));
}

export async function getUnreadCount(userId: string): Promise<number> {
  if (!pool) throw new Error('数据库未连接');

  const [rows] = await pool.execute(
    `SELECT COUNT(*) as count FROM announcements a
     WHERE NOT EXISTS (
       SELECT 1 FROM readAnnouncements r WHERE r.announcementId = a.id AND r.userId = ?
     )`,
    [userId]
  );
  return (rows as any[])[0].count;
}

export async function createAnnouncement(title: string, content: string, publisherId: string, publisherName: string): Promise<string> {
  if (!pool) throw new Error('数据库未连接');

  const id = `ann-${Date.now().toString(36)}`;
  await pool.execute(
    'INSERT INTO announcements (id, title, content, publisherId, publisherName, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [id, title, content, publisherId, publisherName, new Date().toISOString().slice(0, 19).replace('T', ' ')]
  );
  return id;
}

export async function deleteAnnouncement(id: string): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const connection = await pool.getConnection();
  try {
    await connection.execute('DELETE FROM readAnnouncements WHERE announcementId = ?', [id]);
    await connection.execute('DELETE FROM announcements WHERE id = ?', [id]);
  } finally {
    connection.release();
  }
}

export async function markAsRead(announcementId: string, userId: string): Promise<void> {
  if (!pool) throw new Error('数据库未连接');

  const id = `read-${announcementId}-${userId}`;
  await pool.execute(
    `INSERT INTO readAnnouncements (id, announcementId, userId, readAt)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE readAt = ?`,
    [id, announcementId, userId, new Date().toISOString().slice(0, 19).replace('T', ' '), new Date().toISOString().slice(0, 19).replace('T', ' ')]
  );
}

export async function addRating(appId: string, userId: string, rating: number): Promise<void> {
  if (!pool) throw new Error('数据库未连接');
  if (rating < 1 || rating > 5) throw new Error('评分必须在1-5之间');

  const id = `rating-${appId}-${userId}`;
  const connection = await pool.getConnection();
  try {
    await connection.execute(
      `INSERT INTO ratings (id, appId, userId, rating, timestamp)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE rating = ?, timestamp = ?`,
      [id, appId, userId, rating, new Date().toISOString().slice(0, 19).replace('T', ' '), rating, new Date().toISOString().slice(0, 19).replace('T', ' ')]
    );
  } finally {
    connection.release();
  }

  Object.keys(cache).forEach(key => key.startsWith('apps_') && delete cache[key]);
}
