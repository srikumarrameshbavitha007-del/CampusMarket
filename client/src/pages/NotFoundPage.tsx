import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <p className="font-mono-num text-sm font-semibold text-blue-700 dark:text-blue-400">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 dark:text-white">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        The page or listing you are looking for does not exist or may have been removed.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
      >
        Return to Marketplace
      </Link>
    </div>
  );
}
