import mongoose from 'mongoose';

const systemConfigSchema = new mongoose.Schema({
  key: String,
  value: mongoose.Schema.Types.Mixed // cho phép boolean, string
});

export default mongoose.model('SystemConfig', systemConfigSchema);