import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import morgan from 'morgan';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import instituteRoutes from './routes/institutes.js';
import studentRoutes from './routes/students.js';
import teacherRoutes from './routes/teachers.js';
import courseRoutes from './routes/courses.js';
import feeRoutes from './routes/fees.js';
import paymentRoutes from './routes/payments.js';
import salaryRoutes from './routes/salary.js';
import salaryPaymentRoutes from './routes/salaryPayments.js';
import attendanceRoutes from './routes/attendance.js';
import marksRoutes from './routes/marks.js';
import reportRoutes from './routes/reports.js';
import userRoutes from './routes/users.js';
import auditRoutes from './routes/audit.js';
import errorHandler from './middleware/errorHandler.js';

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

connectDB();

app.get('/', (req, res) => res.json({ message: 'E-learn API is running' }));
app.use('/api/auth', authRoutes);
app.use('/api/institutes', instituteRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/salary-payments', salaryPaymentRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/marks', marksRoutes);
app.use('/api/users', userRoutes);
app.use('/api/audit', auditRoutes);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
