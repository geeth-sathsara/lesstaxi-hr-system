const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const attendanceRoutes = require('./routes/attendance');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'LessTaxi Mini HR & Attendance API is running' });
});

// Seed default Admin account automatically if not exists
const seedAdmin = async () => {
  const adminEmail = 'admin@lesstaxi.com';
  const existingAdmin = await User.findOne({ email: adminEmail });

  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Admin@123', salt);

    await User.create({
      employeeId: 'ADM-001',
      fullName: 'System Administrator',
      email: adminEmail,
      password: hashedPassword,
      phone: '0716366247',
      department: 'HR & Administration',
      designation: 'HR Admin',
      role: 'admin',
      isActive: true,
      mustChangePassword: false,
    });

    console.log('Default Admin created: admin@lesstaxi.com / Admin@123');
  }
};

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;
mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('MongoDB connected successfully');
    await seedAdmin();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });