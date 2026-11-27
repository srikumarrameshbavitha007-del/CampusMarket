import { useEffect, useState } from 'react';
import {
  BookOpen,
  Calculator,
  Cpu,
  FlaskConical,
  LampDesk,
  Package,
  PenTool,
} from 'lucide-react';
import type { Category } from '../types';
import { getCategoryLabel, isSafeMediaUrl } from '../utils/format';

interface ListingImageProps {
  imageUrl: string | null | undefined;
  title: string;
  category: Category;
  className?: string;
}

function getCategoryIcon(category: Category) {
  switch (category) {
    case 'BOOKS':
      return BookOpen;
    case 'CALCULATORS':
      return Calculator;
    case 'LAB_EQUIPMENT':
      return FlaskConical;
    case 'ELECTRONICS':
      return Cpu;
    case 'STATIONERY':
      return PenTool;
    case 'FURNITURE':
      return LampDesk;
    default:
      return Package;
  }
}

export function ListingImage({
  imageUrl,
  title,
  category,
  className = '',
}: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [imageUrl]);

  const validUrl = imageUrl && isSafeMediaUrl(imageUrl) && !hasError;
  const Icon = getCategoryIcon(category);

  if (!validUrl) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-slate-100 px-4 text-center text-slate-400 dark:bg-slate-800 dark:text-slate-400 ${className}`}
        aria-label={title}
      >
        <Icon className="h-10 w-10 stroke-[1.5] text-slate-400 dark:text-slate-500" />
        <span className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
          {getCategoryLabel(category)}
        </span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`h-full w-full object-cover ${className}`}
    />
  );
}
