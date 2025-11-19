// src/services/booksService.ts
import api from "./api";
import { BookItem, CategoryItem } from "../types/api";

export const booksService = {
  list: async (params?: {
    q?: string;
    categoryId?: number;
    page?: number;
    limit?: number;
  }) => {
    const r = await api.get<BookItem[]>("/books", { params });
    return r.data;
  },
  recommend: async (params?: {
    by?: "rating" | "popular";
    categoryId?: number;
    limit?: number;
  }) => {
    const r = await api.get<BookItem[]>("/books/recommend", { params });
    return r.data;
  },
  getById: async (id: number) => {
    const r = await api.get<BookItem>(`/books/${id}`);
    return r.data;
  },
  categories: async () => {
    const r = await api.get<CategoryItem[]>("/categories");
    return r.data;
  },
};
