// src/components/Recommendations.tsx
import React, { useEffect, useState } from "react";
import BookGrid from "./BookGrid";
import type { BookItem } from "../types/api";

/* type-guards */
function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}
function looksLikeBook(obj: unknown): obj is BookItem {
  if (!isPlainObject(obj)) return false;
  return "id" in obj;
}
function isBookArray(x: unknown): x is BookItem[] {
  return Array.isArray(x) && x.every((it) => looksLikeBook(it));
}

/* extractor (mendukung nested data.books) */
function extractBooks(raw: unknown): BookItem[] {
  if (!raw) return [];
  if (isBookArray(raw)) return raw;
  if (isPlainObject(raw)) {
    const topBooks = raw["books"];
    const topData = raw["data"];
    if (isBookArray(topBooks)) return topBooks;
    if (isBookArray(topData)) return topData;
    if (isPlainObject(topData)) {
      const nestedBooks = (topData as Record<string, unknown>)["books"];
      if (isBookArray(nestedBooks)) return nestedBooks;
    }
  }
  return [];
}

export default function Recommendations(): React.ReactElement {
  const h = React.createElement;

  const [books, setBooks] = useState<BookItem[]>([]);
  const [page, setPage] = useState<number>(1);
  const [pageSize] = useState<number>(20);
  const [loading, setLoading] = useState<boolean>(false);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(false);

  async function fetchBooks(fp: number, append = false): Promise<void> {
    const qs = `?page=${fp}&pageSize=${pageSize}`;
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
      (import.meta.env.VITE_API_BASE as string | undefined) ??
      "";
    const url = base ? `${base.replace(/\/$/, "")}/books${qs}` : `/books${qs}`;

    try {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);

      const res = await fetch(url);
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        console.error(
          "Recommendations fetch failed:",
          res.status,
          res.statusText,
          txt
        );
        setError(`Server responded ${res.status}`);
        return;
      }

      let parsed: unknown = null;
      try {
        parsed = await res.json();
      } catch {
        const txt = await res.text().catch(() => "");
        console.error("Failed to parse JSON from /books; body:", txt);
        setError("Invalid JSON response from server");
        return;
      }

      // unwrap axios-like wrapper if present (res.json could be axios response object)
      if (
        isPlainObject(parsed) &&
        "data" in parsed &&
        isPlainObject((parsed as Record<string, unknown>)["data"])
      ) {
        parsed = (parsed as Record<string, unknown>)["data"];
      }

      // extract books and pagination
      const newBooks = extractBooks(parsed);
      let pagination = null as null | {
        page?: number;
        totalPages?: number;
        total?: number;
      };

      if (
        isPlainObject(parsed) &&
        "pagination" in parsed &&
        isPlainObject((parsed as Record<string, unknown>)["pagination"])
      ) {
        pagination = (parsed as Record<string, unknown>)["pagination"] as {
          page?: number;
          totalPages?: number;
          total?: number;
        };
      }

      if (append) setBooks((prev) => [...prev, ...newBooks]);
      else setBooks(newBooks);

      // determine hasMore using pagination if available else fallback to size comparison
      if (
        pagination &&
        typeof pagination.page === "number" &&
        typeof pagination.totalPages === "number"
      ) {
        setHasMore(
          pagination.page < (pagination.totalPages ?? pagination.page)
        );
      } else {
        setHasMore(newBooks.length >= pageSize);
      }

      if (newBooks.length === 0) {
        setError((prev) => prev ?? "No books returned from API");
      } else {
        setError(null);
      }
    } catch (err) {
      console.error("Failed to fetch recommendations:", err);
      setError("Failed to load recommendations");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    void fetchBooks(1, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleLoadMore(): void {
    if (loadingMore) return;
    const next = page + 1;
    setPage(next);
    void fetchBooks(next, true);
  }

  const errorBanner = error
    ? h(
        "div",
        { style: { color: "red", textAlign: "center", marginTop: 8 } },
        error
      )
    : null;

  return h(
    "div",
    null,
    errorBanner,
    h(BookGrid, {
      books,
      loading,
      loadingMore,
      onLoadMore: handleLoadMore,
      hasMore,
      cardWidth: 240,
    })
  );
}
