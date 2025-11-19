// src/components/BookGrid.tsx
import React, { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import BookCard from "./BookCard";
import Button from "./ui/Button";
import type { BookItem } from "../types/api";

type Props = {
  books: BookItem[];
  loading?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  hasMore?: boolean;
  cardWidth?: number;
};

export default function BookGrid({
  books,
  loading = false,
  loadingMore = false,
  onLoadMore,
  hasMore = false,
  cardWidth = 224,
}: Props): React.ReactElement {
  const h = React.createElement;
  const navigate = useNavigate();

  // helper for keyboard navigation (Enter / Space)
  const handleKeyNavigate = useCallback(
    (e: React.KeyboardEvent, id: string | number) => {
      const k = (e as React.KeyboardEvent).key;
      if (k === "Enter" || k === " " || k === "Spacebar") {
        e.preventDefault();
        navigate(`/books/${id}`);
      }
    },
    [navigate]
  );

  const heading = h(
    "h3",
    { style: { fontSize: 24, fontWeight: 700, marginBottom: 16 } },
    ""
  );

  // layout: 5 columns of cardWidth px; container maxWidth 1200, gap 20px
  const columns = 5;
  const gap = 20;
  const gridWidth = columns * cardWidth + (columns - 1) * gap;

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, ${cardWidth}px)`,
    justifyContent: "center",
    gap,
    width: gridWidth,
    margin: "0 auto",
  };

  const responsiveStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(auto-fit, minmax(${cardWidth}px, 1fr))`,
    gap,
    width: "100%",
  };

  const loadMore =
    onLoadMore && hasMore
      ? h(
          "div",
          { style: { textAlign: "center", marginTop: 16, width: "100%" } },
          h(
            Button,
            {
              variant: "outline",
              size: "md",
              loading: loadingMore,
              onClick: onLoadMore,
            },
            "Load More"
          )
        )
      : null;

  // if loading and no books: show skeletons but keep same dimensions
  if (loading && (!Array.isArray(books) || books.length === 0)) {
    const skeletons = new Array(columns).fill(null).map((_, i) =>
      h("div", {
        key: i,
        style: {
          width: cardWidth,
          height: 468,
          background: "linear-gradient(180deg,#f7fbff,#fff)",
          borderRadius: 8,
          boxShadow: "0 8px 30px rgba(16,24,40,0.04)",
        },
      })
    );

    return h(
      "section",
      { style: { paddingTop: 16, paddingBottom: 24 } },
      h(
        "div",
        {
          className: "site-container",
          style: { maxWidth: 1200, margin: "0 auto", padding: "0 16px" },
        },
        heading
      ),
      h(
        "div",
        { style: { display: "flex", justifyContent: "center", marginTop: 8 } },
        h("div", { style: gridStyle }, ...skeletons)
      )
    );
  }

  // choose style based on viewport width, safe for SSR
  const isWide =
    typeof window !== "undefined" ? window.innerWidth >= 1280 : true;
  const chosenGridStyle = isWide ? gridStyle : responsiveStyle;

  // ensure books is an array
  const safeBooks = Array.isArray(books) ? books : [];

  // build book cards wrapped with clickable container
  const items = safeBooks.map((b) =>
    h(
      "div",
      {
        key: String(b.id ?? Math.random()),
        role: "link",
        tabIndex: 0,
        onClick: () => navigate(`/books/${b.id}`),
        onKeyDown: (e: React.KeyboardEvent) => handleKeyNavigate(e, b.id ?? ""),
        style: {
          cursor: "pointer",
          userSelect: "none",
          outline: "none",
          width: cardWidth,
        },
        className: "book-card",
        "aria-label": `View details for ${typeof b.title === "string" ? b.title : "book"}`,
      },
      h(BookCard, {
        book: b,
        width: cardWidth,
      })
    )
  );

  return h(
    "section",
    { style: { paddingTop: 16, paddingBottom: 24 } },
    h(
      "div",
      {
        className: "site-container",
        style: { maxWidth: 1200, margin: "0 auto", padding: "0 16px" },
      },
      heading
    ),
    h(
      "div",
      { style: { width: "100%", display: "flex", justifyContent: "center" } },
      h("div", { style: chosenGridStyle }, ...items)
    ),
    loadMore
  );
}
