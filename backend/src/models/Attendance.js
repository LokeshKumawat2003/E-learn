import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'late', 'excused'], default: 'present' },
  type: { type: String, enum: ['student', 'teacher'], required: true },
  notes: { type: String },
}, { timestamps: true });

export default mongoose.model('Attendance', attendanceSchema);
