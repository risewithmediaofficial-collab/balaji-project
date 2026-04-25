import express from 'express';
import { getAttendanceLogs, markAttendance } from '../controllers/attendance.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getAttendanceLogs)
  .post(protect, authorize('teacher', 'admin'), markAttendance);

export default router;
