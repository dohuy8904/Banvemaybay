import express from 'express';
import { authenticateToken, isAdmin } from '../middlewares/auth.js';
import { broadcast } from '../socket.js';

import User from '../models/User.js';
import Flight from '../models/Flight.js';
import Booking from '../models/Booking.js';
import Promotion from '../models/Promotion.js';
import Setting from '../models/Setting.js';

const router = express.Router();

// ====================== STATS ======================
router.get('/stats', authenticateToken, isAdmin, async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalBookings = await Booking.countDocuments();

    const revenueAgg = await Booking.aggregate([
      {
        $match: { status: { $in: ['confirmed', 'completed'] } }
      },
      {
        $group: { _id: null, total: { $sum: "$price" } }
      }
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;

    const activeFlights = await Flight.countDocuments({
      status: { $ne: 'completed' }
    });

    res.json({
      totalUsers,
      totalBookings,
      totalRevenue,
      activeFlights
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

// ====================== USERS ======================
router.get('/users', authenticateToken, isAdmin, async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// DELETE USER
router.delete('/users/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    broadcast({ type: 'USER_DELETED', userId: req.params.id });
    res.json({ message: 'Deleted' });
  } catch {
    res.status(500).json({ error: 'Delete failed' });
  }
});

// UPDATE STATUS
router.put('/users/:id/status', authenticateToken, isAdmin, async (req, res) => {
  const { status } = req.body;
  try {
    await User.findByIdAndUpdate(req.params.id, { status });
    broadcast({ type: 'USER_STATUS_UPDATED', userId: req.params.id, status });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Update failed' });
  }
});

// ====================== FLIGHTS ======================
router.get('/flights', authenticateToken, isAdmin, async (req, res) => {
  try {

    const flights = await Flight.find().sort({ departure_time: -1 });

    const formattedFlights = await Promise.all(
      flights.map(async (flight) => {

        const confirmedBookings = await Booking.find({
          flight_id: flight._id,
          status: { $in: ['confirmed', 'completed'] }
        });

        const revenue = confirmedBookings.reduce(
          (sum, b) => sum + (b.total_price || 0),
          0
        );

        const passengers = confirmedBookings.length;

        return {
          ...flight.toObject(),

          revenue,
          passengers,
          total_bookings: passengers
        };
      })
    );

    res.json(formattedFlights);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch flights' });
  }
});

// COMPLETE FLIGHT
router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {

    if (!req.params.id || req.params.id === 'undefined') {
      return res.status(400).json({
        error: 'Booking id invalid'
      });
    }

    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        error: 'Không tìm thấy booking'
      });
    }

    booking.status = 'completed';

    await booking.save();

    broadcast({
      type: 'BOOKING_COMPLETED',
      bookingId: booking._id
    });

    res.json({
      message: 'Đã hoàn thành chuyến bay',
      booking
    });

  } catch (err) {

    console.error('COMPLETE ERROR:', err);

    res.status(500).json({
      error: 'Server error'
    });
  }
});
// ADD FLIGHT
router.post(
  '/flights',
  authenticateToken,
  isAdmin,
  async (req, res) => {

    try {

      const newFlight = await Flight.create({
        airline_name: req.body.airline_name,
        flight_number: req.body.flight_number,

        origin: req.body.origin,
        destination: req.body.destination,

        origin_code: req.body.origin_code,
        destination_code: req.body.destination_code,

        departure_time: req.body.departure_time,
        arrival_time: req.body.arrival_time,

        base_price: req.body.base_price,

        total_seats: req.body.total_seats,

        status: req.body.status || 'scheduled'
      });

      res.status(201).json({
        success: true,
        flight: newFlight
      });

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error: 'Failed to add flight'
      });
    }
  }
);

router.put(
  '/flights/:id',
  authenticateToken,
  isAdmin,
  async (req, res) => {

    try {

      const updatedFlight =
        await Flight.findByIdAndUpdate(
          req.params.id,
          req.body,
          { new: true }
        );

      res.json(updatedFlight);

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error: 'Failed to update flight'
      });
    }
  }
);

router.delete(
  '/flights/:id',
  authenticateToken,
  isAdmin,
  async (req, res) => {

    try {

      await Flight.findByIdAndDelete(
        req.params.id
      );

      res.json({
        success: true
      });

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error: 'Failed to delete flight'
      });
    }
  }
);

