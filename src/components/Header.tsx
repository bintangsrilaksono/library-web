// src/components/Header.tsx
import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getToken, clearAuth, getUserRole } from "../utils/auth";
import Button from "./ui/Button";

type StoredUser = {
  name?: string;
  fullName?: string;
  avatarUrl?: string | null;
  avatar?: string | null;
  photoUrl?: string | null;
};

function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return null;
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

function tokenIsPresent(token: string | null | boolean): boolean {
  if (typeof token === "string") {
    return token.trim().length > 0;
  }
  return Boolean(token);
}

export default function Header(): React.ReactElement {
  const h = React.createElement;
  const navigate = useNavigate();

  const rawToken = (getToken() as string | null) ?? null;
  const tokenPresent = tokenIsPresent(rawToken);
  const role = (getUserRole() as string | null) ?? null;

  const storedUser = getStoredUser();
  const userName =
    (storedUser && (storedUser.name || storedUser.fullName)) || role || "User";

  // Normalize avatarUrl: may be undefined/null/empty string
  const rawAvatar =
    (storedUser &&
      (storedUser.avatarUrl || storedUser.avatar || storedUser.photoUrl)) ??
    null;
  const hasAvatar =
    typeof rawAvatar === "string" && rawAvatar.trim().length > 0;
  const avatarUrl = hasAvatar ? rawAvatar!.trim() : null;

  // dropdown state + ref (we won't pass ref in render)
  const [open, setOpen] = useState<boolean>(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // resolve menu element by id when open changes
  useEffect(() => {
    if (open) {
      const el = document.getElementById("profile-menu");
      if (el instanceof HTMLDivElement) {
        menuRef.current = el;
      } else {
        menuRef.current = null;
      }
    } else {
      menuRef.current = null;
    }
  }, [open]);

  // close dropdown clicking outside
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const el = menuRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  // icons
  const cartIcon = h(
    "svg",
    {
      width: 20,
      height: 20,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": true,
    },
    h("path", {
      d: "M6 6h15l-1.5 9h-12z",
      stroke: "#111827",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    })
  );

  const notifIcon = h(
    "svg",
    {
      width: 18,
      height: 18,
      viewBox: "0 0 24 24",
      fill: "none",
      "aria-hidden": true,
    },
    h("path", {
      d: "M12 2v2",
      stroke: "#6B7280",
      strokeWidth: 2,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    })
  );

  const caretIcon = h(
    "svg",
    {
      width: 12,
      height: 12,
      viewBox: "0 0 20 20",
      fill: "none",
      xmlns: "http://www.w3.org/2000/svg",
      "aria-hidden": true,
    },
    h("path", {
      d: "M6 8l4 4 4-4",
      stroke: "#111827",
      strokeWidth: 1.5,
      strokeLinecap: "round",
      strokeLinejoin: "round",
    })
  );

  // cart button
  const cartButton = h(
    "button",
    {
      "aria-label": "Cart",
      className: "relative p-2 rounded-md hover:bg-neutral-50",
      type: "button",
    },
    h(
      React.Fragment,
      null,
      cartIcon,
      h(
        "span",
        {
          className:
            "absolute -top-1 -right-1 inline-flex items-center justify-center text-xs font-bold leading-none text-white bg-red-600 rounded-full w-5 h-5",
        },
        "1"
      )
    )
  );

  // notif button
  const notifButton = h(
    "button",
    {
      "aria-label": "Notifications",
      className: "p-2 rounded-full hover:bg-neutral-50",
      type: "button",
    },
    notifIcon
  );

  const avatarContent = hasAvatar
    ? h(
        "div",
        { className: "flex items-center gap-3" },
        h("img", {
          src: avatarUrl as string,
          alt: `${userName} avatar`,
          className:
            "h-9 w-9 rounded-full object-cover border border-neutral-200",
        }),
        h(
          "div",
          { className: "hidden md:flex md:items-center md:gap-2" },
          h(
            "span",
            { className: "text-sm font-medium text-neutral-900 leading-tight" },
            userName
          ),
          h(
            "button",
            {
              type: "button",
              "aria-haspopup": "true",
              "aria-expanded": open ? "true" : "false",
              className: "p-1 rounded hover:bg-neutral-50",
              onClick: (e: React.MouseEvent) => {
                e.stopPropagation();
                setOpen((s) => !s);
              },
            },
            caretIcon
          )
        )
      )
    : // no avatar: show name + caret (caret still toggles menu)
      h(
        "div",
        { className: "flex items-center gap-2" },
        h(
          "span",
          { className: "text-sm font-medium text-neutral-900 leading-tight" },
          userName
        ),
        h(
          "button",
          {
            type: "button",
            "aria-haspopup": "true",
            "aria-expanded": open ? "true" : "false",
            className: "p-1 rounded hover:bg-neutral-50",
            onClick: (e: React.MouseEvent) => {
              e.stopPropagation();
              setOpen((s) => !s);
            },
          },
          caretIcon
        )
      );

  // dropdown menu (id used to resolve ref in effect)
  const dropdownMenu = open
    ? h(
        "div",
        {
          id: "profile-menu",
          className:
            "absolute right-0 mt-2 w-40 bg-white border border-neutral-200 shadow-lg rounded-md overflow-hidden z-50",
          role: "menu",
          "aria-label": "Profile menu",
        },
        h(
          "div",
          { className: "py-1" },
          h(
            Link,
            {
              to: "/profile",
              className:
                "block px-4 py-2 text-sm text-neutral-700 hover:bg-neutral-50",
              role: "menuitem",
            },
            "Profile"
          ),
          h("div", { className: "border-t border-neutral-100 my-1" }),
          h(
            "div",
            { className: "px-3 py-2" },
            h(
              Button,
              {
                variant: "outline",
                size: "sm",
                onClick: handleLogoutWrapper,
                className: "w-full text-left",
              },
              "Logout"
            )
          )
        )
      )
    : null;

  // wrapper to call handleLogout (keperluan scoping)
  function handleLogoutWrapper(): void {
    clearAuth();
    try {
      localStorage.removeItem("user");
    } catch {
      /* ignore */
    }
    setOpen(false);
    navigate("/");
  }

  const centerSearch = h(
    "div",
    { className: "flex-1 px-6 hidden md:flex justify-center" },
    h(
      "div",
      { className: "relative w-full max-w-lg" },
      h("input", {
        "aria-label": "Search book",
        placeholder: "Search book",
        className:
          "w-full rounded-full border border-neutral-200 h-10 px-4 pl-10 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500",
      }),
      h(
        "svg",
        {
          className:
            "absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
          width: 18,
          height: 18,
          viewBox: "0 0 24 24",
          fill: "none",
          xmlns: "http://www.w3.org/2000/svg",
          "aria-hidden": true,
        },
        h("path", {
          d: "M21 21l-4.35-4.35",
          stroke: "#6B7280",
          strokeWidth: 2,
          strokeLinecap: "round",
          strokeLinejoin: "round",
        }),
        h("circle", { cx: 11, cy: 11, r: 6, stroke: "#6B7280", strokeWidth: 2 })
      )
    )
  );

  const rightLoggedIn = h(
    "div",
    { className: "flex items-center gap-4 relative" },
    cartButton,
    notifButton,
    h("div", { className: "relative" }, avatarContent, dropdownMenu)
  );

  const rightLoggedOut = h(
    "div",
    { className: "flex items-center gap-4" },
    h(
      Link,
      { to: "/login", "aria-label": "Login" },
      h(
        Button,
        { variant: "outline", size: "md", className: "w-[163px]" },
        "Login"
      )
    ),
    h(
      Link,
      { to: "/register", "aria-label": "Register" },
      h(
        Button,
        { variant: "primary", size: "md", className: "w-[163px]" },
        "Register"
      )
    )
  );

  return h(
    "header",
    { className: "w-full header-soft-shadow bg-white" },
    h(
      "div",
      { className: "site-container flex items-center justify-between py-4" },
      // LEFT
      h(
        "div",
        { className: "flex items-center" },
        h(
          Link,
          {
            to: "/",
            className: "flex items-center gap-4",
            "aria-label": "Home",
          },
          h("img", {
            src: "/images/logo.svg",
            alt: "Booky logo",
            className: "h-8 w-auto flex-shrink-0",
            style: { zIndex: 20 },
          }),
          h(
            "span",
            {
              className: "inline-block whitespace-nowrap",
              style: {
                fontWeight: 700,
                fontSize: "1rem",
                zIndex: 20,
                marginLeft: 6,
              },
            },
            "Booky"
          )
        )
      ),

      // CENTER
      tokenPresent ? centerSearch : h("div", { className: "flex-1" }),

      // RIGHT
      tokenPresent ? rightLoggedIn : rightLoggedOut
    )
  );
}
