import { prisma } from '../config/prisma.ts';
import { ApiError } from '../utils/ApiError.ts';
import { enrichListings } from './listing.service.ts';

export async function getUserWishlist(userId: number) {
  const entries = await prisma.wishlist.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: {
      listing: {
        include: {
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
            select: { wishlists: true },
          },
        },
      },
    },
  });

  const enriched = await enrichListings(entries.map((entry) => entry.listing));
  return entries.map((entry, idx) => ({
    savedId: entry.id,
    savedAt: entry.createdAt,
    listing: enriched[idx],
  }));
}

export async function getUserWishlistIds(userId: number) {
  const entries = await prisma.wishlist.findMany({
    where: { userId },
    select: { listingId: true },
  });
  return entries.map((e) => e.listingId);
}

export async function addToWishlist(userId: number, listingId: number) {
  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  const existing = await prisma.wishlist.findUnique({
    where: {
      userId_listingId: {
        userId,
        listingId,
      },
    },
  });

  if (existing) {
    throw new ApiError(409, 'Listing is already saved in your wishlist');
  }

  const entry = await prisma.wishlist.create({
    data: {
      userId,
      listingId,
    },
  });

  return entry;
}

export async function removeFromWishlist(userId: number, listingId: number) {
  const existing = await prisma.wishlist.findUnique({
    where: {
      userId_listingId: {
        userId,
        listingId,
      },
    },
  });

  if (!existing) {
    throw new ApiError(404, 'Listing is not in your saved list');
  }

  await prisma.wishlist.delete({
    where: { id: existing.id },
  });
}
