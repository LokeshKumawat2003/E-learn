import mongoose from 'mongoose';

const marksSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
  subject: { type: String, required: true },
  examType: { type: String, default: 'term' },
  score: { type: Number, required: true },
  totalMarks: { type: Number, required: true },
  grade: { type: String },
  remarks: { type: String },
}, { timestamps: true });

export default mongoose.model('Marks', marksSchema);
