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
  myRating?: number;
  sortOrder?: number;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  count: number;
  sortOrder?: number;
}

export interface User {
  id: string;
  username: string;
  role: 'user' | 'admin';
  displayName: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  publisherName: string;
  createdAt: string;
  isRead: boolean;
}