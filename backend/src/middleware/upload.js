import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import multer from 'multer';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const uploadsDir = path.resolve(__dirname, '../../uploads');

const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const SUPABASE_STORAGE_BUCKET = (process.env.SUPABASE_STORAGE_BUCKET || 'wanted-uploads').trim();

export const useSupabaseStorage = Boolean(
  SUPABASE_URL.startsWith('https://') &&
    SUPABASE_URL.includes('.supabase.') &&
    SUPABASE_SERVICE_ROLE_KEY.length > 20
);
const supabaseClient = useSupabaseStorage
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
  : null;

if (!useSupabaseStorage && !fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

function makeSafeFilename(originalname) {
  const ext = path.extname(originalname || '').toLowerCase() || '.jpg';
  const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
  const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  return `img-${unique}${safeExt}`;
}

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('อนุญาตเฉพาะไฟล์รูปภาพ (JPG, PNG, WEBP, GIF) เท่านั้น'));
    }
  }
});

export async function persistUploadedImage(file) {
  const filename = makeSafeFilename(file.originalname);

  if (useSupabaseStorage && supabaseClient) {
    const { error } = await supabaseClient.storage
      .from(SUPABASE_STORAGE_BUCKET)
      .upload(filename, file.buffer, {
        contentType: file.mimetype || 'image/jpeg',
        upsert: false
      });

    if (error) {
      throw new Error(`Supabase Storage upload failed: ${error.message}`);
    }

    const { data } = supabaseClient.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(filename);
    return { url: data.publicUrl, filename };
  }

  // Fallback: save to local disk
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  fs.writeFileSync(path.join(uploadsDir, filename), file.buffer);
  return { url: `/uploads/${filename}`, filename };
}
