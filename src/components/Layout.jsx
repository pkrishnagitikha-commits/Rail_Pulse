import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import ToastContainer from './ToastContainer';

export default function Layout({ children }) {
  const { pathname } = useLocation();
  const isAssistantPage = pathname === '/assistant';

  return (
    <div className="min-h-screen flex flex-col relative">
      <Navbar />
      <main className="flex-1 relative z-10">{children}</main>
      <Footer />

      {/* Floating AI Copilot launcher on non-assistant pages */}
      {!isAssistantPage && (
        <Link
          to="/assistant"
          className="fixed bottom-5 left-5 z-40 group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-electric-600 to-blue-700 hover:from-electric-500 hover:to-electric-400 text-white px-4 py-3 shadow-glow hover:shadow-glow-strong transition-all duration-300 border border-electric-300/40 no-print"
          aria-label="Open AI Railway Assistant"
        >
          <Sparkles className="h-4 w-4 animate-pulse" />
          <span className="text-xs font-semibold hidden sm:inline">Ask AI Copilot</span>
        </Link>
      )}

      <ToastContainer />
    </div>
  );
}
