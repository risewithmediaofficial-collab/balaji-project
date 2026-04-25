import { Request, Response } from 'express';
import Homework from '../models/Homework.js';

export const getHomeworks = async (req: Request, res: Response) => {
  try {
    const homeworks = await Homework.find({}).populate('createdBy', 'name').sort({ dueDate: 1 });
    res.json(homeworks);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const createHomework = async (req: Request, res: Response) => {
  try {
    const homework = await Homework.create({
      ...req.body,
      createdBy: (req as any).user._id
    });
    res.status(201).json(homework);
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};

export const deleteHomework = async (req: Request, res: Response) => {
  try {
    await Homework.findByIdAndDelete(req.params.id);
    res.json({ message: 'Homework removed' });
  } catch (error: any) {
    res.status(400).json({ message: error.message });
  }
};
