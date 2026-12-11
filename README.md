# WAnTeD SHOP — เว็บไซต์แค็ตตาล็อกร้านเกม + ระบบจัดการหลังบ้าน

แยกโครงสร้าง `backend/` และ `frontend/` อย่างชัดเจน ไม่มีระบบชำระเงินออนไลน์ (ลูกค้ากด "ทักแชทซื้อ" เพื่อติดต่อเจ้าของร้านโดยตรง)

## โครงสร้างโปรเจกต์
- `backend/` — Node.js (v24) + Express REST API + รองรับทั้ง **SQLite (Local)** และ **Supabase (PostgreSQL + Storage)**
- `frontend/` — React + Vite + Tailwind CSS + 5 ธีมสี + 5 ภาษา (`TH / EN / 中文 / 日本語 / 한국어`) + Admin Panel
- `supabase/schema.sql` — ไฟล์ SQL สำหรับสร้างตาราง + Storage Bucket บน Supabase

---

## วิธีเชื่อมต่อ Supabase (ฐานข้อมูล + เก็บรูปถาวร)

1. สร้างโปรเจกต์ใหม่บน [supabase.com](https://supabase.com)
2. เปิด **SQL Editor** ใน Supabase แล้วคัดลอกโค้ดทั้งหมดจากไฟล์ `supabase/schema.sql` ไปวางแล้วกด **Run** (จะสร้างตารางทั้งหมด + Bucket `wanted-uploads` ให้อัตโนมัติ)
3. นำค่าจาก **Project Settings** มาใส่ใน `backend/.env` (หรือใน Environment Variables ของ Render/Railway):
   - `DATABASE_URL` — จาก **Settings → Database → Connection string (URI)** *(แนะนำใช้ Pooler พอร์ต 6543)*
   - `SUPABASE_URL` — จาก **Settings → API → Project URL**
   - `SUPABASE_SERVICE_ROLE_KEY` — จาก **Settings → API → service_role secret**
   - `SUPABASE_STORAGE_BUCKET=wanted-uploads`
4. เมื่อเปิดเซิร์ฟเวอร์ครั้งแรก ระบบจะสร้างข้อมูลเริ่มต้น (บัญชีแอดมิน `admin`/`admin1234`, เกม 16 เกม, 6 หมวดหมู่, ยอดขายเดโม่ 7 วัน) ลงใน Supabase ให้อัตโนมัติ!

---

## วิธีรันพัฒนา (Localhost)

```powershell
# Terminal 1: Backend (Port 4000)
cd backend
npm.cmd install
npm.cmd run dev

# Terminal 2: Frontend (Port 5173)
cd frontend
npm.cmd install
npm.cmd run dev -- --host
```

- **หน้าร้าน:** `http://localhost:5173`
- **หลังบ้าน:** `http://localhost:5173/admin` (`admin` / `admin1234`)

## วิธีนำขึ้นออนไลน์ (Render / Railway + Supabase)
1. Push โปรเจกต์ขึ้น GitHub
2. เชื่อมต่อบน **Render.com** (อ่าน `render.yaml` อัตโนมัติ)
3. กรอก `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` ในหน้า Environment ของ Render แล้วกด Deploy ได้เลย!
