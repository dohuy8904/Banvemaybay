import express from 'express';
import { authenticateToken } from '../middlewares/auth.js';

import Booking from '../models/Booking.js';
import Review from '../models/Review.js';
import User from '../models/User.js';

const router = express.Router();

// Submit review
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body;
    const userId = req.user.id;

    if (!bookingId || !rating) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check booking
    const booking = await Booking.findOne({
      _id: bookingId,
      user_id: userId
    });

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({
        error: 'You can only review completed flights'
      });
    }

    // Check already reviewed
    const existingReview = await Review.findOne({
      flight_id: booking.flight_id,
      user_id: userId
    });

    if (existingReview) {
      return res.status(400).json({
        error: 'You have already reviewed this flight'
      });
    }

    // Create review
    await Review.create({
      user_id: userId,
      flight_id: booking.flight_id,
      rating,
      comment
    });

    res.status(201).json({
      message: 'Review submitted successfully'
    });

  } catch (e) {
    console.error('Review submission error:', e);
    res.status(500).json({ error: 'Failed to submit review' });
  }
});

// Get reviews (homepage)
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('user_id', 'name avatar_url');

    // Format lại cho giống frontend cũ
    const formatted = reviews.map(r => ({
      _id: r._id,
      rating: r.rating,
      comment: r.comment,
      created_at: r.createdAt,
      user_name: r.user_id?.name,
      user_avatar: r.user_id?.avatar_url
    }));

    res.json(formatted);

  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

export default router;