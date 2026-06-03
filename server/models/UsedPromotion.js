import mongoose from 'mongoose';

const usedPromotionSchema =
  new mongoose.Schema(
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },

      promotion: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Promotion',
        required: true
      }
    },
    {
      timestamps: true
    }
  );

const UsedPromotion = mongoose.model(
  'UsedPromotion',
  usedPromotionSchema
);

export default UsedPromotion;