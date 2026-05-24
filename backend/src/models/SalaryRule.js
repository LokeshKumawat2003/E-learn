import mongoose from 'mongoose';

const salaryRuleSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  name: { type: String, required: true },
  type: { type: String, enum: ['fixed', 'hourly', 'perClass', 'mixed'], default: 'fixed' },
  baseAmount: { type: Number, default: 0 },
  hourlyRate: { type: Number, default: 0 },
  perClassRate: { type: Number, default: 0 },
  incentives: { type: Object, default: {} },
  deductions: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model('SalaryRule', salaryRuleSchema);
