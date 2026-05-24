import express from 'express';
import Course from '../models/Course.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const courses = await Course.find(buildQuery(req.user));
    res.json(courses);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (req.user.role !== 'superadmin' && String(course.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const course = await Course.create(data);
    await AuditLog.create({
      institute: course.institute,
      user: req.user._id,
      action: 'create',
      entity: 'Course',
      entityId: course._id,
      details: { name: course.name, code: course.code },
      ip: req.ip,
    });
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (req.user.role !== 'superadmin' && String(course.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(course, req.body);
    await course.save();
    await AuditLog.create({
      institute: course.institute,
      user: req.user._id,
      action: 'update',
      entity: 'Course',
      entityId: course._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(course);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    await AuditLog.create({
      institute: course.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'Course',
      entityId: course._id,
      details: { name: course.name, code: course.code },
      ip: req.ip,
    });
    res.json({ message: 'Course removed' });
  } catch (error) {
    next(error);
  }
});

export default router;
