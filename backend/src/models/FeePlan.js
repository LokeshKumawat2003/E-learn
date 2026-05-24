import mongoose from 'mongoose';

const feePlanSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  batch: { type: String },
  name: { type: String, required: true },
  amount: { type: Number, required: true },
  installmentCount: { type: Number, default: 1 },
  dueDate: { type: Date },
  discountRules: { type: Object, default: {} },
  scholarshipAllowed: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('FeePlan', feePlanSchema);
