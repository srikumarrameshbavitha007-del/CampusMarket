import { prisma } from '../config/prisma.ts';
import { ApiError } from '../utils/ApiError.ts';
import {
  parsePositiveInt,
  validateOptionalString,
  validateReportReason,
} from '../utils/validators.ts';

export async function createReport(
  reporterId: number,
  input: { listingId: unknown; reason: unknown; details?: unknown }
) {
  const listingId = parsePositiveInt(String(input.listingId ?? ''), 'listing ID');
  const reason = validateReportReason(input.reason);
  const details = validateOptionalString(input.details, 'Report details', 500);

  const listing = await prisma.listing.findUnique({ where: { id: listingId } });
  if (!listing) {
    throw new ApiError(404, 'Listing not found');
  }

  if (listing.sellerId === reporterId) {
    throw new ApiError(400, 'You cannot report your own listing');
  }

  const existingPending = await prisma.report.findFirst({
    where: {
      listingId,
      reporterId,
      status: 'PENDING',
    },
  });

  if (existingPending) {
    throw new ApiError(409, 'You have already submitted a pending report for this listing');
  }

  return prisma.report.create({
    data: {
      listingId,
      reporterId,
      reason,
      details,
      status: 'PENDING',
    },
  });
}

export async function getAllReports() {
  return prisma.report.findMany({
    orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
          status: true,
          category: true,
          seller: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      },
      reporter: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
}

export async function dismissReport(reportId: number) {
  const existing = await prisma.report.findUnique({ where: { id: reportId } });
  if (!existing) {
    throw new ApiError(404, 'Report not found');
  }

  return prisma.report.update({
    where: { id: reportId },
    data: { status: 'DISMISSED' },
  });
}
