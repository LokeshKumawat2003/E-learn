import express from 'express';
import SalaryPayment from '../models/SalaryPayment.js';
import AuditLog from '../models/AuditLog.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

router.get('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payments = await SalaryPayment.find(buildQuery(req.user))
      .populate('teacher', 'name email')
      .populate('salaryRule', 'name type');
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payment = await SalaryPayment.findById(req.params.id)
      .populate('teacher', 'name email')
      .populate('salaryRule', 'name type');
    if (!payment) return res.status(404).json({ message: 'Salary payment not found' });
    if (req.user.role !== 'superadmin' && String(payment.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(payment);
  } catch (error) {
    next(error);
  }
});

router.get('/pending', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payments = await SalaryPayment.find({ ...buildQuery(req.user), status: { $in: ['pending', 'approved'] } })
      .populate('teacher', 'name email')
      .populate('salaryRule', 'name type');
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.get('/report', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const { month, status, teacherId } = req.query;
    const match = { ...buildQuery(req.user) };
    if (month) match.month = month;
    if (status) match.status = status;
    if (teacherId) match.teacher = teacherId;

    const report = await SalaryPayment.aggregate([
      { $match: match },
      { $group: { _id: { month: '$month', status: '$status' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.month': 1, '_id.status': 1 } },
    ]);

    res.json(report.map((entry) => ({ month: entry._id.month, status: entry._id.status, total: entry.total, count: entry.count })));
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const payment = await SalaryPayment.create(data);
    await AuditLog.create({
      institute: payment.institute,
      user: req.user._id,
      action: 'create',
      entity: 'SalaryPayment',
      entityId: payment._id,
      details: { teacher: payment.teacher, amount: payment.amount, month: payment.month },
      ip: req.ip,
    });
    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payment = await SalaryPayment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Salary payment not found' });
    if (req.user.role !== 'superadmin' && String(payment.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    if (req.body.status === 'approved') {
      payment.approvedBy = req.user._id;
      payment.approvedAt = new Date();
    }
    if (req.body.status === 'paid') {
      payment.paidAt = new Date();
    }
    Object.assign(payment, req.body);
    await payment.save();
    await AuditLog.create({
      institute: payment.institute,
      user: req.user._id,
      action: 'update',
      entity: 'SalaryPayment',
      entityId: payment._id,
      details: req.body,
      ip: req.ip,
    });
    res.json(payment);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', protect, authorize(['superadmin']), async (req, res, next) => {
  try {
    const payment = await SalaryPayment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Salary payment not found' });
    await AuditLog.create({
      institute: payment.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'SalaryPayment',
      entityId: payment._id,
      details: { teacher: payment.teacher, amount: payment.amount, month: payment.month },
      ip: req.ip,
    });
    res.json({ message: 'Salary payment deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
