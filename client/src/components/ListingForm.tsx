import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { ImagePlus, Trash2, Zap } from 'lucide-react';
import type { Category, Condition } from '../types';
import { CATEGORY_OPTIONS, CONDITION_OPTIONS } from '../utils/format';
import { AlertBanner } from './AlertBanner';

export interface ListingFormValues {
  title: string;
  description: string;
  price: string;
  category: Category;
  condition: Condition;
  isUrgent?: boolean;
  existingImageUrl?: string | null;
}

interface ListingFormProps {
  initialValues?: ListingFormValues;
  submitLabel: string;
  submitting: boolean;
  serverError: string | null;
  onSubmit: (formData: FormData) => Promise<void>;
  onCancel: () => void;
}

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_BYTES = 5 * 1024 * 1024;

export function ListingForm({
  initialValues,
  submitLabel,
  submitting,
  serverError,
  onSubmit,
  onCancel,
}: ListingFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '');
  const [description, setDescription] = useState(initialValues?.description ?? '');
  const [price, setPrice] = useState(initialValues?.price ?? '');
  const [category, setCategory] = useState<Category>(
    initialValues?.category ?? 'BOOKS'
  );
  const [condition, setCondition] = useState<Condition>(
    initialValues?.condition ?? 'GOOD'
  );
  const [isUrgent, setIsUrgent] = useState<boolean>(
    initialValues?.isUrgent ?? false
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    initialValues?.existingImageUrl ?? null
  );
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValidationError(null);
    const file = event.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setValidationError('Please select a JPG, JPEG, PNG, or WEBP image.');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_BYTES) {
      setValidationError('Image file size must not exceed 5 MB.');
      event.target.value = '';
      return;
    }

    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(file);
    setRemoveExistingImage(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
    setSelectedFile(null);
    setPreviewUrl(null);
    setRemoveExistingImage(true);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const numericPrice = Number(price);

    if (!trimmedTitle) {
      setValidationError('Item title is required.');
      return;
    }
    if (!trimmedDescription) {
      setValidationError('Item description is required.');
      return;
    }
    if (price.trim() === '' || !Number.isFinite(numericPrice) || numericPrice < 0) {
      setValidationError('Price must be a valid non-negative number.');
      return;
    }

    const formData = new FormData();
    formData.append('title', trimmedTitle);
    formData.append('description', trimmedDescription);
    formData.append('price', String(numericPrice));
    formData.append('category', category);
    formData.append('condition', condition);
    formData.append('isUrgent', String(isUrgent));
    if (selectedFile) {
      formData.append('image', selectedFile);
    } else if (removeExistingImage) {
      formData.append('removeImage', 'true');
    }

    await onSubmit(formData);
  };

  const activeError = validationError || serverError;

  const inputClass =
    'mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {activeError && <AlertBanner variant="error" message={activeError} />}

      <div>
        <label
          htmlFor="listing-title"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Item Title <span className="text-red-600">*</span>
        </label>
        <input
          id="listing-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={150}
          placeholder="e.g., Casio fx-991EX Scientific Calculator"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div>
          <label
            htmlFor="listing-price"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Price (INR) <span className="text-red-600">*</span>
          </label>
          <input
            id="listing-price"
            type="number"
            min="0"
            step="1"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="450"
            className={`${inputClass} font-mono-num`}
          />
        </div>

        <div>
          <label
            htmlFor="listing-category"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Category <span className="text-red-600">*</span>
          </label>
          <select
            id="listing-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className={inputClass}
          >
            {CATEGORY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="listing-condition"
            className="block text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            Condition <span className="text-red-600">*</span>
          </label>
          <select
            id="listing-condition"
            value={condition}
            onChange={(e) => setCondition(e.target.value as Condition)}
            className={inputClass}
          >
            {CONDITION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="listing-description"
          className="block text-sm font-medium text-slate-700 dark:text-slate-200"
        >
          Description <span className="text-red-600">*</span>
        </label>
        <textarea
          id="listing-description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
          placeholder="Include semester/course relevance, condition notes, accessories included, and preferred campus meetup spot."
          className={inputClass}
        />
      </div>

      <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
        <input
          type="checkbox"
          checked={isUrgent}
          onChange={(e) => setIsUrgent(e.target.checked)}
          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
        />
        <div className="text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100">
            <Zap className="h-4 w-4 text-amber-600 dark:text-amber-400" />
            Mark as Urgent Sale
          </span>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Highlight this listing if you need a quick handover before moving out or semester break.
          </p>
        </div>
      </label>

      <div>
        <span className="block text-sm font-medium text-slate-700 dark:text-slate-200">
          Item Photo{' '}
          <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
            (Optional, max 5 MB, JPG/PNG/WEBP)
          </span>
        </span>

        {previewUrl ? (
          <div className="mt-2 overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800">
            <div className="aspect-[4/3] max-h-72 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              <img
                src={previewUrl}
                alt="Listing preview"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-4 py-2.5 dark:border-slate-700 dark:bg-slate-900">
              <label className="cursor-pointer text-xs font-medium text-blue-700 hover:text-blue-800 dark:text-blue-400">
                Replace photo
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={handleRemoveImage}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove photo
              </button>
            </div>
          </div>
        ) : (
          <label className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition-colors hover:border-blue-400 hover:bg-blue-50/30 dark:border-slate-700 dark:bg-slate-800/50 dark:hover:border-blue-500 dark:hover:bg-slate-800">
            <ImagePlus className="h-8 w-8 text-slate-400 dark:text-slate-500" />
            <span className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Click to upload an item photo
            </span>
            <span className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              JPG, JPEG, PNG or WEBP up to 5 MB
            </span>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:opacity-50 whitespace-nowrap shrink-0"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
