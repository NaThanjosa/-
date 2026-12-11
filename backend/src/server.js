import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { initDatabase, isPostgres } from './db/database.js';
import { uploadsDir, useSupabaseStorage } from './middleware/upload.js';
import publicRoutes from './routes/public.js';
import authRoutes from './routes/auth.js';
import adminRoutes from './routes/admin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDistDir = path.resolve(__dirname, '../../frontend/dist');

await initDatabase();

const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'WAnTeD SHOP Backend API',
    database: isPostgres ? 'supabase-postgres' : 'sqlite-local',
    storage: useSupabaseStorage ? 'supabase-storage' : 'local-disk'
  });
});

app.use('/api/public', publicRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);

// Serve built Frontend in production if frontend/dist exists
if (fs.existsSync(frontendDistDir)) {
  app.use(express.static(frontendDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      return next();
    }
    return res.sendFile(path.join(frontendDistDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('[Server Error]', err);
  res.status(500).json({ error: 'เกิดข้อผิดพลาดภายในระบบ' });
});

app.listen(PORT, () => {
  console.log(`WAnTeD SHOP Server running on http://localhost:${PORT}`);
});
