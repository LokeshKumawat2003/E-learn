import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['superadmin', 'manager', 'teacher', 'student', 'accounts'],
    default: 'student',
  },
  institute: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Institute',
  },
  blocked: {
    type: Boolean,
    default: false,
  },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
