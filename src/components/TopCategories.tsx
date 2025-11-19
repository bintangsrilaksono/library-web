// src/components/TopCategories.tsx
import React from "react";
import { Link } from "react-router-dom";
import Card from "./ui/Card";
import type { CategoryItem } from "../types/api";

type Props = {
  list?: CategoryItem[]; // optional; jika diberikan, akan dipakai untuk override
};

const DEFAULT_CATEGORIES: CategoryItem[] = [
  {
    id: 1,
    name: "Fiction",
    icon: "/images/fiction.png",
  } as unknown as CategoryItem,
  {
    id: 2,
    name: "Non-Fiction",
    icon: "/images/non-fiction.png",
  } as unknown as CategoryItem,
  {
    id: 3,
    name: "Self-Improvement",
    icon: "/images/self-improvement.png",
  } as unknown as CategoryItem,
  {
    id: 4,
    name: "Finance",
    icon: "/images/finance.png",
  } as unknown as CategoryItem,
  {
    id: 5,
    name: "Science",
    icon: "/images/science.png",
  } as unknown as CategoryItem,
  {
    id: 6,
    name: "Education",
    icon: "/images/education.png",
  } as unknown as CategoryItem,
];

export default function TopCategories({
  list = [],
}: Props): React.ReactElement {
  const h = React.createElement;
  const items =
    Array.isArray(list) && list.length > 0 ? list : DEFAULT_CATEGORIES;

  function renderCategory(c: CategoryItem) {
    const key = String(c.id ?? c.name);
    const to = `/books?categoryId=${encodeURIComponent(String(c.id))}`;
    const iconSrc =
      typeof c.icon === "string" && c.icon.trim().length > 0
        ? c.icon
        : "/images/placeholder.png";

    // icon box (ikon di atas)
    const iconBox = h(
      "div",
      {
        style: {
          width: 163,
          height: 64,
          borderRadius: 12,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "var(--primary-100, #e6f2ff)",
          marginBottom: 8,
        },
      },
      h("img", {
        src: iconSrc,
        alt: c.name ?? "category",
        className: "object-contain",
        style: { width: 74, height: 74 },
        onError: (e: Event) => {
          const t = e.target as HTMLImageElement | null;
          if (t) t.src = "/images/placeholder.png";
        },
      })
    );

    const label = h(
      "div",
      {
        style: {
          fontSize: "13px",
          textAlign: "center",
          color: "var(--neutral-900, #0f172a)",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
          width: "100%",
        },
      },
      c.name
    );

    const cardInner = h(
      "div",
      {
        style: {
          width: 163,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 12,
          paddingBottom: 12,
        },
      },
      iconBox,
      label
    );

    return h(
      Link,
      {
        key,
        to,
        className: "no-underline",
        style: {
          display: "inline-block",
          width: 163,
          flexShrink: 0,
          marginRight: 12,
        },
        "aria-label": `Category ${c.name}`,
      },
      h(
        Card as unknown as React.ElementType,
        {
          className: "rounded-xl shadow-card",
          as: "div",
          style: {
            background: "white",
            boxShadow: "0 6px 18px rgba(12,24,40,0.04)",
          } as Record<string, unknown>,
        },
        cardInner
      )
    );
  }

  const container = h(
    "nav",
    { className: "mx-auto", style: { maxWidth: 1200, padding: "16px" } },
    h(
      "div",
      {
        style: {
          display: "flex",
          flexWrap: "nowrap",
          gap: 12,
          justifyContent: "center",
          overflowX: "auto",
          paddingBottom: 8,
          WebkitOverflowScrolling: "touch",
        },
      },
      ...items.map((c) => renderCategory(c))
    )
  );

  return container;
}
