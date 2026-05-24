import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  name: { type: String, required: true },
  code: { type: String, required: true },
  description: { type: String },
  duration: { type: String },
  feeAmount: { type: Number, default: 0 },
  batches: [{ name: String, startDate: Date, endDate: Date }],
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
