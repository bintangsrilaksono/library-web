// src/types/api.ts

/* ===========================
   Generic wrapper & helpers
   =========================== */

export type Paginated<T> = {
  data: T[]; // biasanya array utama (kadang API pakai `items` atau `data.items`)
  page: number;
  limit: number;
  total: number;
  totalPages?: number;
  meta?: Record<string, unknown>; // tambahan fleksibel
};

export type GenericResponse<T = unknown> = {
  success?: boolean;
  message?: string;
  data?: T;
  meta?: Record<string, unknown>;
};

/* ===========================
   User / Auth
   =========================== */

export type User = {
  id: number | string;
  name: string;
  email: string;
  role?: "ADMIN" | "USER" | string;
  avatar?: string | null;
  phone?: string | null;
  createdAt?: string; // ISO date
  updatedAt?: string;
};

export type AuthPayload = {
  email: string;
  password: string;
};

export type AuthResponseData = {
  token?: string;
  accessToken?: string;
  user?: User;
};

export type AuthResponse = GenericResponse<AuthResponseData>;

/* ===========================
   Books / Authors / Categories
   =========================== */

export type BookItem = {
  id: number | string;
  title?: string;
  subtitle?: string | null;
  description?: string | null;
  isbn?: string | null;
  // cover: beberapa backend gunakan nama berbeda -> sediakan keduanya
  coverUrl?: string | null; // preferred in UI components
  coverImage?: string | null; // alias / compatibility
  coverThumbnail?: string | null;
  publishedYear?: number | null;
  pageCount?: number | null;
  language?: string | null;
  authorId?: number | string | null;
  authorName?: string | null;
  author?: Author | null; // optional embedded author object
  categoryId?: number | string | null;
  categoryName?: string | null;
  rating?: number | null; // average rating
  ratingsCount?: number | null;
  totalCopies?: number | null;
  availableCopies?: number | null;
  createdAt?: string;
  updatedAt?: string;
};

export type Author = {
  id: number | string;
  name: string;
  bio?: string | null;
  photo?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CategoryItem = {
  id: number | string;
  name: string;
  slug?: string;
  icon?: string | null; // url to icon image
  description?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

/* ===========================
   Loans / Borrowing
   =========================== */

export type LoanItem = {
  id: number | string;
  userId: number | string;
  bookId: number | string;
  bookTitle?: string;
  bookCover?: string | null;
  borrowedAt: string; // ISO date
  dueAt: string; // ISO date
  returnedAt?: string | null;
  status: "BORROWED" | "RETURNED" | "OVERDUE" | string;
  fineAmount?: number | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateLoanPayload = {
  bookId: number | string;
  userId?: number | string; // if server infers from token, omit
  dueDays?: number; // optional parameter
};

/* ===========================
   Reviews
   =========================== */

export type ReviewItem = {
  id: number | string;
  bookId: number | string;
  userId: number | string;
  userName?: string | null;
  rating: number; // typically 1..5
  comment?: string | null;
  createdAt?: string;
  updatedAt?: string;
};

export type CreateReviewPayload = {
  bookId: number | string;
  rating: number;
  comment?: string;
};

/* ===========================
   Admin / Management (generic)
   =========================== */

export type AdminStats = {
  totalUsers?: number;
  totalBooks?: number;
  totalLoans?: number;
  activeLoans?: number;
  overdueLoans?: number;
  createdAt?: string;
};

/* ===========================
   Chart / Analytics
   =========================== */

export type ChartPoint = {
  label: string; // e.g. "Jan 2025" or "2025-01-01"
  value: number;
};

export type ChartData = {
  series: Array<{
    name?: string;
    data: ChartPoint[];
  }>;
  meta?: Record<string, unknown>;
};

/* ===========================
   Query/Request param helpers
   =========================== */

export type BooksListParams = {
  q?: string; // search query
  categoryId?: number | string;
  authorId?: number | string;
  page?: number;
  limit?: number;
  sort?: string;
  recommended?: boolean;
  filter?: Record<string, string | number | boolean>;
};
