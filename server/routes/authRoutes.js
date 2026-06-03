import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import User from '../models/User.js';
import SystemConfig from '../models/SystemConfig.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'airpass-secret-key';

// ===== REGISTER =====
router.post('/register', async (req, res) => {
  try {
    let { email, password, name, role, phone, dob, avatar_url } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' });
    }

    email = email.toLowerCase().trim();

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ error: 'Email đã tồn tại' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
      name,
      role: role || 'user',
      phone,
      dob,
      avatar_url
    });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

   res.status(201).json({
  token,
  user: {
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone,
    dob: user.dob,
    avatar_url: user.avatar_url
  }
});

  } catch (err) {
    console.error('[REGISTER ERROR]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ===== LOGIN =====
router.post('/login', async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Thiếu email hoặc password' });
    }

    email = email.toLowerCase().trim();

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu' });
    }

    // check trạng thái tài khoản
    if (user.status === 'inactive') {
      return res.status(403).json({ error: 'Tài khoản đã bị khóa' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Sai tài khoản hoặc mật khẩu' });
    }

    const token = jwt.sign(
      { id: user._id, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
  token,
  user: {
    id: user._id,
    email: user.email,
    name: user.name,
    role: user.role,
    phone: user.phone,
    dob: user.dob,
    avatar_url: user.avatar_url
  }
});

  } catch (err) {
    console.error('[LOGIN ERROR]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ===== CHECK EMAIL =====
router.post('/check-email', async (req, res) => {
  try {
    let { email } = req.body;
    email = email.toLowerCase().trim();

    const user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ error: 'Email đã được sử dụng' });
    }

    res.json({ available: true });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ===== FORGOT PASSWORD =====
router.post('/forgot-password', async (req, res) => {
  try {

    let { email, newPassword } = req.body;

    if (!email) {
      return res.status(400).json({
        error: 'Thiếu email'
      });
    }

    email = email.toLowerCase().trim();

    const user = await User.findOne({ email });

    // ===== STEP 1: CHECK EMAIL =====
    if (!newPassword) {

      if (!user) {
        return res.status(404).json({
          error: 'Email không tồn tại'
        });
      }

      return res.json({
        exists: true,
        message: 'Email hợp lệ'
      });
    }

    // ===== STEP 2: RESET PASSWORD =====
    if (!user) {
      return res.status(404).json({
        error: 'Email không tồn tại'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    await user.save();

    res.json({
      success: true,
      message: 'Đổi mật khẩu thành công'
    });

  } catch (err) {

    console.error('[FORGOT PASSWORD ERROR]', err);

    res.status(500).json({
      error: 'Server error'
    });

  }
}); 

// ===== PROFILE =====
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, phone, dob, avatar_url } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, dob, avatar_url },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (err) {
    console.error('[PROFILE ERROR]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ===== CHANGE PASSWORD =====
router.put('/change-password', authenticateToken, async (req, res) => {
  try {

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(
      req.user.id
    ).select('+password');

    if (!user) {
      return res.status(404).json({
        error: 'Không tìm thấy tài khoản'
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        error: 'Mật khẩu hiện tại không đúng'
      });
    }

    user.password = await bcrypt.hash(
      newPassword,
      10
    );

    await user.save();

    res.json({
      message: 'Đổi mật khẩu thành công'
    });

  } catch (err) {

    console.error(err);

    res.status(500).json({
      error: 'Server error'
    });
  }
});

// ===== MAINTENANCE =====
router.get('/maintenance', async (req, res) => {
  try {
    const config = await SystemConfig.findOne({ key: 'maintenance_mode' });

    res.json({
      maintenance: config ? config.value === 'true' : false
    });
  } catch (err) {
    console.error('[MAINTENANCE ERROR]', err);
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;