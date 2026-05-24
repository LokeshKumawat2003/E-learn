import mongoose from 'mongoose';

const feePaymentSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  feePlan: { type: mongoose.Schema.Types.ObjectId, ref: 'FeePlan' },
  amount: { type: Number, required: true },
  paymentDate: { type: Date, default: Date.now },
  paymentMethod: { type: String, enum: ['cash', 'card', 'bank', 'online', 'cheque', 'other'], default: 'cash' },
  status: { type: String, enum: ['paid', 'partial', 'due'], default: 'paid' },
  invoiceNumber: { type: String },
  notes: { type: String },
}, { timestamps: true });

export default mongoose.model('FeePayment', feePaymentSchema);
