import express from 'express';
import Institute from '../models/Institute.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const institutes = await Institute.find();
    res.json(institutes);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager']), async (req, res, next) => {
  try {
    const institute = await Institute.findById(req.params.id);
    if (!institute) return res.status(404).json({ message: 'Institute not found' });
    res.json(institute);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const institute = await Institute.create(req.body);
    await AuditLog.create({
      institute: institute._id,
      user: req.user._id,
      action: 'create',
      entity: 'Institute',
      entityId: institute._id,
      details: { name: institute.name, code: institute.code },
      ip: req.ip,
    });
    res.status(201).json(institute);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const institute = await Institute.findById(req.params.id);
    if (!institute) return res.status(404).json({ message: 'Institute not found' });
    Object.assign(institute, req.body);
    await institute.save();
    await AuditLog.create({
      institute: institute._id,
      user: req.user._id,
      action: 'update',
      entity: 'Institute',
      entityId: institute._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(institute);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const institute = await Institute.findByIdAndDelete(req.params.id);
    if (!institute) return res.status(404).json({ message: 'Institute not found' });
    await AuditLog.create({
      institute: institute._id,
      user: req.user._id,
      action: 'delete',
      entity: 'Institute',
      entityId: institute._id,
      details: { name: institute.name },
      ip: req.ip,
    });
    res.json({ message: 'Institute removed' });
  } catch (error) {
    next(error);
  }
});

export default router;
