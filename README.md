Booky — Digital Library Platform

A modern digital library web application built using React + TypeScript + Vite, following the full UI specification from Figma, and consuming the backend API provided by the BE-Library service.

🚀 Tech Stack

Frontend: React, TypeScript, Vite

Styling: CSS Modules + Figma-consistent styles

Routing: React Router v6

State: React Hooks

API Client: Axios

Authentication: Token-based (Bearer Token)

Deployment: Vercel

🔑 Main Features Implemented
✔ Authentication

Login

Register

Save token & user to localStorage

Auto-attach token to all API requests

✔ Books

List all books

View book detail

Category filter

Search books

Responsive layout

UI 100% matched with Figma

✔ Borrow Book

Borrow a book via endpoint:

POST /api/loans

Validation: must be logged in

Error handling based on server rules

Loading state & button state integrated

✔ Protected Routes

Routes accessible only when token exists

Auto redirect to login when unauthorized

⚠ Limitations (Due to Backend API)
❌ “Add to Cart” feature cannot be implemented

The backend API does not provide any endpoint for cart functionality.
The expected endpoint:

POST /api/cart/items
Project Structure
src/
├── components/
├── pages/
├── routes/
├── services/api.ts
├── utils/auth.ts
├── types/api.ts
└── main.tsx
