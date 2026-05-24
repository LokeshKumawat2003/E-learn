import express from 'express';
import FeePayment from '../models/FeePayment.js';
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
    const payments = await FeePayment.find(buildQuery(req.user))
      .populate('student', 'name email')
      .populate('feePlan', 'name amount');
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payment = await FeePayment.findById(req.params.id)
      .populate('student', 'name email')
      .populate('feePlan', 'name amount');
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (req.user.role !== 'superadmin' && String(payment.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    res.json(payment);
  } catch (error) {
    next(error);
  }
});

router.get('/due', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payments = await FeePayment.find({ ...buildQuery(req.user), status: 'due' })
      .populate('student', 'name email course feeStatus')
      .populate('feePlan', 'name amount');
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.get('/search', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const { invoiceNumber, studentId, status, from, to } = req.query;
    const query = { ...buildQuery(req.user) };
    if (invoiceNumber) query.invoiceNumber = invoiceNumber;
    if (studentId) query.student = studentId;
    if (status) query.status = status;
    const fromDate = parseDate(from);
    const toDate = parseDate(to);
    if (fromDate || toDate) {
      query.paymentDate = {};
      if (fromDate) query.paymentDate.$gte = fromDate;
      if (toDate) query.paymentDate.$lte = toDate;
    }
    const payments = await FeePayment.find(query)
      .populate('student', 'name email')
      .populate('feePlan', 'name amount');
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.post('/', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const data = { ...req.body, institute: req.user.institute || req.body.institute };
    const payment = await FeePayment.create(data);
    await AuditLog.create({
      institute: payment.institute,
      user: req.user._id,
      action: 'create',
      entity: 'FeePayment',
      entityId: payment._id,
      details: { student: payment.student, amount: payment.amount },
      ip: req.ip,
    });
    res.status(201).json(payment);
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const payment = await FeePayment.findById(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    if (req.user.role !== 'superadmin' && String(payment.institute) !== String(req.user.institute)) {
      return res.status(403).json({ message: 'Access denied' });
    }
    Object.assign(payment, req.body);
    await payment.save();
    await AuditLog.create({
      institute: payment.institute,
      user: req.user._id,
      action: 'update',
      entity: 'FeePayment',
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
    const payment = await FeePayment.findByIdAndDelete(req.params.id);
    if (!payment) return res.status(404).json({ message: 'Payment not found' });
    await AuditLog.create({
      institute: payment.institute,
      user: req.user._id,
      action: 'delete',
      entity: 'FeePayment',
      entityId: payment._id,
      details: { amount: payment.amount, student: payment.student },
      ip: req.ip,
    });
    res.json({ message: 'Payment deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
