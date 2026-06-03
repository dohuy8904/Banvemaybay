import express from 'express';
import { authenticateToken } from '../middlewares/auth.js';
import { broadcast } from '../socket.js';

import Booking from '../models/Booking.js';
import Flight from '../models/Flight.js';

const router = express.Router();


// ================= CREATE BOOKING (HOLD SEAT) =================
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      flightId,
      passengerName,
      passengerId,
      seatNumber,
      ticketClass,
      additionalServices
    } = req.body;

    if (!flightId || !seatNumber) {
      return res.status(400).json({ error: 'Missing data' });
    }

    const flight = await Flight.findById(flightId);

    if (!flight) {
      return res.status(400).json({ error: 'Flight not found' });
    }

    // đảm bảo không undefined
    flight.holding_seats = flight.holding_seats || [];
    flight.booked_seats = flight.booked_seats || [];

    // ================= CLEAN GHẾ HẾT HẠN =================
    const expired = await Booking.find({
      flight_id: flightId,
      status: { $in: ['holding', 'pending'] },
      expired_at: { $lt: new Date() }
    });

    for (const b of expired) {
      flight.holding_seats = flight.holding_seats.filter(
        s => s !== b.seat_number
      );
      b.status = 'cancelled';
      await b.save();
    }

    await flight.save();

    broadcast({
  type: 'SEATS_UPDATED',
  flightId: flight._id,
  booked_seats: flight.booked_seats,
  holding_seats: flight.holding_seats
});

    // ================= CHECK GHẾ =================
    if (flight.booked_seats.includes(seatNumber)) {
      return res.status(400).json({ error: 'Seat already booked' });
    }

    const existing = await Booking.findOne({
      flight_id: flightId,
      seat_number: seatNumber,
      status: 'holding',
      user_id: req.user.id
    });

    if (
      flight.holding_seats.includes(seatNumber) &&
      !existing
    ) {
      return res.status(400).json({ error: 'Seat is being held' });
    }

    // ================= HOLD GHẾ =================
    if (!flight.holding_seats.includes(seatNumber)) {
      flight.holding_seats.push(seatNumber);
      await flight.save();
    }

    let price =
      ticketClass === 'business'
        ? flight.price_business
        : flight.price_economy;

    const booking = await Booking.create({
      user_id: req.user.id,
      flight_id: flightId,
      passenger_name: passengerName,
      passenger_id: passengerId,
      seat_number: seatNumber,
      ticket_class: ticketClass,
      price,
      total_price: price,
      status: 'holding',
      expired_at: new Date(Date.now() + 15 * 60 * 1000),
      additional_services: additionalServices || []
    });

    broadcast({
  type: 'SEATS_UPDATED',
  flightId: flight._id,
  booked_seats: flight.booked_seats,
  holding_seats: flight.holding_seats
});

    res.status(201).json(booking);

  } catch (err) {
    console.error("CREATE BOOKING ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// ================= CONFIRM PAYMENT =================
router.post('/:id/confirm', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const flight = await Flight.findById(booking.flight_id);

    if (!flight) {
      return res.status(404).json({ error: 'Flight not found' });
    }

    flight.holding_seats = flight.holding_seats || [];
    flight.booked_seats = flight.booked_seats || [];

    if (
  booking.status !== 'holding' &&
  booking.status !== 'pending'
) {
  return res.status(400).json({ error: 'Invalid state' });
}

    if (booking.expired_at && booking.expired_at < new Date()) {
      return res.status(400).json({ error: 'Booking expired' });
    }

    // chuyển ghế
    flight.holding_seats = flight.holding_seats.filter(
      s => s !== booking.seat_number
    );

    if (!flight.booked_seats.includes(booking.seat_number)) {
      if (flight.available_seats <= 0) {
        return res.status(400).json({ error: 'No seats left' });
      }

      flight.booked_seats.push(booking.seat_number);
      flight.available_seats -= 1;
    }

    await flight.save();

    booking.status = 'confirmed';
    await booking.save();

    broadcast({
  type: 'SEATS_UPDATED',
  flightId: flight._id,
  booked_seats: flight.booked_seats,
  holding_seats: flight.holding_seats
});

    res.json({ message: 'Confirmed' });

  } catch (err) {
    console.error("CONFIRM ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// ================= AUTO CLEAN EXPIRED =================
router.post('/cleanup', async (req, res) => {
  try {
    const expiredBookings = await Booking.find({
      status: { $in: ['holding', 'pending'] },
      expired_at: { $lt: new Date() }
    });

    for (const b of expiredBookings) {
      const flight = await Flight.findById(b.flight_id);

      if (flight) {
        flight.holding_seats = (flight.holding_seats || []).filter(
          s => s !== b.seat_number
        );
        await flight.save();
      }

      b.status = 'cancelled';
      await b.save();
    }

    res.json({ cleaned: expiredBookings.length });

  } catch (err) {
    console.error("CLEANUP ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// ================= CANCEL =================
router.post('/:id/cancel', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ error: 'Not found' });
    }

    const flight = await Flight.findById(booking.flight_id);

    const wasConfirmed = booking.status === 'confirmed';

    booking.status = 'cancelled';
    await booking.save();

    if (flight) {
      flight.holding_seats = (flight.holding_seats || []).filter(
        s => s !== booking.seat_number
      );

      flight.booked_seats = (flight.booked_seats || []).filter(
        s => s !== booking.seat_number
      );

      if (wasConfirmed) {
        flight.available_seats += 1;
      }

      await flight.save();
    }

    broadcast({
  type: 'SEATS_UPDATED',
  flightId: flight._id,
  booked_seats: flight.booked_seats,
  holding_seats: flight.holding_seats
});

    res.json({ message: 'Cancelled' });

  } catch (err) {
    console.error("CANCEL ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// ================= CHECKOUT (CREATE + CONFIRM ALL) =================
router.post('/checkout', authenticateToken, async (req, res) => {
  try {
    const { items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'No items' });
    }

    const createdBookings = [];

    for (const item of items) {
      const {
        flightId,
        passengerName,
        passengerId,
        seatNumber,
        ticketClass,
        additionalServices
      } = item;

      const flight = await Flight.findById(flightId);

      if (!flight) {
        return res.status(400).json({ error: 'Flight not found' });
      }

      flight.holding_seats = flight.holding_seats || [];
      flight.booked_seats = flight.booked_seats || [];

      // ❗ tránh tạo trùng
      const existing = await Booking.findOne({
        flight_id: flightId,
        seat_number: seatNumber,
        user_id: req.user.id,
        status: { $in: ['holding','confirmed'] }
      });

      if (existing) {
        createdBookings.push(existing);
        continue;
      }

      // ❗ check ghế
      if (
        flight.booked_seats.includes(seatNumber) ||
        flight.holding_seats.includes(seatNumber)
      ) {
        return res.status(400).json({
          error: `Seat ${seatNumber} not available`
        });
      }

      if (flight.available_seats <= 0) {
        return res.status(400).json({ error: 'No seats left' });
      }

      // giữ ghế
      flight.holding_seats.push(seatNumber);

      let price =
        ticketClass === 'business'
          ? flight.price_business
          : flight.price_economy;

      const booking = new Booking({
        user_id: req.user.id,
        flight_id: flightId,
        passenger_name: passengerName,
        passenger_id: passengerId,
        seat_number: seatNumber,
        ticket_class: ticketClass,
        price,
        total_price: price,
        status: 'holding',
        additional_services: additionalServices || []
      });

      await booking.save();

      // ❗ KHÔNG confirm ngay nữa

// giữ ghế thôi (đã push ở trên rồi)
booking.status = 'pending';
booking.expired_at = null;

// set thời gian hết hạn (giống create booking)
booking.expired_at = new Date(Date.now() + 15 * 60 * 1000);

await booking.save();
await flight.save();

      createdBookings.push(booking);
    }

    res.json({
      message: 'Checkout success',
      bookings: createdBookings
    });

  } catch (err) {
    console.error("CHECKOUT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// ================= COMPLETE BOOKING =================
router.post('/:id/complete', authenticateToken, async (req, res) => {
  try {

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

// ================= GET MY BOOKINGS =================
router.get('/', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.find({
      user_id: req.user.id
    }).populate('flight_id');

    const formatted = bookings.map(b => ({
      id: b._id,
      status: b.status,
      total_price: b.total_price,
      seat_number: b.seat_number,
      ticket_class: b.ticket_class,

      passenger_name: b.passenger_name,
      passenger_id: b.passenger_id,

      airline_name: b.flight_id?.airline_name,
      flight_number: b.flight_id?.flight_number,

      origin_code: b.flight_id?.origin_code,
      destination_code: b.flight_id?.destination_code,

      departure_time: b.flight_id?.departure_time,
      arrival_time: b.flight_id?.arrival_time,

      additional_services: JSON.stringify(b.additional_services || [])
    }));

    res.json(formatted);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE BOOKING
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        error: 'Không tìm thấy vé'
      });
    }

    // chỉ cho xoá vé của chính user
    if (booking.user_id.toString() !== req.user.id) {
      return res.status(403).json({
        error: 'Không có quyền'
      });
    }

    await booking.deleteOne();

    res.json({
      message: 'Đã xoá vé'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({
      error: 'Server error'
    });
  }
});

export default router;