import express from 'express';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const users = await User.find(buildQuery(req.user)).select('-password');
    res.json(users);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (req.user.role !== 'superadmin' && String(user.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(user);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const { name, email, password, role, institute } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
      institute: req.user.role === 'superadmin' ? institute : req.user.institute,
    });
    await AuditLog.create({
      institute: user.institute,
      user: req.user._id,
      action: 'create',
      entity: 'User',
      entityId: user._id,
      details: { name: user.name, email: user.email, role: user.role },
      ip: req.ip,
    });
    res.status(201).json({ id: user._id, name: user.name, email: user.email, role: user.role });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (req.user.role !== 'superadmin' && String(user.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.body.password) {
      user.password = await bcrypt.hash(req.body.password, 10);
      delete req.body.password;
    }
    Object.assign(user, req.body);
    await user.save();
    await AuditLog.create({
      institute: user.institute,
      user: req.user._id,
      action: 'update',
      entity: 'User',
      entityId: user._id,
      details: req.body,
      ip: req.ip,
    });
    res.json({ id: user._id, name: user.name, email: user.email, role: user.role, blocked: user.blocked });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    await AuditLog.create({
      institute: user.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'User',
      entityId: user._id,
      details: { name: user.name, email: user.email, role: user.role },
      ip: req.ip,
    });
    res.json({ message: 'User removed' });
  } catch (error) {
    next(error);
  }
});

export default router;
