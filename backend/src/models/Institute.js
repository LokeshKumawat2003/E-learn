import mongoose from 'mongoose';

const instituteSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  address: { type: String },
  contactEmail: { type: String },
  contactPhone: { type: String },
  academicYear: { type: String },
  logoUrl: { type: String },
  settings: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model('Institute', instituteSchema);
