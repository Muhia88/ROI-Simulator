export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 bg-[#060913] print:hidden">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-slate-100">Infinira</p>
          <p className="text-xs text-slate-400">
            The Infinite Era — Digitalizing Systems. Innervating Worlds.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
          <a
            href="https://infinira.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-cyan-400 transition-colors whitespace-nowrap"
          >
            infinira.org
          </a>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <a
            href="mailto:hello@infinira.org"
            className="hover:text-cyan-400 transition-colors whitespace-nowrap"
          >
            hello@infinira.org
          </a>
          <span aria-hidden="true" className="text-slate-700">
            ·
          </span>
          <span className="text-slate-500 whitespace-nowrap">© 2026 Infinira</span>
        </div>
      </div>
    </footer>
  );
}
