import express from 'express';
import Flight from '../models/Flight.js';

const router = express.Router();

// =========================
// CITY MAP (PRO VERSION)
// =========================
const CITY_MAP = {
  'ha noi': { city: 'Hà Nội', code: 'HAN' },
  'hanoi': { city: 'Hà Nội', code: 'HAN' },
  'hn': { city: 'Hà Nội', code: 'HAN' },

  'da nang': { city: 'Đà Nẵng', code: 'DAD' },
  'danang': { city: 'Đà Nẵng', code: 'DAD' },

  'ho chi minh': { city: 'Hồ Chí Minh', code: 'SGN' },
  'sai gon': { city: 'Hồ Chí Minh', code: 'SGN' },
};

// =========================
// NORMALIZE TEXT
// =========================
function normalize(text = '') {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .trim();
}

// =========================
// EXTRACT CITY (SMART)
// =========================
function extractCities(text) {
  const t = normalize(text);

  let origin = null;
  let destination = null;

  // detect "từ ... đến ..."
  const match = t.match(/t(u|u)\s+(.+?)\s+den\s+(.+)/);

  if (match) {
    const fromText = normalize(match[2]);
    const toText = normalize(match[3]);

    for (const key in CITY_MAP) {
      if (fromText.includes(key)) origin = CITY_MAP[key];
      if (toText.includes(key)) destination = CITY_MAP[key];
    }
  }

  // detect single city
  for (const key in CITY_MAP) {
    if (t.includes(key)) {
      const city = CITY_MAP[key];

      // nếu có keyword đi/đến → ưu tiên destination
      if (
        t.includes('di ' + key) ||
        t.includes('toi ' + key) ||
        t.includes('den ' + key)
      ) {
        destination = city;
      }

      // nếu có "tu" → origin
      if (t.includes('tu ' + key)) {
        origin = city;
      }

      // fallback: chưa có gì thì gán destination
      if (!origin && !destination) {
        destination = city;
      }
    }
  }

  return { origin, destination };
}

// =========================
// ROUTE CHAT
// =========================
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    const { origin, destination } = extractCities(message);

    let flights = [];

    // =========================
    // CASE 1: origin + destination
    // =========================
    if (origin && destination) {
      flights = await Flight.find({
        origin_city: origin.city,
        destination_city: destination.city,
      }).limit(10);
    }

    // =========================
    // CASE 2: only origin
    // =========================
    else if (origin) {
      flights = await Flight.find({
        $or: [
          { origin_city: origin.city },
          { origin_code: origin.code },
        ],
      }).limit(10);
    }

    // =========================
    // CASE 3: only destination
    // =========================
    else if (destination) {
      flights = await Flight.find({
        $or: [
          { destination_city: destination.city },
          { destination_code: destination.code },
        ],
      }).limit(10);
    }

    // =========================
    // CASE 4: fallback search
    // =========================
    else {
      const norm = normalize(message);

      flights = await Flight.find({
        $or: [
          { origin_city: { $regex: norm, $options: 'i' } },
          { destination_city: { $regex: norm, $options: 'i' } },
          { origin_code: norm.toUpperCase() },
          { destination_code: norm.toUpperCase() },
        ],
      }).limit(10);
    }

    // =========================
    // RESPONSE
    // =========================
    if (!flights.length) {
      return res.json({
        answer:
          '😢 Không tìm thấy chuyến bay phù hợp. Bạn thử nhập: Hà Nội, Đà Nẵng hoặc Sài Gòn nhé ✈️',
        flights: [],
      });
    }

    return res.json({
      answer: '✈️ Mình tìm thấy các chuyến bay phù hợp:',
      flights,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      answer: 'Server error',
      flights: [],
    });
  }
});

export default router;