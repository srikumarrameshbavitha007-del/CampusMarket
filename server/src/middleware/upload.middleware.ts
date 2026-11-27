import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import { env } from '../config/env.ts';
import { ApiError } from '../utils/ApiError.ts';

const ALLOWED_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(env.UPLOADS_DIR)) {
      fs.mkdirSync(env.UPLOADS_DIR, { recursive: true });
    }
    cb(null, env.UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = ALLOWED_EXTENSIONS.has(ext) ? ext : '.jpg';
    const uniqueName = `listing-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`;
    cb(null, uniqueName);
  },
});

export const uploadListingImage = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new ApiError(400, 'Only JPG, JPEG, PNG, and WEBP images are allowed'));
      return;
    }
    cb(null, true);
  },
});

export async function removeUploadedFileIfLocal(
  imageUrl: string | null | undefined
): Promise<void> {
  if (!imageUrl || !imageUrl.startsWith('/uploads/')) {
    return;
  }
  const filename = path.basename(imageUrl);
  const resolvedPath = path.resolve(env.UPLOADS_DIR, filename);
  if (!resolvedPath.startsWith(env.UPLOADS_DIR + path.sep)) {
    return;
  }
  try {
    await fs.promises.unlink(resolvedPath);
  } catch {
    // Ignore missing file on disk
  }
}
