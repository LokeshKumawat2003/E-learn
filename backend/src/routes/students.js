import express from 'express';
import Student from '../models/Student.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const students = await Student.find(buildQuery(req.user)).populate('course', 'name');
    res.json(students);
  } catch (error) {
    next(error);
  }
});

router.get('/due', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const dueStudents = await Student.find({ ...buildQuery(req.user), feeStatus: 'due' }).populate('course', 'name');
    res.json(dueStudents);
  } catch (error) {
    next(error);
  }
});

router.get('/blocked', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const blockedStudents = await Student.find({ ...buildQuery(req.user), blocked: true }).populate('course', 'name');
    res.json(blockedStudents);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('course', 'name');
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (req.user.role !== 'superadmin' && String(student.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(student);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const student = await Student.create(data);
    await AuditLog.create({
      institute: student.institute,
      user: req.user._id,
      action: 'create',
      entity: 'Student',
      entityId: student._id,
      details: { name: student.name, email: student.email },
      ip: req.ip,
    });
    res.status(201).json(student);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (req.user.role !== 'superadmin' && String(student.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(student, req.body);
    await student.save();
    await AuditLog.create({
      institute: student.institute,
      user: req.user._id,
      action: 'update',
      entity: 'Student',
      entityId: student._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(student);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/block', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    if (req.user.role !== 'superadmin' && String(student.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    student.blocked = req.body.blocked === true;
    await student.save();
    await AuditLog.create({
      institute: student.institute,
      user: req.user._id,
      action: student.blocked ? 'block' : 'unblock',
      entity: 'Student',
      entityId: student._id,
      reason: req.body.reason,
      details: { blocked: student.blocked },
      ip: req.ip,
    });
    res.json(student);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    await AuditLog.create({
      institute: student.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'Student',
      entityId: student._id,
      details: { name: student.name, email: student.email },
      ip: req.ip,
    });
    res.json({ message: 'Student removed' });
  } catch (error) {
    next(error);
  }
});

export default router;
