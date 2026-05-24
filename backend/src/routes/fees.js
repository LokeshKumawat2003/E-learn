import express from 'express';
import FeePlan from '../models/FeePlan.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const feePlans = await FeePlan.find(buildQuery(req.user)).populate('course', 'name');
    res.json(feePlans);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const plan = await FeePlan.findById(req.params.id).populate('course', 'name');
    if (!plan) return res.status(404).json({ message: 'Fee plan not found' });
    if (req.user.role !== 'superadmin' && String(plan.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(plan);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const plan = await FeePlan.create(data);
    await AuditLog.create({
      institute: plan.institute,
      user: req.user._id,
      action: 'create',
      entity: 'FeePlan',
      entityId: plan._id,
      details: { name: plan.name, amount: plan.amount },
      ip: req.ip,
    });
    res.status(201).json(plan);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const plan = await FeePlan.findById(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Fee plan not found' });
    if (req.user.role !== 'superadmin' && String(plan.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(plan, req.body);
    await plan.save();
    await AuditLog.create({
      institute: plan.institute,
      user: req.user._id,
      action: 'update',
      entity: 'FeePlan',
      entityId: plan._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(plan);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const plan = await FeePlan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Fee plan not found' });
    await AuditLog.create({
      institute: plan.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'FeePlan',
      entityId: plan._id,
      details: { name: plan.name, amount: plan.amount },
      ip: req.ip,
    });
    res.json({ message: 'Fee plan deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
