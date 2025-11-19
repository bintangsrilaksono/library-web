// src/pages/Cart.tsx
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import type { BookItem } from "../types/api";

/* ---------- Helpers / Type guards ---------- */
function joinUrl(path: string): string {
  const BASE =
    (import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    (import.meta.env.VITE_API_BASE as string | undefined) ??
    "";
  if (!BASE) return path.startsWith("/") ? path : `/${path}`;
  return `${BASE.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

function getAuthHeader(): Record<string, string> {
  try {
    const token =
      (typeof window !== "undefined" &&
        (localStorage.getItem("token") ??
          localStorage.getItem("accessToken"))) ||
      null;
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch {
    return {};
  }
}

function isPlainObject(x: unknown): x is Record<string, unknown> {
  return typeof x === "object" && x !== null && !Array.isArray(x);
}

function looksLikeBookItem(x: unknown): x is BookItem {
  if (!isPlainObject(x)) return false;
  const r = x as Record<string, unknown>;
  if (!("id" in r)) return false;
  const idOk = typeof r.id === "string" || typeof r.id === "number";
  const titleOk = r.title === undefined || typeof r.title === "string";
  return Boolean(idOk && titleOk);
}

/* ---------- Types ---------- */
type CartRow = {
  id: number | string;
  qty: number;
  productId?: number | string;
  book?: BookItem | null;
  title?: string;
  authorName?: string;
  coverUrl?: string | null;
  categoryName?: string;
};

/* ---------- Component (no JSX) ---------- */
export default function Cart(): React.ReactElement {
  const h = React.createElement;
  const navigate = useNavigate();

  const [items, setItems] = useState<CartRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const isLoggedIn =
    typeof window !== "undefined" &&
    Boolean(
      localStorage.getItem("token") ?? localStorage.getItem("accessToken")
    );

  const safeString = (v: unknown, fallback = ""): string =>
    typeof v === "string" ? v : v == null ? fallback : String(v);

  const safeNumber = (v: unknown, fallback = 0): number =>
    typeof v === "number" && Number.isFinite(v)
      ? v
      : Number.isFinite(Number(v))
        ? Number(v)
        : fallback;

  // parse a single entry object (unknown) into CartRow safely
  function parseItemObj(obj: Record<string, unknown>): CartRow {
    // id candidates
    const idCandidate =
      obj.id ??
      obj.itemId ??
      obj.cartItemId ??
      obj.productId ??
      obj.product_id ??
      Math.random();
    const id =
      typeof idCandidate === "string" || typeof idCandidate === "number"
        ? idCandidate
        : String(idCandidate);

    // qty
    const qtyCandidate = obj.qty ?? obj.quantity ?? obj.amount ?? 1;
    const qty = safeNumber(qtyCandidate, 1);

    // product/book ids
    const productId = (obj.productId ??
      obj.product_id ??
      obj.bookId ??
      obj.book_id) as number | string | undefined;

    // try embedded book
    const bookCandidate =
      obj.book && looksLikeBookItem(obj.book)
        ? (obj.book as BookItem)
        : looksLikeBookItem(obj)
          ? (obj as unknown as BookItem)
          : null;

    // title
    const title =
      (typeof obj.title === "string" ? obj.title : undefined) ??
      (typeof obj.name === "string" ? obj.name : undefined) ??
      (bookCandidate && typeof bookCandidate.title === "string"
        ? bookCandidate.title
        : undefined);

    // authorName - prefer top-level fields, else look into bookCandidate.author safely
    let authorName: string | undefined;
    if (typeof obj.authorName === "string") authorName = obj.authorName;
    else if (typeof obj.author_name === "string") authorName = obj.author_name;
    else if (
      bookCandidate &&
      isPlainObject(bookCandidate.author) &&
      typeof (bookCandidate.author as Record<string, unknown>).name === "string"
    ) {
      authorName = (bookCandidate.author as Record<string, unknown>)
        .name as string;
    } else if (bookCandidate && typeof bookCandidate.author === "string") {
      authorName = bookCandidate.author as unknown as string; // defensive; rarely used
    } else {
      authorName = undefined;
    }

    // cover url
    const coverUrlCandidate =
      (typeof obj.coverUrl === "string" ? obj.coverUrl : undefined) ??
      (typeof obj.cover_image === "string" ? obj.cover_image : undefined) ??
      (typeof obj.coverImage === "string" ? obj.coverImage : undefined) ??
      (bookCandidate && typeof bookCandidate.coverUrl === "string"
        ? bookCandidate.coverUrl
        : undefined) ??
      (bookCandidate && typeof bookCandidate.coverImage === "string"
        ? bookCandidate.coverImage
        : undefined) ??
      null;

    // categoryName - try various shapes: obj.categoryName, obj.category, bookCandidate.category (safely)
    let categoryName: string | undefined;
    if (typeof obj.categoryName === "string") categoryName = obj.categoryName;
    else if (typeof obj.category === "string") categoryName = obj.category;
    else if (
      bookCandidate &&
      isPlainObject(
        (bookCandidate as unknown as Record<string, unknown>)["category"]
      )
    ) {
      const cat = (bookCandidate as unknown as Record<string, unknown>)[
        "category"
      ] as Record<string, unknown>;
      if (typeof cat["name"] === "string") categoryName = cat["name"] as string;
    } else {
      categoryName = undefined;
    }

    return {
      id,
      qty,
      productId,
      book: bookCandidate,
      title: safeString(title, ""),
      authorName: safeString(authorName, ""),
      coverUrl: coverUrlCandidate ?? null,
      categoryName: categoryName ?? "",
    };
  }

  // parse various API shapes into CartRow[]
  function parseCartArray(raw: unknown): CartRow[] {
    const out: CartRow[] = [];
    if (!raw) return out;
    if (Array.isArray(raw)) {
      raw.forEach((it) => {
        if (isPlainObject(it)) out.push(parseItemObj(it));
      });
      return out;
    }
    if (isPlainObject(raw)) {
      const obj = raw as Record<string, unknown>;
      // common places
      if (Array.isArray(obj.items)) return parseCartArray(obj.items);
      if (Array.isArray(obj.data)) return parseCartArray(obj.data);
      if (Array.isArray(obj.cart)) return parseCartArray(obj.cart);
      if (obj.data && isPlainObject(obj.data)) {
        const inner = obj.data as Record<string, unknown>;
        if (Array.isArray(inner.items)) return parseCartArray(inner.items);
        if (Array.isArray(inner.cart)) return parseCartArray(inner.cart);
      }
    }
    return out;
  }

  const fetchCart = useCallback(async (): Promise<void> => {
    setLoading(true);
    setError(null);
    try {
      const url = joinUrl("/cart");
      const headers = {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      } as HeadersInit;
      const res = await fetch(url, { headers });

      if (res.status === 401) {
        setError("Silakan login untuk melihat keranjang.");
        setItems([]);
        return;
      }

      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Cart fetch failed: ${res.status} ${txt}`);
      }

      const json = await res.json().catch(async () => {
        const txt = await res.text().catch(() => "");
        throw new Error("Invalid JSON cart: " + txt);
      });

      let arr: unknown[] = [];
      if (Array.isArray(json)) arr = json;
      else if (isPlainObject(json)) {
        const obj = json as Record<string, unknown>;
        if (Array.isArray(obj.items)) arr = obj.items as unknown[];
        else if (Array.isArray(obj.data)) arr = obj.data as unknown[];
        else if (Array.isArray(obj.cart)) arr = obj.cart as unknown[];
        else if (obj.data && isPlainObject(obj.data)) {
          const inner = obj.data as Record<string, unknown>;
          if (Array.isArray(inner.items)) arr = inner.items as unknown[];
          else if (Array.isArray(inner.cart)) arr = inner.cart as unknown[];
        }
      }

      const normalized = parseCartArray(arr);
      setItems(normalized);

      // reset selected map
      const sel: Record<string, boolean> = {};
      normalized.forEach((r) => (sel[String(r.id)] = false));
      setSelected(sel);
    } catch (err) {
      console.error("fetchCart error", err);
      setError(String((err as Error).message || err));
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCart();
  }, [fetchCart]);

  // selection helpers
  function toggleSelect(id: string | number): void {
    setSelected((prev) => ({ ...prev, [String(id)]: !prev[String(id)] }));
  }
  function selectAll(flag: boolean): void {
    const s: Record<string, boolean> = {};
    items.forEach((it) => (s[String(it.id)] = flag));
    setSelected(s);
  }
  function getSelectedItems(): CartRow[] {
    return items.filter((it) => selected[String(it.id)]);
  }

  // remove
  async function removeItem(itemId: string | number): Promise<void> {
    setActionLoading(true);
    setError(null);
    try {
      const url = joinUrl(`/cart/items/${encodeURIComponent(String(itemId))}`);
      const headers = {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      } as HeadersInit;
      const res = await fetch(url, { method: "DELETE", headers });
      if (res.status === 401) {
        setError("Silakan login.");
        navigate("/login");
        return;
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Remove failed: ${res.status} ${txt}`);
      }
      await fetchCart();
    } catch (err) {
      console.error("removeItem error", err);
      setError(String((err as Error).message || err));
    } finally {
      setActionLoading(false);
    }
  }

  // update qty
  async function updateQty(
    itemId: string | number,
    qty: number
  ): Promise<void> {
    setActionLoading(true);
    setError(null);
    try {
      const url = joinUrl(`/cart/items/${encodeURIComponent(String(itemId))}`);
      const headers = {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      } as HeadersInit;
      const res = await fetch(url, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ qty }),
      });
      if (res.status === 401) {
        setError("Silakan login.");
        navigate("/login");
        return;
      }
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Update qty failed: ${res.status} ${txt}`);
      }
      await fetchCart();
    } catch (err) {
      console.error("updateQty error", err);
      setError(String((err as Error).message || err));
    } finally {
      setActionLoading(false);
    }
  }

  // borrow selected
  async function borrowSelected(): Promise<void> {
    const sel = getSelectedItems();
    if (sel.length === 0) {
      setError("Pilih minimal satu buku untuk dipinjam.");
      return;
    }
    if (!isLoggedIn) {
      setError("Silakan login untuk meminjam buku.");
      navigate("/login");
      return;
    }

    setActionLoading(true);
    setError(null);

    try {
      const headersBase = {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      } as HeadersInit;

      for (const it of sel) {
        const bookId = it.book?.id ?? it.productId ?? it.id;
        const url = joinUrl("/loans");
        const payload = { bookId, days: 7 };
        const res = await fetch(url, {
          method: "POST",
          headers: headersBase,
          body: JSON.stringify(payload),
        });

        if (res.status === 401) {
          setError("Sesi kadaluwarsa. Silakan login ulang.");
          navigate("/login");
          return;
        }

        if (!res.ok) {
          const txt = await res.text().catch(() => "");
          console.error("borrow item failed", bookId, res.status, txt);
          setError(
            `Borrow failed for book ${String(bookId)}: ${res.status} ${txt}`
          );
          // continue to next
        }
      }

      await fetchCart();
    } catch (err) {
      console.error("borrowSelected error", err);
      setError(String((err as Error).message || err));
    } finally {
      setActionLoading(false);
    }
  }

  /* ---------- UI (React.createElement only) ---------- */
  const containerStyle: React.CSSProperties = {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "32px 16px",
    fontFamily: "Quicksand, Inter, ui-sans-serif, system-ui",
    color: "#0f172a",
  };

  const gridStyle: React.CSSProperties = {
    display: "grid",
    gridTemplateColumns: "1fr 320px",
    gap: 24,
    alignItems: "start",
  };
  const leftCardStyle: React.CSSProperties = {
    background: "#fff",
    borderRadius: 12,
    padding: 20,
    boxShadow: "0 8px 30px rgba(16,24,40,0.04)",
  };
  const headerStyle: React.CSSProperties = {
    fontSize: 28,
    fontWeight: 700,
    marginBottom: 12,
  };
  const rowStyle: React.CSSProperties = {
    display: "flex",
    gap: 16,
    alignItems: "center",
    padding: "12px 0",
    borderBottom: "1px solid #f3f4f6",
  };
  const coverStyle: React.CSSProperties = {
    width: 72,
    height: 100,
    borderRadius: 8,
    objectFit: "cover",
    background: "#f3f4f6",
  };
  const titleStyle: React.CSSProperties = { fontWeight: 700, fontSize: 16 };
  const authorStyle: React.CSSProperties = {
    color: "#6b7280",
    fontSize: 13,
    marginTop: 6,
  };
  const qtyStyle: React.CSSProperties = {
    width: 64,
    padding: "6px 8px",
    borderRadius: 8,
    border: "1px solid #e5e7eb",
  };
  const summaryStyle: React.CSSProperties = {
    position: "sticky",
    top: 96,
    background: "#fff",
    padding: 20,
    borderRadius: 12,
    boxShadow: "0 8px 30px rgba(16,24,40,0.06)",
    height: "fit-content",
  };
  const borrowBtnStyle: React.CSSProperties = {
    background: "#0b74e4",
    color: "#fff",
    border: "none",
    padding: "10px 18px",
    borderRadius: 12,
    cursor: "pointer",
    width: "100%",
  };

  const selectAllChecked =
    items.length > 0 && items.every((it) => selected[String(it.id)]);
  const selectedCount = getSelectedItems().length;

  const headerEl = h("h1", { style: headerStyle }, "My Cart");

  const controlRow = h(
    "div",
    {
      style: {
        display: "flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 8,
      },
    },
    h("input", {
      type: "checkbox",
      checked: selectAllChecked,
      onChange: (e: Event) => selectAll((e.target as HTMLInputElement).checked),
    }),
    h("div", { style: { fontWeight: 700 } }, "Select All")
  );

  const leftContent =
    items.length === 0
      ? h(
          "div",
          { style: { padding: 32, color: "#6b7280" } },
          loading ? "Loading..." : "Your cart is empty"
        )
      : h(
          "div",
          { style: leftCardStyle },
          controlRow,
          ...items.map((it) =>
            h(
              "div",
              { key: String(it.id), style: rowStyle },
              h(
                "div",
                null,
                h("input", {
                  type: "checkbox",
                  checked: Boolean(selected[String(it.id)]),
                  onChange: () => toggleSelect(it.id),
                })
              ),
              h(
                "div",
                null,
                h("img", {
                  src: it.coverUrl ?? "/images/book-placeholder.png",
                  alt: safeString(it.title, "cover"),
                  style: coverStyle,
                })
              ),
              h(
                "div",
                { style: { flex: 1, minWidth: 0 } },
                h(
                  "div",
                  { style: titleStyle },
                  safeString(it.title, "Book Name")
                ),
                h(
                  "div",
                  { style: authorStyle },
                  safeString(it.authorName, "Author name")
                ),
                it.categoryName
                  ? h(
                      "div",
                      { style: { marginTop: 10 } },
                      h(
                        "span",
                        {
                          style: {
                            display: "inline-block",
                            padding: "4px 8px",
                            borderRadius: 8,
                            background: "#f3f4f6",
                            fontSize: 12,
                          },
                        },
                        safeString(it.categoryName, "Category")
                      )
                    )
                  : null
              ),
              h(
                "div",
                {
                  style: {
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                    alignItems: "flex-end",
                  },
                },
                h(
                  "div",
                  { style: { display: "flex", alignItems: "center", gap: 8 } },
                  h("div", null, "Qty:"),
                  h("input", {
                    type: "number",
                    min: 1,
                    value: String(it.qty),
                    onChange: (e: Event) => {
                      const v = Number(
                        (e.target as HTMLInputElement).value || 1
                      );
                      void updateQty(it.id, v);
                    },
                    style: qtyStyle,
                  })
                ),
                h(
                  "div",
                  null,
                  h(
                    "button",
                    {
                      onClick: () => void removeItem(it.id),
                      disabled: actionLoading,
                      style: {
                        background: "#fff",
                        border: "1px solid #eee",
                        padding: "6px 10px",
                        borderRadius: 8,
                        color: "#ef4444",
                        cursor: "pointer",
                      },
                    },
                    "Remove"
                  )
                )
              )
            )
          )
        );

  const summaryEl = h(
    "div",
    { style: summaryStyle },
    h(
      "div",
      { style: { fontSize: 14, fontWeight: 700, marginBottom: 6 } },
      "Loan Summary"
    ),
    h("div", { style: { color: "#6b7280", marginBottom: 12 } }, `Total Book`),
    h(
      "div",
      { style: { fontSize: 20, fontWeight: 700, marginBottom: 14 } },
      `${items.length} Items`
    ),
    h(
      "div",
      null,
      h(
        "button",
        {
          onClick: borrowSelected,
          disabled: actionLoading || selectedCount === 0,
          style: {
            ...borrowBtnStyle,
            opacity: actionLoading || selectedCount === 0 ? 0.6 : 1,
          },
        },
        "Borrow Book"
      )
    )
  );

  const errorEl = error
    ? h("div", { style: { color: "red", marginTop: 12 } }, error)
    : null;

  const isNarrow =
    typeof window !== "undefined" ? window.innerWidth < 980 : false;
  const finalLayout = isNarrow
    ? h(
        "div",
        { style: { display: "flex", flexDirection: "column", gap: 20 } },
        leftContent,
        summaryEl
      )
    : h("div", { style: gridStyle }, leftContent, summaryEl);

  return h("div", { style: containerStyle }, headerEl, finalLayout, errorEl);
}
