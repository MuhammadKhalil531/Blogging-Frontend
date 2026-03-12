export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Blog {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  content: string;
  tags: string[];
  author: { _id: string; name: string; email: string } | string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  access_token: string;
}

export interface PaginatedBlogs {
  blogs: Blog[];
  total: number;
}

export interface AdminStats {
  totalUsers: number;
  totalBlogs: number;
  latestUsers: (User & { _id: string; createdAt: string })[];
  latestBlogs: Blog[];
}

export interface EarningSite {
  _id: string;
  title: string;
  description?: string;
  url: string;
  price: number;
  currency: string;
  active: boolean;
  paymentAddress?: string;
  paymentAmountWei?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubscriptionItem {
  earningSiteId: string;
  title: string;
  description: string;
  url: string;
  price: number;
  currency: string;
  grantedAt: string;
}
