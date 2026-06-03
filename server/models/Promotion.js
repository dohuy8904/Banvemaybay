import mongoose from 'mongoose';

const promotionSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true
    },

    discount_percent: {
      type: Number,
      required: true
    },

    expiry_date: {
      type: Date,
      required: true
    },

    active: {
      type: Boolean,
      default: true
    },

    // user đã dùng mã
    used_by: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ]
  },
  {
    timestamps: true
  }
);

const Promotion = mongoose.model(
  'Promotion',
  promotionSchema
);

export default Promotion;