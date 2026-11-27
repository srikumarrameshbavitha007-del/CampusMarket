import type { Category, Prisma } from '@prisma/client';
import { prisma } from '../config/prisma.ts';
import { removeUploadedFileIfLocal } from '../middleware/upload.middleware.ts';
import { ApiError } from '../utils/ApiError.ts';
import {
  parseBooleanFlag,
  requireNonEmptyString,
  VALID_CATEGORIES,
  validateCategory,
  validateCondition,
  validatePrice,
  validateStatus,
} from '../utils/validators.ts';

const listingInclude = {
  seller: {
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  },
  _count: {
    select: {
      wishlists: true,
    },
  },
} as const;

type ListingWithMeta = Prisma.ListingGetPayload<{
  include: typeof listingInclude;
}>;

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  BOOKS: ['book', 'books', 'textbook', 'notes', 'manual'],
  CALCULATORS: ['calculator', 'calculators', 'casio', 'fx-'],
  LAB_EQUIPMENT: ['lab', 'lab equipment', 'goggles', 'coat', 'apron', 'beaker'],
  ELECTRONICS: ['electronics', 'arduino', 'kit', 'sensor', 'laptop', 'mouse'],
  STATIONERY: ['stationery', 'pen', 'drafter', 'notebook', 'drawing'],
  FURNITURE: ['furniture', 'lamp', 'chair', 'desk', 'table', 'mattress'],
  OTHER: ['other'],
};

const NEW_WINDOW_MS = 48 * 60 * 60 * 1000;

async function getCategoryPriceStats(): Promise<
  Record<string, { avg: number; count: number }>
> {
  const grouped = await prisma.listing.groupBy({
    by: ['category'],
    where: { status: 'AVAILABLE' },
    _avg: { price: true },
    _count: { id: true },
  });

  const stats: Record<string, { avg: number; count: number }> = {};
  for (const row of grouped) {
    stats[row.category] = {
      avg: row._avg.price ?? 0,
      count: row._count.id,
    };
  }
  return stats;
}

export async function enrichListings(items: ListingWithMeta[]) {
  if (items.length === 0) return [];
  const categoryStats = await getCategoryPriceStats();
  const now = Date.now();

  return items.map((item) => {
    const wishlistCount = item._count.wishlists;
    const catStat = categoryStats[item.category];
    const isAvailable = item.status === 'AVAILABLE';

    const isGoodDeal = Boolean(
      isAvailable &&
        catStat &&
        catStat.count >= 2 &&
        item.price > 0 &&
        item.price <= catStat.avg * 0.85
    );
    const isPopular = Boolean(
      isAvailable && (wishlistCount >= 2 || item.views >= 20)
    );
    const isNew = Boolean(
      isAvailable && now - new Date(item.createdAt).getTime() <= NEW_WINDOW_MS
    );

    return {
      id: item.id,
      title: item.title,
      description: item.description,
      price: item.price,
      category: item.category,
      condition: item.condition,
      imageUrl: item.imageUrl,
      status: item.status,
      isUrgent: item.isUrgent,
      views: item.views,
      sellerId: item.sellerId,
      seller: item.seller,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      wishlistCount,
      isGoodDeal,
      isPopular,
      isNew,
    };
  });
}

export interface ListingFilterQuery {
  search?: string;
  category?: string;
  condition?: string;
  minPrice?: string;
  maxPrice?: string;
  status?: string;
  sort?: string;
}

function getMatchingCategories(searchTerm: string): Category[] {
  const lower = searchTerm.toLowerCase();
  return VALID_CATEGORIES.filter((cat) => {
    const label = cat.replace('_', ' ').toLowerCase();
    if (label.includes(lower) || lower.includes(label)) return true;
    return CATEGORY_KEYWORDS[cat].some(
      (kw) => kw.includes(lower) || lower.includes(kw)
    );
  });
}

