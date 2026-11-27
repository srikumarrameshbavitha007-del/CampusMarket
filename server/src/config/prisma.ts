import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();

export async function ensureDatabaseReady(): Promise<void> {
  try {
    await prisma.user.count();
    return;
  } catch {
    // Database file or tables do not exist yet; run pending Prisma migrations
  }

  const prismaBin = path.resolve(
    process.cwd(),
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'prisma.cmd' : 'prisma'
  );

  if (fs.existsSync(prismaBin)) {
    execFileSync(prismaBin, ['migrate', 'deploy'], {
      stdio: 'inherit',
      env: process.env,
    });
  }
}
