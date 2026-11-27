import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../config/prisma.ts';
import { removeUploadedFileIfLocal } from '../middleware/upload.middleware.ts';
import * as reportService from '../services/report.service.ts';
import { ApiError } from '../utils/ApiError.ts';
import { parsePositiveInt } from '../utils/validators.ts';

export async function getStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [
      totalUsers,
      totalListings,
      availableListings,
      soldListings,
      totalSavedListings,
      pendingReportsCount,
      totalReportsCount,
      groupedCategories,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.listing.count(),
      prisma.listing.count({ where: { status: 'AVAILABLE' } }),
      prisma.listing.count({ where: { status: 'SOLD' } }),
      prisma.wishlist.count(),
      prisma.report.count({ where: { status: 'PENDING' } }),
      prisma.report.count(),
      prisma.listing.groupBy({
        by: ['category'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
      }),
    ]);

    const categoryBreakdown = groupedCategories.map((item) => ({
      category: item.category,
      count: item._count.id,
    }));

    res.status(200).json({
      success: true,
      message: 'Admin stats fetched successfully',
      data: {
        totalUsers,
        totalListings,
        availableListings,
        soldListings,
        totalSavedListings,
        pendingReportsCount,
        totalReportsCount,
        categoryBreakdown,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllListings(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const listings = await prisma.listing.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
        _count: {
          select: {
            wishlists: true,
            reports: true,
          },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'All listings fetched successfully',
      data: listings,
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteListing(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parsePositiveInt(String(req.params.id), 'listing ID');
    const existing = await prisma.listing.findUnique({ where: { id } });

    if (!existing) {
      throw new ApiError(404, 'Listing not found');
    }

    await prisma.listing.delete({ where: { id } });
    await removeUploadedFileIfLocal(existing.imageUrl);

    res.status(200).json({
      success: true,
      message: 'Listing removed by administrator',
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllUsers(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
        _count: {
          select: { listings: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Users fetched successfully',
      data: users,
    });
  } catch (err) {
    next(err);
  }
}

export async function getReports(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reports = await reportService.getAllReports();
    res.status(200).json({
      success: true,
      message: 'Reports fetched successfully',
      data: reports,
    });
  } catch (err) {
    next(err);
  }
}

export async function dismissReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const id = parsePositiveInt(String(req.params.id), 'report ID');
    const updated = await reportService.dismissReport(id);
    res.status(200).json({
      success: true,
      message: 'Report dismissed',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
