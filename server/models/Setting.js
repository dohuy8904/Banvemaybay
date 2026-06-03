import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      default: 'system',
      unique: true,
    },

    app_name: {
      type: String,
      default: 'AirPass',
    },

    contact_email: {
      type: String,
      default: 'support@airpass.vn',
    },

    service_fee: {
      type: Number,
      default: 5,
    },

    maintenance_mode: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Setting', settingSchema);