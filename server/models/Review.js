import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  flight_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Flight' },
  rating: Number,
  comment: String
}, { timestamps: true });

export default mongoose.model('Review', reviewSchema);