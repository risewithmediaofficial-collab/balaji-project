import { Request, Response } from 'express';
import Student from '../models/Student.js';

export const getStudents = async (req: Request, res: Response) => {
  try {
    const students = await Student.find({}).sort({ name: 1 });
    const mapped = students.map(s => {
      const obj = s.toObject();
      return { ...obj, id: obj._id.toString() };
    });
    res.json(mapped);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createStudent = async (req: Request, res: Response) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ ...student.toObject(), id: student._id.toString() });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const updateStudent = async (req: Request, res: Response) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(student);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteStudent = async (req: Request, res: Response) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student removed' });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
