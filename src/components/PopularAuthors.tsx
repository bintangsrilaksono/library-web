// src/components/PopularAuthors.tsx
import React, { useEffect, useState } from "react";
import Card from "./ui/Card";
import type { Author } from "../types/api";

type Props = {
  limit?: number;
};

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function looksLikeAuthor(x: unknown): x is Author {
  if (!isPlainObject(x)) return false;
  const r = x as Record<string, unknown>;
  const hasId =
    "id" in r && (typeof r.id === "string" || typeof r.id === "number");
  const hasNameOrPhoto = "name" in r || "photo" in r;
  return Boolean(hasId && hasNameOrPhoto);
}

function tryToGetArrayFromParsed(parsed: unknown): Author[] | null {
  if (Array.isArray(parsed) && parsed.every((it) => looksLikeAuthor(it))) {
    return parsed as Author[];
  }

  if (!isPlainObject(parsed)) return null;
  const obj = parsed as Record<string, unknown>;

  if ("data" in obj) {
    const maybeData = obj.data;

    if (
      Array.isArray(maybeData) &&
      maybeData.every((it) => looksLikeAuthor(it))
    ) {
      return maybeData as Author[];
    }

    if (isPlainObject(maybeData)) {
      const innerAuthors = (maybeData as Record<string, unknown>)["authors"];
      if (
        Array.isArray(innerAuthors) &&
        innerAuthors.every((it: unknown) => looksLikeAuthor(it))
      ) {
        return innerAuthors as Author[];
      }
    }
  }

  const topAuthors = obj["authors"];
  if (
    Array.isArray(topAuthors) &&
    topAuthors.every((it: unknown) => looksLikeAuthor(it))
  ) {
    return topAuthors as Author[];
  }

  return null;
}

function readBookCount(a: Author): number | undefined {
  const r = a as unknown as Record<string, unknown>;
  const keys = ["bookCount", "booksCount", "books"] as const;

  for (const k of keys) {
    if (!(k in r)) continue;
    const v = r[k];
    if (typeof v === "number" && Number.isFinite(v)) return v;
    if (typeof v === "string") {
      const n = parseInt(v, 10);
      if (!Number.isNaN(n)) return n;
    }
    if (Array.isArray(v)) return v.length;
  }
  return undefined;
}

