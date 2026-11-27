import type { NextFunction, Request, Response } from 'express';
import { removeUploadedFileIfLocal } from '../middleware/upload.middleware.ts';
import * as listingService from '../services/listing.service.ts';
import { ApiError } from '../utils/ApiError.ts';
import { parsePositiveInt } from '../utils/validators.ts';

export async function listAll(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const listings = await listingService.getListings({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      category: typeof req.query.category === 'string' ? req.query.category : undefined,
      condition:
        typeof req.query.condition === 'string' ? req.query.condition : undefined,
      minPrice: typeof req.query.minPrice === 'string' ? req.query.minPrice : undefined,
      maxPrice: typeof req.query.maxPrice === 'string' ? req.query.maxPrice : undefined,
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      sort: typeof req.query.sort === 'string' ? req.query.sort : undefined,
    });

    res.status(200).json({
      success: true,
      message: 'Listings fetched successfully',
      data: listings,
    });
  } catch (err) {
    next(err);
  }
}

export async function getHighlights(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const highlights = await listingService.getMarketplaceHighlights();
    res.status(200).json({
      success: true,
      message: 'Marketplace highlights fetched successfully',
      data: highlights,
    });
  } catch (err) {
    next(err);
  }
}

export async function listMine(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const listings = await listingService.getMyListings(req.user.id, status);

    res.status(200).json({
      success: true,
      message: 'My listings fetched successfully',
      data: listings,
    });
  } catch (err) {
    next(err);
  }
}

export async function getOne(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parsePositiveInt(String(req.params.id), 'listing ID');
    const listing = await listingService.getListingById(id);

    res.status(200).json({
      success: true,
      message: 'Listing fetched successfully',
      data: listing,
    });
  } catch (err) {
    next(err);
  }
}

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const uploadedUrl = req.file ? `/uploads/${req.file.filename}` : null;
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const listing = await listingService.createListing(req.user.id, req.body, uploadedUrl);

    res.status(201).json({
      success: true,
      message: 'Listing created successfully',
      data: listing,
    });
  } catch (err) {
    if (uploadedUrl) {
      await removeUploadedFileIfLocal(uploadedUrl);
    }
    next(err);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const newUploadedUrl = req.file ? `/uploads/${req.file.filename}` : null;
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const id = parsePositiveInt(String(req.params.id), 'listing ID');
    const listing = await listingService.updateListing(
      id,
      req.user.id,
      req.body,
      newUploadedUrl
    );

    res.status(200).json({
      success: true,
      message: 'Listing updated successfully',
      data: listing,
    });
  } catch (err) {
    if (newUploadedUrl) {
      await removeUploadedFileIfLocal(newUploadedUrl);
    }
    next(err);
  }
}

export async function updateStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const id = parsePositiveInt(String(req.params.id), 'listing ID');
    const listing = await listingService.updateListingStatus(
      id,
      req.user.id,
      req.body?.status
    );

    res.status(200).json({
      success: true,
      message: `Listing marked as ${listing.status}`,
      data: listing,
    });
  } catch (err) {
    next(err);
  }
}

export async function remove(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const id = parsePositiveInt(String(req.params.id), 'listing ID');
    await listingService.deleteListing(id, req.user.id);

    res.status(200).json({
      success: true,
      message: 'Listing deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}
