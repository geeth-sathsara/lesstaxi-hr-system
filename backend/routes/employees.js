const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// All routes here require Admin access
router.use(protect, adminOnly);

// GET /api/employees?search=name
router.get('/', async (req, res) => {
  try {
    const search = req.query.search ? req.query.search.trim() : '';
    const query = { role: 'employee' };

    if (search) {
      query.fullName = { $regex: search, $options: 'i' };
    }

    const employees = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 });

    res.json(employees);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching employees' });
  }
});

// GET /api/employees/:id
router.get('/:id', async (req, res) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' }).select('-password');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: 'Server error fetching employee' });
  }
});

// POST /api/employees (Create employee with temporary password)
router.post('/', async (req, res) => {
  try {
    const { employeeId, fullName, email, phone, department, designation, tempPassword } = req.body;

    if (!employeeId || !fullName || !email || !tempPassword) {
      return res.status(400).json({
        message: 'Employee ID, Full Name, Email, and Temporary Password are required',
      });
    }

    if (tempPassword.length < 6) {
      return res.status(400).json({ message: 'Temporary password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase().trim() }, { employeeId: employeeId.trim() }],
    });
    if (existingUser) {
      return res.status(400).json({ message: 'Employee ID or Email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(tempPassword, salt);

    const employee = await User.create({
      employeeId: employeeId.trim(),
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      phone: phone ? phone.trim() : '',
      department: department ? department.trim() : '',
      designation: designation ? designation.trim() : '',
      role: 'employee',
      isActive: true,
      mustChangePassword: true,
    });

    const result = employee.toObject();
    delete result.password;
    res.status(201).json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error creating employee' });
  }
});

// PUT /api/employees/:id (Update employee details)
router.put('/:id', async (req, res) => {
  try {
    const { fullName, email, phone, department, designation, isActive } = req.body;

    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    if (fullName) employee.fullName = fullName.trim();
    if (email) employee.email = email.toLowerCase().trim();
    if (phone !== undefined) employee.phone = phone.trim();
    if (department !== undefined) employee.department = department.trim();
    if (designation !== undefined) employee.designation = designation.trim();
    if (isActive !== undefined) employee.isActive = Boolean(isActive);

    await employee.save();

    const result = employee.toObject();
    delete result.password;
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error updating employee' });
  }
});

// PATCH /api/employees/:id/deactivate (Deactivate employee)
router.patch('/:id/deactivate', async (req, res) => {
  try {
    const employee = await User.findOne({ _id: req.params.id, role: 'employee' });
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    employee.isActive = false;
    await employee.save();

    res.json({ message: 'Employee deactivated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error deactivating employee' });
  }
});

module.exports = router;