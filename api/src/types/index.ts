export interface Application {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  categoryName: string;
  usageCount: number;
  url: string;
  tags: string[];
  createdAt: string;
  features: string[];
  rating?: number | null;
  sortOrder?: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  sortOrder?: number;
}

export interface UsageRecord {
  id: string;
  appId: string;
  userId: string;
  timestamp: string;
}

export interface Statistics {
  totalApps: number;
  activeUsers: number;
  totalUsages: number;
  tokenCount: number;
  satisfaction: number;
}

export interface User {
  id: string;
  username: string;
  role: 'user' | 'admin';
  displayName: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}