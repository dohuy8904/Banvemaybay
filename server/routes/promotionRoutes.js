import express from 'express';

import Promotion from '../models/Promotion.js';
import UsedPromotion from '../models/UsedPromotion.js';
import { authenticateToken } from '../middlewares/auth.js';

const router = express.Router();


// ===============================
// GET ALL ACTIVE PROMOTIONS
// ===============================
router.get('/', async (req, res) => {
  try {
    const promotions = await Promotion.find({
      active: true,
      expiry_date: { $gte: new Date() }
    }).sort({ createdAt: -1 });

    res.json(promotions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});


// ===============================
// GET USED PROMOS OF USER
// ===============================
router.get('/my-used', authenticateToken, async (req, res) => {
  try {
    const used = await UsedPromotion.find({
      user: req.user.id
    });

    const usedIds = used
      .filter(item => item?.promotion)
      .map(item => item.promotion.toString());

    res.json(usedIds);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});


// ===============================
// APPLY PROMOTION
// ===============================
router.post('/apply', authenticateToken, async (req, res) => {
  try {
    const { code, totalPrice } = req.body;

    const price = Number(totalPrice);

    if (!code || !price) {
      return res.status(400).json({
        message: 'Thiếu dữ liệu'
      });
    }

    const promo = await Promotion.findOne({
      code: code.toUpperCase(),
      active: true
    });

    if (!promo) {
      return res.status(404).json({
        message: 'Mã giảm giá không tồn tại'
      });
    }

    // CHECK EXPIRED
    if (new Date(promo.expiry_date) < new Date()) {
      return res.status(400).json({
        message: 'Mã đã hết hạn'
      });
    }

    // CHECK USED
    const alreadyUsed = await UsedPromotion.findOne({
      user: req.user.id,
      promotion: promo._id
    });

    if (alreadyUsed) {
      return res.status(400).json({
        message: 'Bạn đã sử dụng mã này rồi'
      });
    }

    // CALCULATE DISCOUNT
    const discountAmount = (price * promo.discount_percent) / 100;
    const finalPrice = price - discountAmount;

    return res.json({
      success: true,
      code: promo.code,
      discountPercent: promo.discount_percent,
      discountAmount,
      finalPrice
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});


// ===============================
// MARK PROMO AS USED
// ===============================
router.post('/mark-used', authenticateToken, async (req, res) => {
  try {
    const { code } = req.body;

    if (!code) {
      return res.status(400).json({
        message: 'Thiếu mã giảm giá'
      });
    }

    const promo = await Promotion.findOne({
      code: code.toUpperCase()
    });

    if (!promo) {
      return res.status(404).json({
        message: 'Promo không tồn tại'
      });
    }

    const existed = await UsedPromotion.findOne({
      user: req.user.id,
      promotion: promo._id
    });

    if (existed) {
      return res.status(400).json({
        message: 'Mã đã được sử dụng'
      });
    }

    await UsedPromotion.create({
      user: req.user.id,
      promotion: promo._id
    });

    res.json({
      success: true,
      message: 'Đã đánh dấu promo đã dùng'
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server' });
  }
});

export default router;