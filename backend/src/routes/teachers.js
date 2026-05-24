import express from 'express';
import Teacher from '../models/Teacher.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const teachers = await Teacher.find(buildQuery(req.user)).populate('salaryRule', 'name type');
    res.json(teachers);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id).populate('salaryRule', 'name type');
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    if (req.user.role !== 'superadmin' && String(teacher.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(teacher);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const teacher = await Teacher.create(data);
    await AuditLog.create({
      institute: teacher.institute,
      user: req.user._id,
      action: 'create',
      entity: 'Teacher',
      entityId: teacher._id,
      details: { name: teacher.name, email: teacher.email },
      ip: req.ip,
    });
    res.status(201).json(teacher);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const teacher = await Teacher.findById(req.params.id);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    if (req.user.role !== 'superadmin' && String(teacher.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(teacher, req.body);
    await teacher.save();
    await AuditLog.create({
      institute: teacher.institute,
      user: req.user._id,
      action: 'update',
      entity: 'Teacher',
      entityId: teacher._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(teacher);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const teacher = await Teacher.findByIdAndDelete(req.params.id);
    if (!teacher) return res.status(404).json({ message: 'Teacher not found' });
    await AuditLog.create({
      institute: teacher.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'Teacher',
      entityId: teacher._id,
      details: { name: teacher.name, email: teacher.email },
      ip: req.ip,
    });
    res.json({ message: 'Teacher removed' });
  } catch (error) {
    next(error);
  }
});

export default router;
