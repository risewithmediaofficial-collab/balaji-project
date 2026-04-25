import { Request, Response } from 'express';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';

export const getAttendanceLogs = async (req: Request, res: Response) => {
  try {
    const logs = await Attendance.find({}).populate('student', 'name registerId').sort({ createdAt: -1 });
    res.json(logs);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const markAttendance = async (req: Request, res: Response) => {
  try {
    const { studentId, date, status, confidence } = req.body;
    
    // Check if already marked today
    const existing = await Attendance.findOne({ student: studentId, date });
    if (existing) {
      existing.status = status;
      await existing.save();
      return res.json(existing);
    }

    const attendance = await Attendance.create({
      student: studentId,
      date,
      status,
      confidence
    });

    // Increment attendance count
    if (status === 'present') {
      await Student.findByIdAndUpdate(studentId, { $inc: { attendanceCount: 1 } });
    }

    res.status(201).json(attendance);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
