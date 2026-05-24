import mongoose from 'mongoose';

const salaryPaymentSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  salaryRule: { type: mongoose.Schema.Types.ObjectId, ref: 'SalaryRule' },
  month: { type: String, required: true },
  amount: { type: Number, required: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  paidAt: { type: Date },
  status: { type: String, enum: ['pending', 'approved', 'paid'], default: 'pending' },
  details: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model('SalaryPayment', salaryPaymentSchema);