export default function PopularAuthors({
  limit = 8,
}: Props): React.ReactElement {
  const h = React.createElement;

  const [authors, setAuthors] = useState<Author[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const safeString = (v: unknown, fallback = ""): string =>
    typeof v === "string"
      ? v
      : v === null || v === undefined
        ? fallback
        : String(v);

  async function loadAuthors(): Promise<void> {
    const base =
      (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
      (import.meta.env.VITE_API_BASE as string | undefined) ??
      "";
    const qs = `?limit=${encodeURIComponent(String(limit))}`;
    const url = base
      ? `${base.replace(/\/$/, "")}/authors${qs}`
      : `/authors${qs}`;

    console.debug("DEBUG: PopularAuthors fetch URL ->", url);
    try {
      setLoading(true);
      setError(null);

      const res = await fetch(url);
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        console.error(
          "PopularAuthors fetch failed:",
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
        console.error("PopularAuthors: failed to parse JSON body:", txt);
        setError("Invalid JSON from server");
        return;
      }

      console.debug("DEBUG: PopularAuthors parsed ->", parsed);

      const found = tryToGetArrayFromParsed(parsed) ?? [];

      setAuthors(found);
      if (found.length === 0) {
        setError((prev) => prev ?? "No authors returned from API");
      } else {
        setError(null);
      }
    } catch (err) {
      console.error("PopularAuthors fetch error:", err);
      setError("Failed to load authors");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadAuthors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Layout values aligned to Figma ---
  const cardWidth = 285; // per Figma
  const cardHeight = 113; // per Figma (hug)
  const columns = 4; // 4 boxes
  const totalGridWidth = 1200; // total width per Figma
  const gap = 16; // gap between card boxes (per Figma ~16)
  const cardRadius = 12;
  const cardPadding = 16;
  const avatarSize = 56;

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: `repeat(${columns}, ${cardWidth}px)`,
    justifyContent: "center",
    gap,
    width: totalGridWidth,
    margin: "0 auto",
  };

  const cardInnerStyle: React.CSSProperties = {
    width: cardWidth,
    height: cardHeight,
    padding: cardPadding,
    borderRadius: cardRadius,
    display: "flex",
    alignItems: "center",
    gap: 12,
    background: "#ffffff",
    boxShadow: "0 2px 20px rgba(203, 202, 202, 0.25)", // #CBCACA 25% blur 20
    overflow: "hidden",
  };

  const authorCards =
    authors.length > 0
      ? authors.map((a) =>
          h(
            "div",
            { key: String((a as unknown as Record<string, unknown>).id) },
            h(
              Card as unknown as React.ElementType,
              { as: "div", className: "rounded-md", style: cardInnerStyle },
              // avatar container
              h(
                "div",
                {
                  style: {
                    width: avatarSize,
                    height: avatarSize,
                    minWidth: avatarSize,
                    minHeight: avatarSize,
                    borderRadius: avatarSize,
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#f3f4f6",
                    flexShrink: 0,
                  },
                },
                h("img", {
                  src:
                    typeof a.photo === "string" && a.photo.length > 0
                      ? a.photo
                      : "/images/author-placeholder.png",
                  alt: safeString(a.name, "author"),
                  style: {
                    width: avatarSize,
                    height: avatarSize,
                    objectFit: "cover",
                    display: "block",
                  },
                })
              ),

              // name + books
              h(
                "div",
                {
                  style: {
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                  },
                },
                h(
                  "div",
                  {
                    style: {
                      fontSize: 14,
                      fontWeight: 700,
                      color: "var(--neutral-900,#0f172a)",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    },
                  },
                  safeString(a.name, "Author name")
                ),
                h(
                  "div",
                  {
                    style: {
                      marginTop: 8,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "var(--neutral-600,#6b7280)",
                      fontSize: 13,
                    },
                  },
                  h(
                    "div",
                    {
                      style: {
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      },
                    },
                    h(
                      "span",
                      {
                        style: {
                          display: "inline-block",
                          width: 18,
                          height: 18,
                          borderRadius: 4,
                          background: "#eef6ff",
                          color: "#0369a1",
                          textAlign: "center",
                          fontSize: 12,
                          lineHeight: "18px",
                        },
                      },
                      "📚"
                    ),
                    h("span", null, `${readBookCount(a) ?? "—"} books`)
                  )
                )
              )
            )
          )
        )
      : [];

  const loadingSkeletons = new Array(columns).fill(null).map((_, i) =>
    h(
      "div",
      { key: i },
      h(Card as unknown as React.ElementType, {
        as: "div",
        style: {
          width: cardWidth,
          height: cardHeight,
          borderRadius: cardRadius,
          padding: cardPadding,
        },
      })
    )
  );

  const gridContent = loading ? loadingSkeletons : authorCards;

  const heading = h(
    "h3",
    { style: { fontSize: 18, fontWeight: 700, marginBottom: 16 } },
    "Popular Authors"
  );

  const errorBanner = error
    ? h(
        "div",
        { style: { color: "red", textAlign: "center", marginTop: 8 } },
        error
      )
    : null;

  return h(
    "section",
    { style: { paddingTop: 8, paddingBottom: 32 } },
    h(
      "div",
      {
        className: "site-container",
        style: {
          maxWidth: totalGridWidth,
          margin: "0 auto",
          padding: "0 16px",
        },
      },
      heading
    ),
    errorBanner,
    h(
      "div",
      { style: { display: "flex", justifyContent: "center", marginTop: 8 } },
      h("div", { style: gridStyle }, ...gridContent)
    )
  );
}
