import express from 'express';
import fs from 'fs';
import path from 'path';
import { createApiApp } from './app.ts';
import { env } from './config/env.ts';
import { ensureDatabaseReady } from './config/prisma.ts';
import { errorHandler } from './middleware/error.middleware.ts';

export async function startServer(): Promise<void> {
  await ensureDatabaseReady();
  const app = createApiApp();

  if (env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.use(errorHandler);

  app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`CampusMarket server running at http://localhost:${env.PORT}`);
  });
}
