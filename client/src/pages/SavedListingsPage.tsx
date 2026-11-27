import { useCallback, useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ListingCard } from '../components/ListingCard';
import { useWishlist } from '../hooks/useWishlist';
import { getWishlistApi } from '../services/wishlist.service';
import type { WishlistItem } from '../types';
import { getErrorMessage } from '../utils/format';

export function SavedListingsPage() {
  const { savedIds } = useWishlist();
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getWishlistApi();
      setItems(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load saved listings.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  const visibleItems = items.filter((entry) => savedIds.has(entry.listing.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Saved Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Keep track of items you are interested in before contacting sellers.
          </p>
        </div>

        <span className="font-mono-num text-xs font-medium text-slate-500 dark:text-slate-400">
          {visibleItems.length} {visibleItems.length === 1 ? 'saved item' : 'saved items'}
        </span>
      </div>

      {error && <AlertBanner variant="error" message={error} />}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="aspect-[4/3] animate-pulse bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 w-1/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
          ))}
        </div>
      ) : visibleItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-14 text-center dark:border-slate-800 dark:bg-slate-900">
          <Heart className="mx-auto h-8 w-8 text-slate-400 dark:text-slate-500" />
          <p className="mt-3 text-base font-medium text-slate-900 dark:text-white">
            You haven&apos;t saved any listings yet.
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Click the heart icon on any item to save it here for quick access later.
          </p>
          <Link
            to="/"
            className="mt-5 inline-block rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            Browse Marketplace
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((entry) => (
            <ListingCard key={entry.savedId} listing={entry.listing} />
          ))}
        </div>
      )}
    </div>
  );
}
