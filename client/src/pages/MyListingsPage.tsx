import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ListingImage } from '../components/ListingImage';
import { useAuth } from '../hooks/useAuth';
import {
  deleteListingApi,
  getMyListingsApi,
  updateListingStatusApi,
} from '../services/listing.service';
import type { Listing } from '../types';
import {
  formatDate,
  formatPrice,
  getCategoryLabel,
  getConditionLabel,
  getErrorMessage,
} from '../utils/format';

type FilterTab = 'ALL' | 'AVAILABLE' | 'SOLD';

export function MyListingsPage() {
  const { refreshUser } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [tab, setTab] = useState<FilterTab>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Listing | null>(null);

  const loadMyListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyListingsApi(tab);
      setListings(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load your listings.'));
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    loadMyListings();
  }, [loadMyListings]);

  const handleToggleStatus = async (item: Listing) => {
    const nextStatus = item.status === 'AVAILABLE' ? 'SOLD' : 'AVAILABLE';
    setBusyId(item.id);
    setError(null);
    setNotice(null);
    try {
      const updated = await updateListingStatusApi(item.id, nextStatus);
      setListings((prev) =>
        prev
          .map((entry) => (entry.id === item.id ? updated : entry))
          .filter((entry) => tab === 'ALL' || entry.status === tab)
      );
      setNotice(
        nextStatus === 'SOLD'
          ? `"${item.title}" marked as Sold.`
          : `"${item.title}" marked as Available.`
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update listing status.'));
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setError(null);
    setNotice(null);
    try {
      await deleteListingApi(deleteTarget.id);
      setListings((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      await refreshUser();
      setNotice('Listing deleted successfully.');
      setDeleteTarget(null);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete listing.'));
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            My Listings
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Manage items you have listed on CampusMarket.
          </p>
        </div>

        <Link
          to="/sell"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          Sell Item
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800">
        {(['ALL', 'AVAILABLE', 'SOLD'] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setTab(option)}
            className={`rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              tab === option
                ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {option === 'ALL' ? 'All' : option === 'AVAILABLE' ? 'Available' : 'Sold'}
          </button>
        ))}
      </div>

      {notice && <AlertBanner variant="success" message={notice} />}
      {error && <AlertBanner variant="error" message={error} />}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
            />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <p className="text-base font-medium text-slate-900 dark:text-white">
            {tab === 'ALL'
              ? "You haven't listed anything yet."
              : `No ${tab.toLowerCase()} listings found.`}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Post a textbook, calculator, or lab kit to reach students on campus.
          </p>
          <Link
            to="/sell"
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            <Plus className="h-4 w-4" />
            Create Your First Listing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {listings.map((item) => {
            const isSold = item.status === 'SOLD';
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-start gap-4">
                  <Link
                    to={`/listings/${item.id}`}
                    className="h-24 w-28 shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800"
                  >
                    <ListingImage
                      imageUrl={item.imageUrl}
                      title={item.title}
                      category={item.category}
                    />
                  </Link>

                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>{getCategoryLabel(item.category)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{getConditionLabel(item.condition)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          isSold
                            ? 'font-semibold text-slate-600 dark:text-slate-300'
                            : 'font-semibold text-emerald-700 dark:text-emerald-400'
                        }
                      >
                        {isSold ? 'SOLD' : 'Available'}
                      </span>
                      {item.isUrgent && !isSold && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-amber-700 dark:text-amber-400">
                            ⚡ Urgent
                          </span>
                        </>
                      )}
                    </div>

                    <Link
                      to={`/listings/${item.id}`}
                      className="block truncate text-base font-semibold text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
                    >
                      {item.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-3 text-sm">
                      <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
                        {formatPrice(item.price)}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Listed {formatDate(item.createdAt)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <Link
                    to={`/listings/${item.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    Edit
                  </Link>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleStatus(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {isSold ? 'Mark Available' : 'Mark as Sold'}
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => setDeleteTarget(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Listing"
        message="Are you sure you want to delete this listing?"
        loading={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
