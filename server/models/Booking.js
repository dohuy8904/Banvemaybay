// server/models/Booking.js
import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  flight_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight' },
  passenger_name: String,
  passenger_id: String,
  seat_number: String,
  ticket_class: { type: String, enum: ['economy','business'] },
status: { 
  type: String, 
  enum: [
    'holding',
    'pending',
    'confirmed',
    'cancelled',
    'completed'
  ], 
  default: 'holding'
},
  total_price: Number,
  price: Number,
  cancellation_reason: String,
  additional_services: [String],
  expired_at: Date,
}, { timestamps: true });

export default mongoose.model('Booking', bookingSchema);