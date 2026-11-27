import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
        <div>
          <span className="font-display font-semibold text-slate-900 dark:text-slate-100">
            CampusMarket
          </span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Buy. Sell. Reuse. Save. — Affordable student essentials.</span>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <Link to="/" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Browse
          </Link>
          <Link to="/saved" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Saved
          </Link>
          <Link to="/sell" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Sell Item
          </Link>
          <Link to="/profile" className="transition-colors hover:text-slate-900 dark:hover:text-white">
            Account
          </Link>
        </div>
      </div>
    </footer>
  );
}
