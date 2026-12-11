import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from '../db/database.js';
import { getJwtSecret, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (!username || !password) {
      return res.status(400).json({ error: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
    }

    const admin = await db.get(
      'SELECT id, username, password_hash FROM admins WHERE LOWER(username) = LOWER(?)',
      String(username).trim()
    );

    if (!admin || !bcrypt.compareSync(String(password), admin.password_hash)) {
      return res.status(401).json({ error: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      admin: { id: admin.id, username: admin.username }
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/me', requireAdmin, async (req, res, next) => {
  try {
    const admin = await db.get(
      'SELECT id, username, created_at FROM admins WHERE id = ?',
      req.admin.id
    );

    if (!admin) {
      return res.status(404).json({ error: 'ไม่พบบัญชีผู้ใช้' });
    }

    return res.json({ admin });
  } catch (err) {
    return next(err);
  }
});

router.put('/credentials', requireAdmin, async (req, res, next) => {
  try {
    const { currentPassword, newUsername, newPassword } = req.body || {};

    if (!currentPassword) {
      return res.status(400).json({ error: 'กรุณากรอกรหัสผ่านปัจจุบันเพื่อยืนยัน' });
    }

    const admin = await db.get(
      'SELECT id, username, password_hash FROM admins WHERE id = ?',
      req.admin.id
    );

    if (!admin || !bcrypt.compareSync(String(currentPassword), admin.password_hash)) {
      return res.status(400).json({ error: 'รหัสผ่านปัจจุบันไม่ถูกต้อง' });
    }

    const updatedUsername = newUsername ? String(newUsername).trim() : admin.username;
    if (updatedUsername.length < 3) {
      return res.status(400).json({ error: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร' });
    }

    let updatedHash = admin.password_hash;
    if (newPassword) {
      if (String(newPassword).length < 6) {
        return res.status(400).json({ error: 'รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร' });
      }
      updatedHash = bcrypt.hashSync(String(newPassword), 10);
    }

    try {
      await db.run(
        'UPDATE admins SET username = ?, password_hash = ? WHERE id = ?',
        updatedUsername,
        updatedHash,
        admin.id
      );
    } catch (err) {
      if (String(err.message).toLowerCase().includes('unique') || err.code === '23505') {
        return res.status(409).json({ error: 'ชื่อผู้ใช้นี้มีอยู่แล้ว' });
      }
      throw err;
    }

    const token = jwt.sign(
      { id: admin.id, username: updatedUsername },
      getJwtSecret(),
      { expiresIn: '7d' }
    );

    return res.json({
      message: 'อัปเดตข้อมูลบัญชีแอดมินเรียบร้อยแล้ว',
      token,
      admin: { id: admin.id, username: updatedUsername }
    });
  } catch (err) {
    return next(err);
  }
});

export default router;