// ====================== BOOKINGS ======================
router.get('/bookings', authenticateToken, isAdmin, async (req, res) => {
  try {

    const bookings = await Booking.find()
      .populate('user_id', 'name email')
      .populate('flight_id')
      .sort({ createdAt: -1 });

    const formatted = bookings.map(b => ({

      _id: b._id,

      status: b.status,
      total_price: b.total_price,
      ticket_class: b.ticket_class,

      passenger_name: b.passenger_name,
      passenger_id: b.passenger_id,
      seat_number: b.seat_number,

      createdAt: b.createdAt,

      user: {
        name: b.user_id?.name,
        email: b.user_id?.email
      },

      flight: b.flight_id ? {
        _id: b.flight_id._id,

        airline_name: b.flight_id.airline_name,
        flight_number: b.flight_id.flight_number,

        origin: b.flight_id.origin,
        destination: b.flight_id.destination,

        origin_code: b.flight_id.origin_code,
        destination_code: b.flight_id.destination_code,

        departure_time: b.flight_id.departure_time,
        arrival_time: b.flight_id.arrival_time,

        status: b.flight_id.status
      } : null

    }));

    res.json(formatted);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// ====================== PROMOTIONS ======================
router.get('/promotions', authenticateToken, isAdmin, async (req, res) => {
  const promos = await Promotion.find().sort({ expiry_date: -1 });
  res.json(promos);
});

router.post('/promotions', authenticateToken, isAdmin, async (req, res) => {
  try {
    const promo = await Promotion.create(req.body);
    res.status(201).json(promo);
  } catch {
    res.status(400).json({ error: 'Create failed' });
  }
});

router.put('/promotions/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    await Promotion.findByIdAndUpdate(req.params.id, req.body);
    res.json({ success: true });
  } catch {
    res.status(400).json({ error: 'Update failed' });
  }
});

router.delete('/promotions/:id', authenticateToken, isAdmin, async (req, res) => {
  try {
    await Promotion.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Delete failed' });
  }
});

// ====================== RECENT BOOKINGS ======================
router.get(
  '/recent-bookings',
  authenticateToken,
  isAdmin,
  async (req, res) => {
    try {

      const bookings = await Booking.find()
        .populate('user_id', 'name email')
        .populate('flight_id')
        .sort({ createdAt: -1 })
        .limit(5);

      const formatted = bookings.map(b => ({

        _id: b._id,

        user_name:
          b.user_id?.name || 'Unknown',

        user_email:
          b.user_id?.email || 'No Email',

        flight_number:
          b.flight_id?.flight_number || 'N/A',

        airline_name:
          b.flight_id?.airline_name || 'Unknown',

        price:
          b.total_price || 0,

        status:
          b.status,

        createdAt:
          b.createdAt

      }));

      res.json(formatted);

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error:
          'Failed to fetch recent bookings'
      });

    }
  }
);
// ====================== REVENUE CHART ======================
router.get('/revenue-chart', authenticateToken, isAdmin, async (req, res) => {
  try {
    const data = await Booking.aggregate([
      {
        $match: { status: { $in: ['confirmed', 'completed'] } }
      },
      {
        $group: {
          _id: { $dayOfMonth: "$createdAt" },
          revenue: { $sum: "$price" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(
      data.map(d => ({
        name: `Day ${d._id}`,
        revenue: d.revenue
      }))
    );
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch revenue chart' });
  }
});
router.get('/logs', authenticateToken, isAdmin, async (req, res) => {
  try {
    const logs = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('user_id', 'name email')
      .populate('flight_id');

    res.json(
      logs.map((l) => ({
        _id: l._id,

        user_name: l.user_id?.name || 'Unknown',

        user_email: l.user_id?.email || 'No email',

        action: 'BOOKING_CREATED',

        details: l.flight_id
          ? `${l.flight_id.origin} → ${l.flight_id.destination}`
          : 'No flight',

        createdAt: l.createdAt,
      }))
    );
  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: 'Failed to fetch logs',
    });
  }
});
// ====================== SETTINGS ======================
router.get(
  '/settings',
  authenticateToken,
  isAdmin,
  async (req, res) => {

    try {

      let settings = await Setting.findOne();

      // nếu chưa có thì tạo mặc định
      if (!settings) {

        settings = await Setting.create({
          app_name: 'AirPass',
          contact_email: 'support@airpass.vn',
          service_fee: 0,
          maintenance_mode: false
        });

      }

      res.json(settings);

    } catch (err) {

      console.error(err);

      res.status(500).json({
        error: 'Failed to fetch settings'
      });

    }
  }
);
router.put('/settings', authenticateToken, isAdmin, async (req, res) => {
  try {
    const updated = await Setting.findOneAndUpdate(
      {}, // chỉ 1 document
      {
        $set: {
          app_name: req.body.app_name,
          contact_email: req.body.contact_email,
          service_fee: Number(req.body.service_fee),
          maintenance_mode: Boolean(req.body.maintenance_mode) // 🔥 FIX QUAN TRỌNG
        }
      },
      {
        new: true,
        upsert: true
      }
    );

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;