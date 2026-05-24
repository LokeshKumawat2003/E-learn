import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  admissionDate: { type: Date, default: Date.now },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  batch: { type: String },
  studentType: { type: String, enum: ['regular', 'scholarship', 'special'], default: 'regular' },
  feeStatus: { type: String, enum: ['paid', 'partial', 'due'], default: 'due' },
  blocked: { type: Boolean, default: false },
  documents: { type: Object, default: {} },
  notes: { type: String },
}, { timestamps: true });

export default mongoose.model('Student', studentSchema);
