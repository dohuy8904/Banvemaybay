// server/models/Flight.js
import mongoose from 'mongoose';

const flightSchema = new mongoose.Schema({
  origin: String,
  origin_code: String,
  destination: String,
  destination_code: String,
  departure_time: Date,
  arrival_time: Date,
  price_economy: Number,
  price_business: Number,
  available_seats: Number,

  // ✅ THÊM 2 FIELD NÀY
  holding_seats: {
    type: [String],
    default: []
  },
  booked_seats: {
    type: [String],
    default: []
  },

  airline_name: String,
  flight_number: String,
  image_url: String,
  status: {
    type: String,
    enum: ['scheduled','completed','cancelled'],
    default: 'scheduled'
  }
}, { timestamps: true });

export default mongoose.model('Flight', flightSchema);