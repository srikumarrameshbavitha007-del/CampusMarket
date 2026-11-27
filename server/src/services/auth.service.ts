import bcrypt from 'bcryptjs';
import { prisma } from '../config/prisma.ts';
import { ApiError } from '../utils/ApiError.ts';
import { signToken } from '../utils/jwt.ts';
import {
  requireNonEmptyString,
  validateEmail,
  validatePassword,
  validatePhone,
} from '../utils/validators.ts';

const safeUserSelect = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: { listings: true },
  },
} as const;

export async function registerUser(input: {
  name: unknown;
  email: unknown;
  phone: unknown;
  password: unknown;
}) {
  const name = requireNonEmptyString(input.name, 'Name', 100);
  const email = validateEmail(input.email);
  const phone = validatePhone(input.phone);
  const password = validatePassword(input.password);

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      phone,
      password: hashedPassword,
      role: 'STUDENT',
    },
    select: safeUserSelect,
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { user, token };
}

export async function loginUser(input: { email: unknown; password: unknown }) {
  const email = validateEmail(input.email);
  if (typeof input.password !== 'string' || !input.password) {
    throw new ApiError(400, 'Password is required');
  }

  const userRecord = await prisma.user.findUnique({ where: { email } });
  if (!userRecord) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isPasswordValid = await bcrypt.compare(input.password, userRecord.password);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userRecord.id },
    select: safeUserSelect,
  });

  const token = signToken({ userId: user.id, role: user.role });
  return { user, token };
}

export async function getCurrentUser(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: safeUserSelect,
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
}

export async function updateUserProfile(
  userId: number,
  input: { name: unknown; phone: unknown }
) {
  const name = requireNonEmptyString(input.name, 'Name', 100);
  const phone = validatePhone(input.phone);

  const updated = await prisma.user.update({
    where: { id: userId },
    data: { name, phone },
    select: safeUserSelect,
  });

  return updated;
}
