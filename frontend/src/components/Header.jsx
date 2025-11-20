import React from "react";
import { Link } from "react-router-dom";

export default function Header(){
  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="text-xl font-semibold text-slate-800">TinyLink</Link>
        <nav className="text-slate-600 text-sm">
          <a href="/" className="mr-4">Dashboard</a>
        </nav>
      </div>
    </header>
  );
}
