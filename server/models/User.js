// server/models/User.js

import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: { 
    type: String, 
    unique: true, 
    required: true,
    lowercase: true,
    trim: true
  },

  password: { 
    type: String, 
    required: true 
  },

  name: { 
    type: String, 
    required: true,
    trim: true 
  },

  phone: { 
    type: String 
  },

  dob: { 
    type: Date 
  },

  avatar_url: { 
    type: String 
  },

  role: { 
    type: String, 
    enum: ['user', 'admin'], 
    default: 'user' 
  },

  status: { 
    type: String, 
    enum: ['active', 'inactive'], 
    default: 'active' 
  },

  // ===== RESET PASSWORD =====

  resetPasswordToken: {
    type: String
  },

  resetPasswordExpire: {
    type: Date
  }

}, { 
  timestamps: true 
});

export default mongoose.model('User', userSchema);