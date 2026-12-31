const express = require('express');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

// Helper: Get current date string "YYYY-MM-DD" in Sri Lanka timezone (Asia/Colombo)
const getTodayDateString = () => {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Colombo' });
};

// POST /api/attendance/check-in (Employee)
router.post('/check-in', protect, async (req, res) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(403).json({ message: 'Only employees can check in' });
    }

    // Prevent check-in if already checked in (active session with no checkOut)
    const activeSession = await Attendance.findOne({
      employee: req.user._id,
      checkOut: null,
    });

    if (activeSession) {
      return res.status(400).json({ message: 'You are already checked in. Please check out first.' });
    }

    const now = new Date();
    const record = await Attendance.create({
      employee: req.user._id,
      date: getTodayDateString(),
      checkIn: now,
      checkOut: null,
      durationMinutes: 0,
    });

    res.status(201).json(record);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during check-in' });
  }
});

// POST /api/attendance/check-out (Employee)
router.post('/check-out', protect, async (req, res) => {
  try {
    if (req.user.role !== 'employee') {
      return res.status(403).json({ message: 'Only employees can check out' });
    }

    const activeSession = await Attendance.findOne({
      employee: req.user._id,
      checkOut: null,
    }).sort({ checkIn: -1 });

    if (!activeSession) {
      return res.status(400).json({ message: 'No active check-in found. Please check in first.' });
    }

    const now = new Date();
    const diffMs = now.getTime() - activeSession.checkIn.getTime();
    const durationMinutes = Math.max(0, Math.round(diffMs / (1000 * 60)));

    activeSession.checkOut = now;
    activeSession.durationMinutes = durationMinutes;
    await activeSession.save();

    res.json(activeSession);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error during check-out' });
  }
});

// GET /api/attendance/my (Employee's today activity + history)
router.get('/my', protect, async (req, res) => {
  try {
    const today = getTodayDateString();
    const records = await Attendance.find({ employee: req.user._id }).sort({ checkIn: -1 });

    const todaySessions = records.filter((r) => r.date === today);
    const activeSession = records.find((r) => r.checkOut === null) || null;
    const todayTotalMinutes = todaySessions.reduce((sum, r) => sum + (r.durationMinutes || 0), 0);

    res.json({
      today,
      isCheckedIn: Boolean(activeSession),
      activeSession,
      todayTotalMinutes,
      todaySessions,
      history: records,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error fetching attendance' });
  }
});

// GET /api/attendance/report?employeeId=...&month=YYYY-MM (Admin only)
router.get('/report', protect, adminOnly, async (req, res) => {
  try {
    const { employeeId, month } = req.query;

    if (!employeeId || !month) {
      return res.status(400).json({ message: 'employeeId and month (YYYY-MM) are required' });
    }

    const employee = await User.findById(employeeId).select('-password');
    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Match dates starting with "YYYY-MM-"
    const records = await Attendance.find({
      employee: employeeId,
      date: { $regex: `^${month}-` },
    }).sort({ date: 1, checkIn: 1 });

    // Group by date
    const dailyMap = {};
    let monthlyTotalMinutes = 0;

    for (const rec of records) {
      if (!dailyMap[rec.date]) {
        dailyMap[rec.date] = {
          date: rec.date,
          sessions: [],
          totalMinutes: 0,
        };
      }
      dailyMap[rec.date].sessions.push(rec);
      dailyMap[rec.date].totalMinutes += rec.durationMinutes || 0;
      monthlyTotalMinutes += rec.durationMinutes || 0;
    }

    const dailyReport = Object.values(dailyMap).sort((a, b) => a.date.localeCompare(b.date));

    res.json({
      employee,
      month,
      monthlyTotalMinutes,
      dailyReport,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error generating attendance report' });
  }
});

module.exports = router;