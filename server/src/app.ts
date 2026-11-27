import cors from 'cors';
import express from 'express';
import { env } from './config/env.ts';
import adminRoutes from './routes/admin.routes.ts';
import authRoutes from './routes/auth.routes.ts';
import listingRoutes from './routes/listing.routes.ts';
import reportRoutes from './routes/report.routes.ts';
import wishlistRoutes from './routes/wishlist.routes.ts';

export function createApiApp() {
  const app = express();

  app.set('trust proxy', 1);

  const allowedOrigins = new Set<string>([
    env.CLIENT_URL,
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5173',
  ]);
  if (env.APP_URL) {
    allowedOrigins.add(env.APP_URL);
  }

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          callback(null, true);
          return;
        }
        try {
          const parsed = new URL(origin);
          if (
            parsed.hostname === 'localhost' ||
            parsed.hostname === '127.0.0.1' ||
            parsed.hostname.endsWith('.run.app')
          ) {
            callback(null, true);
            return;
          }
        } catch {
          // Invalid origin
        }
        callback(null, false);
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.use('/uploads', express.static(env.UPLOADS_DIR));

  app.get('/api/health', (_req, res) => {
    res.status(200).json({
      success: true,
      message: 'CampusMarket API is running',
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/listings', listingRoutes);
  app.use('/api/wishlist', wishlistRoutes);
  app.use('/api/reports', reportRoutes);
  app.use('/api/admin', adminRoutes);

  app.use('/api', (_req, res) => {
    res.status(404).json({
      success: false,
      message: 'API endpoint not found',
    });
  });

  return app;
}
