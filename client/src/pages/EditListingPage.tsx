import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertBanner } from '../components/AlertBanner';
import { ListingForm } from '../components/ListingForm';
import { useAuth } from '../hooks/useAuth';
import { getListingByIdApi, updateListingApi } from '../services/listing.service';
import type { Listing } from '../types';
import { getErrorMessage } from '../utils/format';

export function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId <= 0) {
      setLoadError('Invalid listing ID.');
      setLoading(false);
      return;
    }

    setLoading(true);
    getListingByIdApi(numericId)
      .then((data) => {
        setListing(data);
      })
      .catch((err) => {
        setLoadError(getErrorMessage(err, 'Failed to load listing.'));
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-blue-700 dark:border-slate-700 dark:border-t-blue-400" />
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <AlertBanner variant="error" message={loadError || 'Listing not found.'} />
        <Link
          to="/my-listings"
          className="inline-block text-sm font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
        >
          Back to My Listings
        </Link>
      </div>
    );
  }

  if (user && listing.sellerId !== user.id) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <AlertBanner
          variant="error"
          message="Forbidden: You can only edit your own listings."
        />
        <Link
          to={`/listings/${listing.id}`}
          className="inline-block text-sm font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400"
        >
          Return to listing
        </Link>
      </div>
    );
  }

  const handleSubmit = async (formData: FormData) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      await updateListingApi(listing.id, formData);
      navigate(`/listings/${listing.id}`, {
        state: { notice: 'Listing updated successfully.' },
      });
    } catch (err) {
      setSubmitError(getErrorMessage(err, 'Failed to update listing.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Edit Listing
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Update pricing, item condition, urgency status, description, or photo.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <ListingForm
          initialValues={{
            title: listing.title,
            description: listing.description,
            price: String(listing.price),
            category: listing.category,
            condition: listing.condition,
            isUrgent: listing.isUrgent,
            existingImageUrl: listing.imageUrl,
          }}
          submitLabel="Save Changes"
          submitting={submitting}
          serverError={submitError}
          onSubmit={handleSubmit}
          onCancel={() => navigate(`/listings/${listing.id}`)}
        />
      </div>
    </div>
  );
}
