import express from 'express';
import { getHomeworks, createHomework, deleteHomework } from '../controllers/homework.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getHomeworks)
  .post(protect, authorize('teacher', 'admin'), createHomework);

router.route('/:id')
  .delete(protect, authorize('teacher', 'admin'), deleteHomework);

export default router;
