import mongoose from 'mongoose';

const AttendanceSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  status: { type: String, enum: ['present', 'late', 'absent'], default: 'present' },
  confidence: { type: Number, default: 100 },
}, { timestamps: true });

export default mongoose.model('Attendance', AttendanceSchema);
