import express from 'express';
import Marks from '../models/Marks.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager', 'teacher']), async (req, res, next) => {
  try {
    const marks = await Marks.find(buildQuery(req.user)).populate('student', 'name email');
    res.json(marks);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager', 'teacher']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const record = await Marks.create(data);
    await AuditLog.create({
      institute: record.institute,
      user: req.user._id,
      action: 'create',
      entity: 'Marks',
      entityId: record._id,
      details: { student: record.student, score: record.score, totalMarks: record.totalMarks },
      ip: req.ip,
    });
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'teacher']), async (req, res, next) => {
  try {
    const record = await Marks.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Marks record not found' });
    if (req.user.role !== 'superadmin' && String(record.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(record, req.body);
    await record.save();
    await AuditLog.create({
      institute: record.institute,
      user: req.user._id,
      action: 'update',
      entity: 'Marks',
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
