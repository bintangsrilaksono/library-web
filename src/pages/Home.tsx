// src/pages/Home.tsx
import React, { useEffect, useState, useCallback } from "react";
import type { BookItem } from "../types/api";
import BookGrid from "../components/BookGrid";
import PopularAuthors from "../components/PopularAuthors";

type Pagination = {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
};

export default function Home(): React.ReactElement {
  const h = React.createElement;

  const [books, setBooks] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [pagination, setPagination] = useState<Pagination | null>(null);

  const BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "";

  // load function builds URL internally; useCallback depends only on BASE
  const load = useCallback(
    async (page = 1, append = false) => {
      try {
        if (page > 1) setLoadingMore(true);
        else setLoading(true);

        setError("");

        const base = BASE ? `${BASE.replace(/\/$/, "")}/books` : "/books";
        const url =
          page && Number.isFinite(page)
            ? `${base}?page=${encodeURIComponent(String(page))}&limit=20`
            : base;

        const res = await fetch(url);
        console.debug("GET /books raw response:", res);

        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          throw new Error(`Server returned ${res.status} ${txt}`);
        }

        const json = await res.json().catch(async () => {
          const txt = await res.text().catch(() => "");
          throw new Error("Invalid JSON: " + txt);
        });

        console.debug("parsed response:", json);

        const booksArray =
          json && json.data && Array.isArray(json.data.books)
            ? (json.data.books as unknown as BookItem[])
            : null;
        const pag =
          json && json.data && typeof json.data.pagination === "object"
            ? (json.data.pagination as Pagination)
            : null;

        if (booksArray) {
          setBooks((prev) => (append ? [...prev, ...booksArray] : booksArray));
        } else {
          console.warn(
            "GET /books: unexpected response shape, setting empty array"
          );
          setBooks((prev) => (append ? prev : []));
        }

        setPagination(pag);
      } catch (err) {
        console.error("Failed to load books:", err);
        setError(String((err as Error).message || "Failed to load books"));
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [BASE]
  );

  useEffect(() => {
    void load(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load]);

  const handleLoadMore = useCallback(() => {
    if (!pagination) return;
    const current = pagination.page ?? 1;
    const totalPages = pagination.totalPages ?? 1;
    if (current < totalPages) {
      void load(current + 1, true);
    }
  }, [pagination, load]);

  const hasMore = Boolean(
    pagination && (pagination.page ?? 1) < (pagination.totalPages ?? 1)
  );

  const popularAuthorsEl = h(PopularAuthors, { limit: 8 });
  const errorBanner = error
    ? h(
        "div",
        { style: { color: "red", textAlign: "center", marginTop: 8 } },
        error
      )
    : null;

  return h(
    "div",
    { className: "max-w-[1280px] mx-auto px-4 mt-10" },
    h(
      "h2",
      { className: "text-[32px] font-[700] text-neutral-800 mb-6" },
      "Recommendation"
    ),
    h(BookGrid as React.ElementType, {
      books,
      loading,
      loadingMore,
      onLoadMore: handleLoadMore,
      hasMore,
      cardWidth: 224,
    }),
    errorBanner,
    h("div", { className: "mt-10" }, popularAuthorsEl)
  );
}
