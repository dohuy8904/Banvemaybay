import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const JWT_SECRET = process.env.JWT_SECRET || 'airpass-secret-key';

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.sendStatus(401);

    const decoded = jwt.verify(token, JWT_SECRET);

    // ✅ Lấy user từ MongoDB
    const user = await User.findById(decoded.id).select('_id name email role phone dob avatar_url');

    if (!user) {
      return res.status(401).json({ error: 'User session invalid' });
    }

   req.user = {
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  dob: user.dob,
  avatar_url: user.avatar_url
};

    next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.sendStatus(401);
  }
};

export const isAdmin = (req, res, next) => {
  console.log('Checking admin:', req.user?.email, req.user?.role);

  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ error: 'Admin access required' });
  }
};