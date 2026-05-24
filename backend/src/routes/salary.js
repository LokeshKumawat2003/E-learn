import express from 'express';
import SalaryRule from '../models/SalaryRule.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

router.get('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const rules = await SalaryRule.find(buildQuery(req.user));
    res.json(rules);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const rule = await SalaryRule.findById(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Salary rule not found' });
    if (req.user.role !== 'superadmin' && String(rule.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(rule);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const rule = await SalaryRule.create(data);
    await AuditLog.create({
      institute: rule.institute,
      user: req.user._id,
      action: 'create',
      entity: 'SalaryRule',
      entityId: rule._id,
      details: { name: rule.name, type: rule.type },
      ip: req.ip,
    });
    res.status(201).json(rule);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const rule = await SalaryRule.findById(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Salary rule not found' });
    if (req.user.role !== 'superadmin' && String(rule.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(rule, req.body);
    await rule.save();
    await AuditLog.create({
      institute: rule.institute,
      user: req.user._id,
      action: 'update',
      entity: 'SalaryRule',
      entityId: rule._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(rule);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const rule = await SalaryRule.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Salary rule not found' });
    await AuditLog.create({
      institute: rule.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'SalaryRule',
      entityId: rule._id,
      details: { name: rule.name, type: rule.type },
      ip: req.ip,
    });
    res.json({ message: 'Salary rule removed' });
  } catch (error) {
    next(error);
  }
});

export default router;
