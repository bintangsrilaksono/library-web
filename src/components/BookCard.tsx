// src/components/BookCard.tsx
import React, { useState } from "react";
import Card from "./ui/Card";
import type { BookItem } from "../types/api";

type Props = {
  book: BookItem;
  width?: number; // px
};

function safeString(x: unknown, fallback = ""): string {
  if (typeof x === "string") return x;
  if (x === null || x === undefined) return fallback;
  return String(x);
}

export default function BookCard({
  book,
  width = 224,
}: Props): React.ReactElement {
  const h = React.createElement;
  const [imgLoaded, setImgLoaded] = useState(false);

  // sizes according to your spec
  const coverHeight = 336; // image area height
  const metaHeight = 132; // bottom info area height
  const totalHeight = coverHeight + metaHeight; // 468

  const coverSrc =
    typeof book.coverImage === "string" && book.coverImage.length > 0
      ? book.coverImage
      : "";

  const placeholderInner = h("div", {
    style: {
      width: 96,
      height: 96,
      borderRadius: 8,
      background: "#e8f3ff",
    },
  });

  const placeholder = h(
    "div",
    {
      style: {
        width: "100%",
        height: coverHeight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg,#f7fbff,#ffffff)",
        borderRadius: 8,
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.02)",
      },
    },
    placeholderInner
  );

  const img = coverSrc
    ? h("img", {
        src: coverSrc,
        alt: safeString(book.title, "book cover"),
        style: {
          width: "100%",
          height: coverHeight,
          objectFit: "cover",
          display: imgLoaded ? "block" : "none",
        },
        onLoad: () => setImgLoaded(true),
        onError: (e: Event) => {
          const t = e.target as HTMLImageElement | null;
          if (t) t.style.display = "none";
          setImgLoaded(false);
        },
      })
    : null;

  const coverArea = h(
    "div",
    {
      style: {
        width: "100%",
        position: "relative",
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
        overflow: "hidden",
      },
    },
    imgLoaded && img ? img : placeholder
  );

  const title = h(
    "div",
    {
      style: {
        fontSize: 16,
        fontWeight: 700,
        color: "var(--neutral-900,#0f172a)",
        lineHeight: 1.2,
      },
    },
    safeString(book.title ?? "Book Name")
  );

  const authorName =
    typeof book.author === "object" &&
    book.author !== null &&
    "name" in book.author
      ? safeString((book.author as Record<string, unknown>).name, "Author name")
      : safeString(
          (book as Record<string, unknown>).authorName ??
            (book as Record<string, unknown>).author ??
            "Author name"
        );

  const author = h(
    "div",
    {
      style: {
        fontSize: 13,
        color: "var(--neutral-600,#6b7280)",
        marginTop: 8,
      },
    },
    authorName
  );

  const rating = h(
    "div",
    {
      style: {
        marginTop: 10,
        display: "flex",
        alignItems: "center",
        gap: 8,
        fontSize: 13,
        color: "var(--neutral-700,#374151)",
      },
    },
    h("span", { style: { fontSize: 14, color: "#f59e0b" } }, "★"),
    h("span", null, String(book.rating ?? 0))
  );

  // bottom meta box fixed height
  const metaBox = h(
    "div",
    {
      style: {
        width: "100%",
        height: metaHeight,
        padding: 16,
        boxSizing: "border-box",
        background: "#fff",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-start",
      },
    },
    title,
    author,
    rating
  );

  const cardInner = h(
    "div",
    {
      style: {
        width: "100%",
        display: "flex",
        flexDirection: "column",
        height: totalHeight,
      },
    },
    coverArea,
    metaBox
  );

  return h(
    "div",
    { style: { width, marginRight: 20, marginBottom: 24 } },
    h(
      Card as unknown as React.ElementType,
      {
        className: "rounded-md",
        as: "div",
        style: { overflow: "hidden", width } as Record<string, unknown>,
      },
      cardInner
    )
  );
}
