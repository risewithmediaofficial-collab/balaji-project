import express from 'express';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../controllers/student.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getStudents)
  .post(protect, authorize('teacher', 'admin'), createStudent);

router.route('/:id')
  .put(protect, authorize('teacher', 'admin'), updateStudent)
  .delete(protect, authorize('admin'), deleteStudent);

export default router;
