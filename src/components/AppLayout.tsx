// src/components/AppLayout.tsx
import React from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import TopNavCategories from "./TopCategories";
import Hero from "./Hero";
import Footer from "./Footer";

export default function AppLayout(): React.ReactElement {
  const h = React.createElement;
  const { pathname } = useLocation();
  const isRoot = pathname === "/";

  // spacer element (responsive spacing via Tailwind classes)
  const spacer = h("div", { className: "mt-20 md:mt-28" });

  return h(
    "div",
    {
      className: "min-h-screen flex flex-col",
      style: { fontFamily: "Quicksand, Inter, ui-sans-serif, system-ui" },
    },
    // Header
    h(Header, null),

    // spacer
    spacer,

    // Hero hanya di root
    isRoot ? h(Hero, null) : null,

    // TopNavCategories di dalam container
    h("div", { className: "site-container" }, h(TopNavCategories, null)),

    // Main content (Outlet)
    h(
      "main",
      { className: "flex-1 w-full" },
      h("div", { className: "site-container px-4 py-8" }, h(Outlet, null))
    ),

    // Footer
    h(Footer, null)
  );
}
