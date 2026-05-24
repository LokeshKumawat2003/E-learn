import express from 'express';
import Student from '../models/Student.js';
import FeePayment from '../models/FeePayment.js';
import SalaryPayment from '../models/SalaryPayment.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
const buildQuery = (user) => (user.role === 'superadmin' ? {} : { institute: user.institute });

const parseDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

router.get('/dashboard', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const filter = buildQuery(req.user);
    const today = new Date();
    const startOfDay = new Date(today.setHours(0, 0, 0, 0));
    const endOfDay = new Date(today.setHours(23, 59, 59, 999));

    const [studentCount, todayAdmissions, blockedStudents, dueStudents, collections, salaryStatus, revenueByCourse] = await Promise.all([
      Student.countDocuments(filter),
      Student.countDocuments({ ...filter, admissionDate: { $gte: startOfDay, $lte: endOfDay } }),
      Student.countDocuments({ ...filter, blocked: true }),
      Student.countDocuments({ ...filter, feeStatus: 'due' }),
      FeePayment.aggregate([
        { $match: { ...filter, status: 'paid', paymentDate: { $gte: startOfDay, $lte: endOfDay } } },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]),
      SalaryPayment.aggregate([
        { $match: { ...filter, status: { $in: ['pending', 'approved'] } } },
        { $group: { _id: '$status', total: { $sum: '$amount' }, count: { $sum: 1 } } },
      ]),
      FeePayment.aggregate([
        { $match: { ...filter, status: 'paid' } },
        { $lookup: { from: 'feeplans', localField: 'feePlan', foreignField: '_id', as: 'feePlan' } },
        { $unwind: { path: '$feePlan', preserveNullAndEmptyArrays: true } },
        { $group: { _id: '$feePlan.course', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $lookup: { from: 'courses', localField: '_id', foreignField: '_id', as: 'course' } },
        { $unwind: { path: '$course', preserveNullAndEmptyArrays: true } },
        { $project: { course: '$course.name', total: 1, count: 1 } },
      ]),
    ]);

    res.json({
      studentCount,
      todayAdmissions,
      blockedStudents,
      dueStudents,
      totalCollectedToday: collections[0]?.total || 0,
      salaryStatus,
      revenueByCourse,
    });
  } catch (error) {
    next(error);
  }
});

router.get('/fees/due', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const filter = { ...buildQuery(req.user), status: 'due' };
    const payments = await FeePayment.find(filter)
      .populate('student', 'name email course feeStatus')
      .populate('feePlan', 'name amount');
    res.json(payments);
  } catch (error) {
    next(error);
  }
});

router.get('/fees/collection', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const { from, to } = req.query;
    const filter = { ...buildQuery(req.user), status: 'paid' };
    const fromDate = parseDate(from);
    const toDate = parseDate(to);
    if (fromDate || toDate) {
      filter.paymentDate = {};
      if (fromDate) filter.paymentDate.$gte = fromDate;
      if (toDate) filter.paymentDate.$lte = toDate;
    }

    const payments = await FeePayment.find(filter)
      .populate('student', 'name email')
      .populate('feePlan', 'name amount');

    const total = payments.reduce((sum, payment) => sum + (payment.amount || 0), 0);
    res.json({ total, count: payments.length, payments });
  } catch (error) {
    next(error);
  }
});

router.get('/salary', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const { month, status, teacherId } = req.query;
    const filter = { ...buildQuery(req.user) };
    if (month) filter.month = month;
    if (status) filter.status = status;
    if (teacherId) filter.teacher = teacherId;

    const report = await SalaryPayment.aggregate([
      { $match: filter },
      { $group: { _id: { month: '$month', status: '$status' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { '_id.month': 1, '_id.status': 1 } },
    ]);

    res.json(report.map((entry) => ({ month: entry._id.month, status: entry._id.status, total: entry.total, count: entry.count })));
  } catch (error) {
    next(error);
  }
});

router.get('/students/blocked', protect, authorize(['superadmin', 'manager', 'accounts']), async (req, res, next) => {
  try {
    const blocked = await Student.find({ ...buildQuery(req.user), blocked: true }).populate('course', 'name');
    res.json(blocked);
  } catch (error) {
    next(error);
  }
});

export default router;
