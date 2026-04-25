import mongoose from 'mongoose';

const StudentSchema = new mongoose.Schema({
  registerId: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  photoURL: String,
  faceDescriptor: [Number],
  attendanceCount: { type: Number, default: 0 },
}, { timestamps: true });

export default mongoose.model('Student', StudentSchema);
