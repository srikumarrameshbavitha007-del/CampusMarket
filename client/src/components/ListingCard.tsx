import { useState, type MouseEvent } from 'react';
import { ArrowUpRight, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import type { Listing } from '../types';
import {
  formatPrice,
  getCategoryLabel,
  getConditionLabel,
} from '../utils/format';
import { ListingImage } from './ListingImage';

interface ListingCardProps {
  listing: Listing;
}

function getHighlightBadges(listing: Listing): Array<{
  label: string;
  tone: string;
}> {
  if (listing.status === 'SOLD') return [];
  const badges: Array<{ label: string; tone: string }> = [];

  if (listing.isUrgent) {
    badges.push({
      label: '⚡ Urgent',
      tone: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/70',
    });
  }
  if (listing.isGoodDeal) {
    badges.push({
      label: '💰 Good Deal',
      tone: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/70',
    });
  }
  if (badges.length < 2 && listing.isPopular) {
    badges.push({
      label: '🔥 Popular',
      tone: 'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800/70',
    });
  }
  if (badges.length < 1 && listing.isNew) {
    badges.push({
      label: '🆕 New',
      tone: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800/70',
    });
  }

  return badges.slice(0, 2);
}

export function ListingCard({ listing }: ListingCardProps) {
  const { user } = useAuth();
  const { isSaved, toggleSave } = useWishlist();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);

  const isSold = listing.status === 'SOLD';
  const saved = isSaved(listing.id);
  const badges = getHighlightBadges(listing);

  const handleToggleWishlist = async (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      navigate('/login');
      return;
    }
    if (saving) return;
    setSaving(true);
    try {
      await toggleSave(listing.id);
    } finally {
      setSaving(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <Link to={`/listings/${listing.id}`} className="block h-full w-full">
          <ListingImage
            imageUrl={listing.imageUrl}
            title={listing.title}
            category={listing.category}
            className="transition-transform duration-200 group-hover:scale-[1.02]"
          />
          {isSold && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
              <span className="rounded bg-slate-900/90 px-3 py-1 text-xs font-semibold tracking-wider text-white">
                SOLD
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={saving}
          aria-label={saved ? 'Remove from saved listings' : 'Save listing to wishlist'}
          title={saved ? 'Saved' : 'Save listing'}
          className={`absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-xs transition-colors ${
            saved
              ? 'border-red-200 bg-white/95 text-red-600 dark:border-red-800 dark:bg-slate-900/95 dark:text-red-400'
              : 'border-slate-200/80 bg-white/90 text-slate-600 hover:text-red-600 dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300 dark:hover:text-red-400'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span>{getCategoryLabel(listing.category)}</span>
          <span aria-hidden="true">·</span>
          <span>{getConditionLabel(listing.condition)}</span>
          <span aria-hidden="true">·</span>
          <span
            className={
              isSold
                ? 'font-medium text-slate-500 dark:text-slate-400'
                : 'font-medium text-emerald-700 dark:text-emerald-400'
            }
          >
            {isSold ? 'Sold' : 'Available'}
          </span>
        </div>

        <Link
          to={`/listings/${listing.id}`}
          className="mt-2 line-clamp-2 text-base font-semibold leading-snug text-slate-900 transition-colors group-hover:text-blue-700 dark:text-slate-100 dark:group-hover:text-blue-400"
        >
          {listing.title}
        </Link>

        {badges.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            {badges.map((badge) => (
              <span
                key={badge.label}
                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${badge.tone}`}
              >
                {badge.label}
              </span>
            ))}
          </div>
        )}

        <div className="mb-4 mt-3 font-mono-num text-lg font-semibold text-slate-900 dark:text-slate-100">
          {formatPrice(listing.price)}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <span className="truncate text-slate-500 dark:text-slate-400">
            Seller:{' '}
            <span className="font-medium text-slate-700 dark:text-slate-200">
              {listing.seller.name}
            </span>
          </span>
          <Link
            to={`/listings/${listing.id}`}
            className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0 dark:text-blue-400 dark:hover:text-blue-300"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
