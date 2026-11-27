import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListingForm } from '../components/ListingForm';
import { useAuth } from '../hooks/useAuth';
import { createListingApi } from '../services/listing.service';
import { getErrorMessage } from '../utils/format';

export function AddListingPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (formData: FormData) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await createListingApi(formData);
      if (!created || typeof created.id !== 'number') {
        throw new Error('Listing creation returned an invalid response.');
      }
      await refreshUser();
      navigate(`/listings/${created.id}`, {
        state: { notice: 'Listing created successfully.' },
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create listing.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          List an Item for Sale
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
          Pass it forward to another student. Add clear details and a photo so classmates can inspect and contact you easily.
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <ListingForm
          submitLabel="Publish Listing"
          submitting={submitting}
          serverError={error}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
