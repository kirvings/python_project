import { Application, Category, Announcement } from '../types';

const BASE_URL = '/api';

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export interface Statistics {
  totalApps: number;
  activeUsers: number;
  totalUsages: number;
  tokenCount: number;
  satisfaction: number;
}

export async function fetchApplications(category?: string, searchQuery?: string): Promise<Application[]> {
  let url = `${BASE_URL}/applications`;
  const params = new URLSearchParams();
  if (category && category !== 'all') {
    params.set('category', category);
  }
  if (searchQuery) {
    params.set('q', searchQuery);
  }

  const queryString = params.toString();
  if (queryString) {
    url += `?${queryString}`;
  }

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error('获取应用列表失败');
  }
  return response.json();
}

export async function fetchApplicationById(id: string): Promise<Application> {
  const response = await fetch(`${BASE_URL}/applications/${id}`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error('获取应用详情失败');
  }
  return response.json();
}

export async function fetchCategories(): Promise<Category[]> {
  const response = await fetch(`${BASE_URL}/categories`);
  if (!response.ok) {
    throw new Error('获取分类列表失败');
  }
  return response.json();
}

export async function fetchStatistics(): Promise<Statistics> {
  const response = await fetch(`${BASE_URL}/statistics`);
  if (!response.ok) {
    throw new Error('获取统计数据失败');
  }
  return response.json();
}

export async function recordUsage(appId: string): Promise<void> {
  await fetch(`${BASE_URL}/applications/${appId}/usage`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({}),
  });
}

export async function addApplication(app: Omit<Application, 'id'>): Promise<string> {
  const response = await fetch(`${BASE_URL}/applications`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(app),
  });
  if (!response.ok) {
    throw new Error('添加应用失败');
  }
  const data = await response.json();
  return data.id;
}

export async function updateApplication(id: string, data: Partial<Application>): Promise<void> {
  await fetch(`${BASE_URL}/applications/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}

export async function deleteApplication(id: string): Promise<void> {
  await fetch(`${BASE_URL}/applications/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
}

export async function addCategory(category: Omit<Category, 'id' | 'count'>): Promise<string> {
  const response = await fetch(`${BASE_URL}/categories`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(category),
  });
  if (!response.ok) {
    throw new Error('添加分类失败');
  }
  const data = await response.json();
  return data.id;
}

export async function updateCategory(id: string, data: Partial<Category>): Promise<void> {
  await fetch(`${BASE_URL}/categories/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: JSON.stringify(data),
  });
}

export async function deleteCategory(id: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/categories/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || '删除分类失败');
  }
}

export async function fetchAnnouncements(): Promise<Announcement[]> {
  const response = await fetch(`${BASE_URL}/announcements`, {
    headers: authHeaders(),
  });
  if (!response.ok) {
    throw new Error('获取公告失败');
  }
  return response.json();
}

export async function fetchUnreadCount(): Promise<number> {
  const response = await fetch(`${BASE_URL}/announcements/unread-count`, {
    headers: authHeaders(),
  });
  if (!response.ok) return 0;
  const data = await response.json();
  return data.count;
}

export async function createAnnouncement(title: string, content: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/announcements`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ title, content }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || '发布失败');
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  await fetch(`${BASE_URL}/announcements/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
}

export async function markAnnouncementRead(id: string): Promise<void> {
  await fetch(`${BASE_URL}/announcements/${id}/read`, {
    method: 'POST',
    headers: authHeaders(),
  });
}

export async function rateApplication(appId: string, rating: number): Promise<number> {
  const response = await fetch(`${BASE_URL}/applications/${appId}/rating`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ rating }),
  });
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error || '评分失败');
  }
  const data = await response.json();
  return data.rating;
}
