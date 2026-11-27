import type { NextFunction, Request, Response } from 'express';
import * as reportService from '../services/report.service.ts';
import { ApiError } from '../utils/ApiError.ts';

export async function submitReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) throw new ApiError(401, 'Authentication required');
    const report = await reportService.createReport(req.user.id, req.body);
    res.status(201).json({
      success: true,
      message: 'Report submitted. An administrator will review this listing.',
      data: report,
    });
  } catch (err) {
    next(err);
  }
}
