import React from "react";
import { Routes, Route, Link } from "react-router-dom";

function BooksPage(){
  return (
    <div className="p-6">
      <div className="max-w-4xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h2 className="text-display-sm font-semibold">Books</h2>
          <Link to="/login" className="text-sm text-primary-500">Logout</Link>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">Book card placeholder</div>
          <div className="card">Book card placeholder</div>
          <div className="card">Book card placeholder</div>
        </div>
      </div>
    </div>
  );
}

export default function App(){
  return (
    <Routes>
      <Route path="/books" element={<BooksPage />} />
    </Routes>
  );
}
