import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const query = req.user.role === 'superadmin' ? {} : { institute: req.user.institute };
    const logs = await AuditLog.find(query).populate('user', 'name email role');
    res.json(logs);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const log = await AuditLog.findById(req.params.id).populate('user', 'name email role');
    if (!log) return res.status(404).json({ message: 'Audit log not found' });
    if (req.user.role !== 'superadmin' && String(log.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(log);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const data = {
      ...req.body,
      institute: req.user.institute || req.body.institute,
      user: req.user._id,
    };
    const entry = await AuditLog.create(data);
    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

export default router;
