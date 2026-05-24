import express from 'express';
import Attendance from '../models/Attendance.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager', 'teacher']), async (req, res, next) => {
  try {
    const attendance = await Attendance.find(buildQuery(req.user));
    res.json(attendance);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager', 'teacher']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const record = await Attendance.create(data);
    await AuditLog.create({
      institute: record.institute,
      user: req.user._id,
      action: 'create',
      entity: 'Attendance',
      entityId: record._id,
      details: { type: record.type, date: record.date, status: record.status },
      ip: req.ip,
    });
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'teacher']), async (req, res, next) => {
  try {
    const record = await Attendance.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Attendance record not found' });
    if (req.user.role !== 'superadmin' && String(record.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(record, req.body);
    await record.save();
    await AuditLog.create({
      institute: record.institute,
      user: req.user._id,
      action: 'update',
      entity: 'Attendance',
      entityId: record._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(record);
  } catch (error) {
    next(error);
  }
});

export default router;
