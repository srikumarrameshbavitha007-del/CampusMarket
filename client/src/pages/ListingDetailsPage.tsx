import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Edit3,
  Eye,
  Flag,
  Heart,
  Mail,
  Phone,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ListingImage } from '../components/ListingImage';
import { ReportModal } from '../components/ReportModal';
import { useAuth } from '../hooks/useAuth';
import { useWishlist } from '../hooks/useWishlist';
import {
  deleteListingApi,
  getListingByIdApi,
  updateListingStatusApi,
} from '../services/listing.service';
import type { ListingDetails } from '../types';
import {
  formatDate,
  formatPrice,
  getCategoryLabel,
  getConditionLabel,
  getErrorMessage,
} from '../utils/format';

export function ListingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, refreshUser } = useAuth();
  const { isSaved, toggleSave } = useWishlist();

  const [listing, setListing] = useState<ListingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(
    (location.state as { notice?: string } | null)?.notice || null
  );

  const [showContact, setShowContact] = useState(false);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [savingWishlist, setSavingWishlist] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadListing = useCallback(async () => {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setError('Invalid listing ID.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getListingByIdApi(numericId);
      setListing(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load listing details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadListing();
  }, [loadListing]);

  const handleToggleWishlist = async () => {
    if (!listing) return;
    if (!user) {
      navigate('/login', { state: { from: `/listings/${listing.id}` } });
      return;
    }
    setSavingWishlist(true);
    setError(null);
    try {
      const nowSaved = await toggleSave(listing.id);
      setListing((prev) =>
        prev
          ? {
              ...prev,
              wishlistCount: Math.max(
                0,
                (prev.wishlistCount ?? 0) + (nowSaved ? 1 : -1)
              ),
            }
          : prev
      );
      setNotice(
        nowSaved ? 'Saved to your wishlist.' : 'Removed from your wishlist.'
      );
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update saved status.'));
    } finally {
      setSavingWishlist(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!listing) return;
    const nextStatus = listing.status === 'AVAILABLE' ? 'SOLD' : 'AVAILABLE';
    setUpdatingStatus(true);
    setError(null);
    setNotice(null);
    try {
      const updated = await updateListingStatusApi(listing.id, nextStatus);
      setListing((prev) => (prev ? { ...prev, ...updated } : null));
      setNotice(
        nextStatus === 'SOLD'
          ? 'Listing marked as SOLD.'
          : 'Listing marked as Available again.'
      );
      if (nextStatus === 'SOLD') {
        setShowContact(false);
      }
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to update listing status.'));
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!listing) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteListingApi(listing.id);
      await refreshUser();
      navigate('/my-listings', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to delete listing.'));
      setConfirmDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleCopyPhone = async (phone: string) => {
    try {
      await navigator.clipboard.writeText(phone);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Tel link remains available
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[45vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700 dark:border-slate-700 dark:border-t-blue-400" />
      </div>
    );
  }

  if (!listing) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <AlertBanner variant="error" message={error || 'Listing not found.'} />
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const isOwner = Boolean(user && user.id === listing.sellerId);
  const isSold = listing.status === 'SOLD';
  const saved = isSaved(listing.id);

  return (
    <div className="space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Marketplace
      </Link>

      {notice && <AlertBanner variant="success" message={notice} />}
      {error && <AlertBanner variant="error" message={error} />}

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Product Image */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white lg:sticky lg:top-24 lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
          <div className="relative aspect-[4/3] w-full bg-slate-100 dark:bg-slate-800">
            <ListingImage
              imageUrl={listing.imageUrl}
              title={listing.title}
              category={listing.category}
            />
            {isSold && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/50">
                <span className="rounded-md bg-slate-900 px-4 py-1.5 text-sm font-semibold tracking-wider text-white">
                  SOLD
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Contiguous Purchase & Seller Details Module */}
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{getCategoryLabel(listing.category)}</span>
              <span aria-hidden="true">·</span>
              <span>{getConditionLabel(listing.condition)}</span>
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
            </div>

            <h1
              className="font-display text-2xl font-bold leading-snug text-slate-900 dark:text-white"
              style={{ textWrap: 'balance' }}
            >
              {listing.title}
            </h1>

            {!isSold && (listing.isUrgent || listing.isGoodDeal || listing.isPopular) && (
              <div className="flex flex-wrap items-center gap-2">
                {listing.isUrgent && (
                  <span className="rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                    ⚡ Urgent Sale
                  </span>
                )}
                {listing.isGoodDeal && (
                  <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300">
                    💰 Good Deal
                  </span>
                )}
                {listing.isPopular && (
                  <span className="rounded-md border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-medium text-orange-800 dark:border-orange-800/70 dark:bg-orange-950/60 dark:text-orange-300">
                    🔥 Popular
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center justify-between gap-4">
              <div className="font-mono-num text-3xl font-bold text-slate-900 dark:text-white">
                {formatPrice(listing.price)}
              </div>

              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={savingWishlist}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  saved
                    ? 'border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                {saved ? 'Saved' : 'Save'}
                <span className="font-mono-num">({listing.wishlistCount ?? 0})</span>
              </button>
            </div>

            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1 font-mono-num">
                <Eye className="h-3.5 w-3.5" />
                {listing.views} views
              </span>
              <span aria-hidden="true">·</span>
              <span>Posted {formatDate(listing.createdAt)}</span>
            </div>
          </div>

          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Description
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {listing.description}
            </p>
          </div>

          {/* Seller Profile Summary */}
          <div className="border-t border-slate-200 pt-5 dark:border-slate-800">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Seller Profile Summary
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-slate-800/50">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Seller</dt>
                <dd className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {listing.sellerSummary.name}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Member since</dt>
                <dd className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                  {formatDate(listing.sellerSummary.memberSince)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Active listings</dt>
                <dd className="mt-0.5 font-mono-num text-sm font-semibold text-slate-900 dark:text-white">
                  {listing.sellerSummary.activeListingsCount}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Sold items</dt>
                <dd className="mt-0.5 font-mono-num text-sm font-semibold text-slate-900 dark:text-white">
                  {listing.sellerSummary.soldListingsCount}
                </dd>
              </div>
            </dl>

            {/* Buyer Contact Section */}
            <div className="mt-4">
              {isSold ? (
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-lg border border-slate-200 bg-slate-100 px-4 py-2.5 text-sm font-medium text-slate-500 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-400"
                >
                  Item Marked as SOLD
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => setShowContact((prev) => !prev)}
                    className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800"
                  >
                    {showContact ? 'Hide Seller Contact' : 'Contact Seller'}
                  </button>

                  {showContact && (
                    <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/70">
                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={`tel:${listing.seller.phone}`}
                          className="inline-flex items-center gap-2 font-mono-num font-medium text-slate-900 hover:text-blue-700 dark:text-white dark:hover:text-blue-400"
                        >
                          <Phone className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                          {listing.seller.phone}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyPhone(listing.seller.phone)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                        >
                          {copiedPhone ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              Copy
                            </>
                          )}
                        </button>
                      </div>

                      <a
                        href={`mailto:${listing.seller.email}?subject=${encodeURIComponent(
                          `CampusMarket inquiry: ${listing.title}`
                        )}`}
                        className="inline-flex items-center gap-2 text-slate-700 hover:text-blue-700 dark:text-slate-200 dark:hover:text-blue-400"
                      >
                        <Mail className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                        {listing.seller.email}
                      </a>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Campus Safety Notice */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-300">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <span className="font-semibold text-slate-800 dark:text-slate-100">
                  Campus safety reminder:
                </span>{' '}
                Meet in a public campus location and verify the item before making any
                payment.
              </div>
            </div>
          </div>

          {/* Report button for non-owners */}
          {!isOwner && (
            <div className="flex justify-end border-t border-slate-200 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    navigate('/login', { state: { from: `/listings/${listing.id}` } });
                    return;
                  }
                  setReportModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400"
              >
                <Flag className="h-3.5 w-3.5" />
                Report Listing
              </button>
            </div>
          )}

          {/* Owner Controls */}
          {isOwner && (
            <div className="space-y-3 border-t border-slate-200 pt-5 dark:border-slate-800">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Manage your listing
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Link
                  to={`/listings/${listing.id}/edit`}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  <Edit3 className="h-4 w-4" />
                  Edit Listing
                </Link>

                <button
                  type="button"
                  onClick={handleToggleStatus}
                  disabled={updatingStatus}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {updatingStatus
                    ? 'Updating...'
                    : isSold
                      ? 'Mark Available'
                      : 'Mark as Sold'}
                </button>
              </div>

              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300 dark:hover:bg-red-950"
              >
                <Trash2 className="h-4 w-4" />
                Delete Listing
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteOpen}
        title="Delete Listing"
        message="Are you sure you want to delete this listing? This action cannot be undone."
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      <ReportModal
        open={reportModalOpen}
        listingId={listing.id}
        listingTitle={listing.title}
        onClose={() => setReportModalOpen(false)}
        onSubmitted={(msg) => setNotice(msg)}
      />
    </div>
  );
}
