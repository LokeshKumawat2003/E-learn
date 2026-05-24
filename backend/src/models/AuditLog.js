import mongoose from 'mongoose';

const auditLogSchema = new mongoose.Schema({
  institute: { type: mongoose.Schema.Types.ObjectId, ref: 'Institute' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  action: { type: String, required: true },
  entity: { type: String },
  entityId: { type: mongoose.Schema.Types.ObjectId },
  reason: { type: String },
  ip: { type: String },
  details: { type: Object, default: {} },
}, { timestamps: true });

export default mongoose.model('AuditLog', auditLogSchema);
