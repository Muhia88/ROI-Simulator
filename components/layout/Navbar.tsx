'use client';

import Link from 'next/link';

interface NavbarProps {
  onBookDemo: () => void;
}

export default function Navbar({ onBookDemo }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060913]/90 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          href="/roi-simulator"
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-sm"
        >
          INFINIRA
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-400"
        >
          <a
            href="https://infinira.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            Home
          </a>
          <a
            href="https://infinira.org/#services"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            Services
          </a>
          <Link
            href="/roi-simulator"
            className="text-slate-50 border-b-2 border-cyan-400 py-1 whitespace-nowrap shrink-0"
          >
            ROI Simulator
          </Link>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onBookDemo}
            className="inline-flex items-center justify-center rounded-lg bg-cyan-500 px-4 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            Book Demo
          </button>
        </div>
      </div>
    </header>
  );
}