export async function getListings(query: ListingFilterQuery) {
  const where: Prisma.ListingWhereInput = {};

  if (query.search && query.search.trim()) {
    const term = query.search.trim();
    const matchedCategories = getMatchingCategories(term);
    const orConditions: Prisma.ListingWhereInput[] = [
      { title: { contains: term } },
      { description: { contains: term } },
    ];
    if (matchedCategories.length > 0) {
      orConditions.push({ category: { in: matchedCategories } });
    }
    where.OR = orConditions;
  }

  if (query.category && query.category.trim() && query.category !== 'ALL') {
    where.category = validateCategory(query.category.trim());
  }

  if (query.condition && query.condition.trim() && query.condition !== 'ALL') {
    where.condition = validateCondition(query.condition.trim());
  }

  if (query.status && query.status.trim() && query.status !== 'ALL') {
    where.status = validateStatus(query.status.trim());
  }

  const priceFilter: Prisma.FloatFilter = {};
  let hasPriceFilter = false;
  let minVal: number | undefined;
  let maxVal: number | undefined;

  if (query.minPrice !== undefined && query.minPrice !== '') {
    const min = Number(query.minPrice);
    if (!Number.isFinite(min) || min < 0) {
      throw new ApiError(400, 'Minimum price must be a non-negative number');
    }
    minVal = min;
    priceFilter.gte = min;
    hasPriceFilter = true;
  }

  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    const max = Number(query.maxPrice);
    if (!Number.isFinite(max) || max < 0) {
      throw new ApiError(400, 'Maximum price must be a non-negative number');
    }
    maxVal = max;
    priceFilter.lte = max;
    hasPriceFilter = true;
  }

  if (minVal !== undefined && maxVal !== undefined && minVal > maxVal) {
    throw new ApiError(400, 'Minimum price cannot exceed maximum price');
  }

  if (hasPriceFilter) {
    where.price = priceFilter;
  }

  let orderBy: Prisma.ListingOrderByWithRelationInput = { createdAt: 'desc' };
  if (query.sort === 'oldest') {
    orderBy = { createdAt: 'asc' };
  } else if (query.sort === 'price_asc') {
    orderBy = { price: 'asc' };
  } else if (query.sort === 'price_desc') {
    orderBy = { price: 'desc' };
  }

  const items = await prisma.listing.findMany({
    where,
    orderBy,
    include: listingInclude,
  });

  const enriched = await enrichListings(items);

  if (query.sort === 'popular') {
    enriched.sort((a, b) => {
      const scoreA = a.wishlistCount * 3 + a.views;
      const scoreB = b.wishlistCount * 3 + b.views;
      if (scoreB !== scoreA) return scoreB - scoreA;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  return enriched;
}

export async function getMarketplaceHighlights() {
  const availableItems = await prisma.listing.findMany({
    where: { status: 'AVAILABLE' },
    orderBy: { createdAt: 'desc' },
    include: listingInclude,
  });

  const enriched = await enrichListings(availableItems);
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;

  const trending = [...enriched]
    .sort((a, b) => {
      const recencyA = now - new Date(a.createdAt).getTime() <= weekMs ? 5 : 0;
      const recencyB = now - new Date(b.createdAt).getTime() <= weekMs ? 5 : 0;
      const scoreA = a.wishlistCount * 4 + a.views + recencyA;
      const scoreB = b.wishlistCount * 4 + b.views + recencyB;
      return scoreB - scoreA;
    })
    .slice(0, 3);

  const recent = enriched.slice(0, 3);

  return { trending, recent };
}

export async function getMyListings(userId: number, status?: string) {
  const where: Prisma.ListingWhereInput = { sellerId: userId };
  if (status && status.trim() && status !== 'ALL') {
    where.status = validateStatus(status.trim());
  }

  const items = await prisma.listing.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: listingInclude,
  });

  return enrichListings(items);
}

