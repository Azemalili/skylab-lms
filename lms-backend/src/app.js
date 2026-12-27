const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const corsOptions = require('./config/cors');
const errorMiddleware = require('./middleware/error.middleware');
const { apiLimiter, authLimiter } = require('./middleware/rateLimit.middleware');

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
  });
});

app.use('/api/v1/auth', authLimiter);
app.use('/api/v1', apiLimiter);

// ── API v1 Routes ────────────────────────────────────────
app.use('/api/v1/auth',        require('./api/v1/auth/auth.routes'));
app.use('/api/v1/overview',    require('./api/v1/overview/overview.routes'));
app.use('/api/v1/locations',   require('./api/v1/location/location.routes'));
app.use('/api/v1/packs',       require('./api/v1/pack/pack.routes'));
app.use('/api/v1/generation',  require('./api/v1/generation/generation.routes'));
app.use('/api/v1/groups',      require('./api/v1/group/group.routes'));
app.use('/api/v1/group-templates', require('./api/v1/group-template/group-template.routes'));
app.use('/api/v1/students',    require('./api/v1/student/student.routes'));
app.use('/api/v1/enrollments', require('./api/v1/enrollment/enrollment.routes'));
app.use('/api/v1/applications', require('./api/v1/application/application.routes'));
app.use('/api/v1/payments',    require('./api/v1/payment/payment.routes'));
app.use('/api/v1/attendance',  require('./api/v1/attendance/attendance.routes'));
app.use('/api/v1/parents',     require('./api/v1/parent/parent.routes'));
app.use('/api/v1/subjects',    require('./api/v1/subject/subject.routes'));
app.use('/api/v1/teachers',    require('./api/v1/teacher/teacher.routes'));
app.use('/api/v1/users',       require('./api/v1/user/user.routes'));
app.use('/api/v1/portal',      require('./api/v1/portal/portal.routes'));
app.use('/api/v1/core-values', require('./api/v1/core-value/core-value.routes'));
app.use('/api/v1/soft-skills', require('./api/v1/soft-skill/soft-skill.routes'));
app.use('/api/v1/curriculum',  require('./api/v1/curriculum/curriculum.routes'));

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.originalUrl} not found`,
  });
});

app.use(errorMiddleware);

module.exports = app;
