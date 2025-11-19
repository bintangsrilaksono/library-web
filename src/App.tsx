// src/App.tsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import Layout from "./components/AppLayout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./routes/ProtectedRoute";
import Books from "./pages/Books";
import AuthLayout from "./components/AuthLayout";
import BookDetail from "./pages/BookDetail";
import Cart from "./pages/Cart";

export default function App(): React.ReactElement {
  const h = React.createElement;

  return h(
    Routes,
    null,
    // Routes yang menggunakan AuthLayout (TANPA Header)
    h(
      Route,
      {
        element: h(AuthLayout, null),
      },
      // children routes for auth layout
      h(Route, { path: "login", element: h(Login, null) }),
      h(Route, { path: "register", element: h(Register, null) })
    ),

    // Semua route lain yang pakai Layout utama (Header, Hero, Footer)
    h(
      Route,
      {
        element: h(Layout, null),
      },
      // index -> Home
      h(Route, { index: true, element: h(Home, null) }),

      h(Route, { path: "books/:id", element: h(BookDetail, null) }),

      // user-protected routes (dibungkus ProtectedRoute)
      h(
        Route,
        {
          element: h(ProtectedRoute, null),
        },
        h(Route, { path: "books", element: h(Books, null) }),
        h(Route, { path: "profile", element: h("div", null, "Profile page") })
      ),

      h(Route, { path: "cart", element: h(Cart, null) }),

      h(
        Route,
        {
          element: h(ProtectedRoute, { requireRole: "ADMIN" }),
        },
        h(Route, {
          path: "admin/users",
          element: h("div", null, "Admin Users"),
        })
      )
    )
  );
}
