import express from 'express';
import Flight from '../models/Flight.js';
import Booking from '../models/Booking.js';

const router = express.Router();

// Get all flights or search
router.get('/', async (req, res) => {
  try {
    const { origin, destination } = req.query;

    let filter = { status: { $ne: 'completed' } };

    if (origin) {
      filter.$or = [
        { origin: { $regex: origin, $options: 'i' } },
        { origin_code: { $regex: origin, $options: 'i' } }
      ];
    }

    if (destination) {
      filter.$and = filter.$and || [];
      filter.$and.push({
        $or: [
          { destination: { $regex: destination, $options: 'i' } },
          { destination_code: { $regex: destination, $options: 'i' } }
        ]
      });
    }

    const flights = await Flight.find(filter).sort({ departure_time: -1 });

    res.json(flights);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch flights' });
  }
});

// Hot deals
router.get('/hot-deals', async (req, res) => {
  try {
    const flights = await Flight.find({
      status: { $ne: 'completed' },
      available_seats: { $gt: 0 }
    })
      .sort({ price_economy: 1 })
      .limit(6);

    res.json(flights);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch hot deals' });
  }
});

// Get flight detail
router.get('/:id', async (req, res) => {
  try {
    const flight = await Flight.findById(req.params.id);
    if (!flight) return res.status(404).json({ error: 'Flight not found' });

    const bookings = await Booking.find({
      flight_id: flight._id,
      status: { $ne: 'cancelled' }
    });

    const bookedSeats = bookings.map(b => b.seat_number);

    res.json({
      ...flight.toObject(),
      booked_seats: bookedSeats
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch flight' });
  }
});

export default router;