export async function getListingById(id: number) {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing) {
    throw new ApiError(404, 'Listing not found');
  }

  const updated = await prisma.listing.update({
    where: { id },
    data: { views: { increment: 1 } },
    include: listingInclude,
  });

  const [activeListingsCount, soldListingsCount] = await Promise.all([
    prisma.listing.count({
      where: { sellerId: updated.sellerId, status: 'AVAILABLE' },
    }),
    prisma.listing.count({
      where: { sellerId: updated.sellerId, status: 'SOLD' },
    }),
  ]);

  const [enriched] = await enrichListings([updated]);

  return {
    ...enriched,
    sellerSummary: {
      id: updated.seller.id,
      name: updated.seller.name,
      memberSince: updated.seller.createdAt,
      activeListingsCount,
      soldListingsCount,
    },
  };
}

export async function createListing(
  userId: number,
  input: {
    title: unknown;
    description: unknown;
    price: unknown;
    category: unknown;
    condition: unknown;
    isUrgent?: unknown;
  },
  imageUrl: string | null
) {
  if (!Number.isInteger(userId) || userId <= 0) {
    throw new ApiError(401, 'Authentication required');
  }

  const title = requireNonEmptyString(input.title, 'Title', 150);
  const description = requireNonEmptyString(input.description, 'Description', 2000);
  const price = validatePrice(input.price);
  const category = validateCategory(input.category);
  const condition = validateCondition(input.condition);
  const isUrgent = parseBooleanFlag(input.isUrgent);

  const created = await prisma.listing.create({
    data: {
      title,
      description,
      price,
      category,
      condition,
      isUrgent,
      imageUrl,
      status: 'AVAILABLE',
      sellerId: userId,
    },
    include: listingInclude,
  });

  const [enriched] = await enrichListings([created]);
  if (!enriched) {
    throw new ApiError(500, 'Failed to load newly created listing');
  }
  return enriched;
}

export async function updateListing(
  listingId: number,
  userId: number,
  input: {
    title: unknown;
    description: unknown;
    price: unknown;
    category: unknown;
    condition: unknown;
    isUrgent?: unknown;
    removeImage?: unknown;
  },
  newImageUrl: string | null
) {
  const existing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!existing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (existing.sellerId !== userId) {
    throw new ApiError(403, 'Forbidden: You can only edit your own listings');
  }

  const title = requireNonEmptyString(input.title, 'Title', 150);
  const description = requireNonEmptyString(input.description, 'Description', 2000);
  const price = validatePrice(input.price);
  const category = validateCategory(input.category);
  const condition = validateCondition(input.condition);
  const isUrgent = parseBooleanFlag(input.isUrgent);

  let finalImageUrl = existing.imageUrl;
  const shouldRemove = input.removeImage === 'true' || input.removeImage === true;

  if (newImageUrl) {
    finalImageUrl = newImageUrl;
  } else if (shouldRemove) {
    finalImageUrl = null;
  }

  const updated = await prisma.listing.update({
    where: { id: listingId },
    data: {
      title,
      description,
      price,
      category,
      condition,
      isUrgent,
      imageUrl: finalImageUrl,
    },
    include: listingInclude,
  });

  if (
    (newImageUrl || shouldRemove) &&
    existing.imageUrl &&
    existing.imageUrl !== finalImageUrl
  ) {
    await removeUploadedFileIfLocal(existing.imageUrl);
  }

  const [enriched] = await enrichListings([updated]);
  return enriched;
}

export async function updateListingStatus(
  listingId: number,
  userId: number,
  rawStatus: unknown
) {
  const existing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!existing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (existing.sellerId !== userId) {
    throw new ApiError(403, 'Forbidden: You can only update your own listings');
  }

  const status = validateStatus(rawStatus);

  const updated = await prisma.listing.update({
    where: { id: listingId },
    data: { status },
    include: listingInclude,
  });

  const [enriched] = await enrichListings([updated]);
  return enriched;
}

export async function deleteListing(listingId: number, userId: number) {
  const existing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!existing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (existing.sellerId !== userId) {
    throw new ApiError(403, 'Forbidden: You can only delete your own listings');
  }

  await prisma.listing.delete({ where: { id: listingId } });
  await removeUploadedFileIfLocal(existing.imageUrl);
}
