import type { NextFunction, Request, Response } from 'express';
import * as wishlistService from '../services/wishlist.service.ts';
import { ApiError } from '../utils/ApiError.ts';
import { parsePositiveInt } from '../utils/validators.ts';

export async function getWishlist(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new ApiError(401, 'Authentication required');
    const items = await wishlistService.getUserWishlist(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Saved listings fetched successfully',
      data: items,
    });
  } catch (err) {
    next(err);
  }
}

export async function getWishlistIds(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new ApiError(401, 'Authentication required');
    const ids = await wishlistService.getUserWishlistIds(req.user.id);
    res.status(200).json({
      success: true,
      message: 'Saved listing IDs fetched',
      data: { ids, count: ids.length },
    });
  } catch (err) {
    next(err);
  }
}

export async function saveListing(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new ApiError(401, 'Authentication required');
    const listingId = parsePositiveInt(String(req.params.listingId), 'listing ID');
    const entry = await wishlistService.addToWishlist(req.user.id, listingId);
    res.status(201).json({
      success: true,
      message: 'Listing saved to wishlist',
      data: entry,
    });
  } catch (err) {
    next(err);
  }
}

export async function unsaveListing(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new ApiError(401, 'Authentication required');
    const listingId = parsePositiveInt(String(req.params.listingId), 'listing ID');
    await wishlistService.removeFromWishlist(req.user.id, listingId);
    res.status(200).json({
      success: true,
      message: 'Listing removed from wishlist',
    });
  } catch (err) {
    next(err);
  }
}
