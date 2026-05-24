import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  subjects: [{ type: String }],
  salaryRule: { type: mongoose.Schema.Types.ObjectId, ref: 'SalaryRule' },
  joiningDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['active', 'inactive', 'on-leave'], default: 'active' },
  attendanceCount: { type: Number, default: 0 },
  classesHandled: { type: Number, default: 0 },
  notes: { type: String },
}, { timestamps: true });

export default mongoose.model('Teacher', teacherSchema);
