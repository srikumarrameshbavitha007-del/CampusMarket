import type { NextFunction, Request, Response } from 'express';
import {
  getCurrentUser,
  loginUser,
  registerUser,
  updateUserProfile,
} from '../services/auth.service.ts';
import { ApiError } from '../utils/ApiError.ts';
import { clearAuthCookie, setAuthCookie } from '../utils/jwt.ts';

export async function register(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { user, token } = await registerUser(req.body);
    setAuthCookie(req, res, token);
    res.status(201).json({
      success: true,
      message: 'Account registered successfully',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
}

export async function login(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { user, token } = await loginUser(req.body);
    setAuthCookie(req, res, token);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
}

export function logout(req: Request, res: Response): void {
  clearAuthCookie(req, res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
}

export async function me(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const user = await getCurrentUser(req.user.id);
    res.status(200).json({
      success: true,
      message: 'User profile fetched',
      data: user,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }
    const user = await updateUserProfile(req.user.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (err) {
    next(err);
  }
}
