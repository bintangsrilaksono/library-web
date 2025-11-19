// src/pages/BookDetail.tsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import type { BookItem, ReviewItem } from "../types/api";
import Button from "../components/ui/Button"; // sudah ada di project Anda
import Card from "../components/ui/Card";

type Maybe<T> = T | null | undefined;

function joinUrl(path: string): string {
  const base =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    (import.meta.env.VITE_API_BASE as string | undefined) ??
    "";
  if (!base) return path;
  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? "" : "/"}${path}`;
}

function getAuthHeader(): Record<string, string> {
  const token =
    localStorage.getItem("accessToken") ?? localStorage.getItem("token");
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

function safeJsonParse<T>(txt: string | null): T | undefined {
  if (!txt) return undefined;
  try {
    return JSON.parse(txt) as T;
  } catch {
    return undefined;
  }
}

export default function BookDetail(): React.ReactElement {
  const h = React.createElement;
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [book, setBook] = useState<Maybe<BookItem>>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [related, setRelated] = useState<BookItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // load main book
  async function loadBook(): Promise<void> {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const url = joinUrl(`/books/${encodeURIComponent(String(id))}`);
      console.debug("BookDetail: fetch book ->", url);
      const res = await fetch(url);
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        console.error("BookDetail: failed to fetch book", res.status, txt);
        setError(`Failed to load book (${res.status})`);
        setBook(null);
        return;
      }
      const parsed = await res.json().catch(() => null);
      console.debug("BookDetail: parsed book ->", parsed);
      // common response shapes: { data: { book: {...} } } or { data: book } or book
      let extracted: unknown = parsed;
      if (parsed && typeof parsed === "object") {
        const p = parsed as Record<string, unknown>;
        if ("data" in p) extracted = p.data;
      }
      // try to find book object
      let found: BookItem | null = null;
      if (extracted && typeof extracted === "object") {
        const e = extracted as Record<string, unknown>;
        if ("book" in e && typeof e.book === "object" && e.book !== null) {
          found = e.book as BookItem;
        } else if (
          "books" in e &&
          Array.isArray(e.books) &&
          e.books.length > 0
        ) {
          // maybe returned array
          found = e.books[0] as BookItem;
        } else {
          // maybe extracted itself is the book
          found = extracted as BookItem;
        }
      }
      setBook(found ?? null);
    } catch (err) {
      console.error("BookDetail loadBook error:", err);
      setError("Failed to load book");
      setBook(null);
    } finally {
      setLoading(false);
    }
  }

  // load reviews
  async function loadReviews(): Promise<void> {
    if (!id) return;
    try {
      const url = joinUrl(`/books/${encodeURIComponent(String(id))}/reviews`);
      console.debug("BookDetail: fetch reviews ->", url);
      const res = await fetch(url);
      if (!res.ok) {
        // server might not expose this endpoint -> ignore silently but log
        console.warn("BookDetail: reviews not found", res.status);
        setReviews([]);
        return;
      }
      const parsed = await res.json().catch(() => null);
      const maybe = parsed && typeof parsed === "object" ? parsed : null;
      // common shapes: { data: { reviews: [...] } } or { reviews: [...] } or [...]
      let arr: unknown = maybe;
      if (maybe && "data" in (maybe as Record<string, unknown>)) {
        arr = (maybe as Record<string, unknown>).data;
      }
      if (
        arr &&
        typeof arr === "object" &&
        "reviews" in (arr as Record<string, unknown>)
      ) {
        arr = (arr as Record<string, unknown>).reviews;
      }
      if (Array.isArray(arr)) {
        // cast safe
        setReviews(arr as ReviewItem[]);
      } else {
        setReviews([]);
      }
    } catch (err) {
      console.error("BookDetail loadReviews error:", err);
      setReviews([]);
    }
  }

  // load related books
  async function loadRelated(): Promise<void> {
    if (!id) return;
    try {
      const url = joinUrl(`/books/${encodeURIComponent(String(id))}/related`);
      console.debug("BookDetail: fetch related ->", url);
      const res = await fetch(url);
      if (!res.ok) {
        console.warn("BookDetail: related not found", res.status);
        setRelated([]);
        return;
      }
      const parsed = await res.json().catch(() => null);
      let arr: unknown = parsed && typeof parsed === "object" ? parsed : parsed;
      if (
        arr &&
        typeof arr === "object" &&
        "data" in (arr as Record<string, unknown>)
      ) {
        arr = (arr as Record<string, unknown>).data;
      }
      if (
        arr &&
        typeof arr === "object" &&
        "books" in (arr as Record<string, unknown>)
      ) {
        arr = (arr as Record<string, unknown>).books;
      }
      if (Array.isArray(arr)) {
        setRelated(arr as BookItem[]);
      } else {
        setRelated([]);
      }
    } catch (err) {
      console.error("BookDetail loadRelated error:", err);
      setRelated([]);
    }
  }

  useEffect(() => {
    void loadBook();
    void loadReviews();
    void loadRelated();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Add to cart -> POST /cart/items { productId, qty }
  async function handleAddToCart(): Promise<void> {
    if (!book) return;
    setActionLoading(true);
    setError(null);
    try {
      const url = joinUrl("/cart/items");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      };
      const payload = {
        productId: book.id,
        qty: 1,
      };
      console.debug("BookDetail: add to cart ->", url, payload);
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const txt = await res.text().catch(() => "");
      if (!res.ok) {
        // server often returns html on unknown route -> include text in error
        const parsed = safeJsonParse<Record<string, unknown>>(txt) ?? txt;
        console.error("Add to cart failed:", res.status, parsed);
        if (res.status === 401) {
          setError("Sesi kedaluwarsa. Silakan login lagi.");
          navigate("/login");
          return;
        }
        setError(
          `Add to cart failed: ${res.status} ${typeof parsed === "string" ? parsed : JSON.stringify(parsed)}`
        );
        return;
      }
      // success -> optionally navigate to cart
      console.debug("Add to cart success ->", txt);
      // navigate to cart page (optional)
      // navigate("/cart");
    } catch (err) {
      console.error("Add to cart error:", err);
      setError("Add to cart failed");
    } finally {
      setActionLoading(false);
    }
  }

  // Borrow -> POST /loans { bookId, days }
  async function handleBorrow(): Promise<void> {
    if (!book) return;
    setActionLoading(true);
    setError(null);
    try {
      const url = joinUrl("/loans");
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      };
      // ensure user logged in
      if (!("Authorization" in headers)) {
        setError("Anda harus login untuk meminjam buku.");
        navigate("/login");
        return;
      }
      const payload = { bookId: book.id, days: 7 };
      console.debug("BookDetail: borrow ->", url, payload);
      const res = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      const txt = await res.text().catch(() => "");
      if (!res.ok) {
        const parsed = safeJsonParse<Record<string, unknown>>(txt) ?? txt;
        console.error("Borrow failed:", res.status, parsed);
        if (res.status === 401) {
          setError("Sesi kedaluwarsa. Silakan login lagi.");
          navigate("/login");
          return;
        }
        setError(
          `Borrow failed: ${res.status} ${typeof parsed === "string" ? parsed : JSON.stringify(parsed)}`
        );
        return;
      }
      // success -> optionally navigate to /loans or /cart
      console.debug("Borrow success ->", txt);
      // navigate("/cart"); // optional
    } catch (err) {
      console.error("Borrow error:", err);
      setError("Borrow failed");
    } finally {
      setActionLoading(false);
    }
  }

  // --- UI build (no JSX) ---
  const coverSrc =
    (book && (book.coverUrl ?? book.coverImage ?? book.coverThumbnail)) ??
    "/images/book-placeholder.png";
  const titleText =
    (book && book.title) ?? (loading ? "Loading..." : "No title");
  const authorName =
    (book && (book.authorName ?? (book.author && book.author.name))) ??
    "Unknown author";
  const pageCount = (book && (book.pageCount ?? 0)) ?? 0;
  const rating = (book && (book.rating ?? 0)) ?? 0;
  const reviewsCount = reviews.length;

  const heading = h(
    "h1",
    { style: { fontSize: 28, fontWeight: 700, marginBottom: 12 } },
    titleText
  );

  const leftColumn = h(
    "div",
    { style: { width: 320, marginRight: 40 } },
    h(
      Card as React.ElementType,
      {
        as: "div",
        style: {
          width: 320,
          height: 440,
          borderRadius: 12,
          padding: 0,
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 8px 30px rgba(16,24,40,0.04)",
        },
      },
      h("img", {
        src: coverSrc,
        alt: titleText,
        style: {
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
        },
      })
    )
  );

  const metaRow = h(
    "div",
    {
      style: {
        display: "flex",
        gap: 16,
        alignItems: "center",
        color: "var(--neutral-600,#6b7280)",
        fontSize: 13,
        marginBottom: 8,
      },
    },
    h("div", null, `${pageCount} pages`),
    h("div", null, `${rating} rating`),
    h("div", null, `${reviewsCount} reviews`)
  );

  const buttons = h(
    "div",
    { style: { display: "flex", gap: 12, marginTop: 12 } },
    h(
      Button,
      {
        variant: "outline",
        size: "md",
        onClick: () => {
          void handleAddToCart();
        },
        disabled: actionLoading,
      },
      "Add to Cart"
    ),
    h(
      Button,
      {
        variant: "primary",
        size: "md",
        onClick: () => {
          void handleBorrow();
        },
        loading: actionLoading,
      },
      "Borrow Book"
    )
  );

  const rightColumn = h(
    "div",
    { style: { flex: 1, minWidth: 0 } },
    heading,
    h(
      "div",
      { style: { color: "var(--neutral-500,#9ca3af)", marginBottom: 8 } },
      authorName
    ),
    metaRow,
    h(
      "div",
      { style: { color: "var(--neutral-700,#374151)", marginBottom: 8 } },
      book?.description ?? ""
    ),
    buttons,
    error ? h("div", { style: { color: "red", marginTop: 12 } }, error) : null
  );

  const relatedEl =
    related.length > 0
      ? h(
          "div",
          { style: { marginTop: 28 } },
          h(
            "h3",
            { style: { marginBottom: 8, fontSize: 18, fontWeight: 700 } },
            "Related Books"
          ),
          h(
            "div",
            { style: { display: "flex", gap: 12 } },
            ...related.map((r) =>
              h(
                "div",
                {
                  key: String(r.id),
                  style: { width: 96, textAlign: "center", cursor: "pointer" },
                  onClick: () => {
                    navigate(`/books/${r.id}`);
                  },
                },
                h("img", {
                  src:
                    r.coverUrl ??
                    r.coverImage ??
                    r.coverThumbnail ??
                    "/images/book-placeholder.png",
                  alt: r.title ?? "cover",
                  style: {
                    width: 96,
                    height: 144,
                    objectFit: "cover",
                    borderRadius: 8,
                  },
                }),
                h(
                  "div",
                  { style: { fontSize: 12, marginTop: 6 } },
                  r.title ?? ""
                )
              )
            )
          )
        )
      : null;

  const reviewsEl =
    reviews.length > 0
      ? h(
          "div",
          { style: { marginTop: 28 } },
          h(
            "h3",
            { style: { marginBottom: 8, fontSize: 18, fontWeight: 700 } },
            "Review"
          ),
          ...reviews.map((rv) =>
            h(
              "div",
              {
                key: String(rv.id),
                style: {
                  borderTop: "1px solid #f1f5f9",
                  paddingTop: 12,
                  marginTop: 12,
                },
              },
              h("div", { style: { fontWeight: 700 } }, rv.userName ?? "User"),
              h(
                "div",
                { style: { color: "#6b7280", marginTop: 6 } },
                rv.comment ?? ""
              ),
              h(
                "div",
                { style: { color: "#9ca3af", marginTop: 6, fontSize: 12 } },
                rv.createdAt ?? ""
              )
            )
          )
        )
      : h(
          "div",
          { style: { marginTop: 28, color: "#6b7280" } },
          "No reviews yet"
        );

  // page container
  return h(
    "div",
    { className: "max-w-[1280px] mx-auto px-4 mt-10" },
    h(
      "div",
      { style: { display: "flex", alignItems: "flex-start" } },
      leftColumn,
      rightColumn
    ),
    reviewsEl,
    relatedEl
  );
}
