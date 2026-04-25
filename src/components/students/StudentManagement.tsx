import { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  MoreVertical, 
  Camera,
  Trash2,
  Edit2,
  CheckCircle2,
  XCircle,
  Scan,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../../services/api';
import { Student, User } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { getFaceEmbeddings } from '../../services/faceRecognition';

interface StudentManagementProps {
  user: User;
}

export default function StudentManagement({ user }: StudentManagementProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [newStudent, setNewStudent] = useState({ name: '', registerId: '' });
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [faceDescriptor, setFaceDescriptor] = useState<number[] | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fetchStudents = async () => {
    try {
      const data = await apiFetch('/students');
      setStudents(data);
    } catch (err) {
      console.error("Failed to fetch students", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const startCamera = async () => {
    setIsCapturing(true);
    setFaceDescriptor(null);
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
    }
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const streams = (videoRef.current.srcObject as MediaStream).getTracks();
      streams.forEach(track => track.stop());
    }
    setIsCapturing(false);
  };

  const capturePhoto = async () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        
        // Processing Biometrics
        try {
          const descriptor = await getFaceEmbeddings(videoRef.current);
          if (descriptor) {
            setFaceDescriptor(descriptor);
          } else {
            alert("No face detected! Please try again.");
            setCapturedImage(null);
          }
        } catch (e) {
          console.error("Biometric processing failed", e);
        }
        stopCamera();
      }
    }
  };

  const handleAddStudent = async () => {
    if (!newStudent.name || !newStudent.registerId || !faceDescriptor) return;
    
    try {
      const added = await apiFetch('/students', {
        method: 'POST',
        body: JSON.stringify({
          ...newStudent,
          faceDescriptor,
          photoURL: capturedImage,
        })
      });
      
      setStudents(prev => [...prev, added].sort((a, b) => a.name.localeCompare(b.name)));
      setIsAddDialogOpen(false);
      setNewStudent({ name: '', registerId: '' });
      setCapturedImage(null);
      setFaceDescriptor(null);
    } catch (e) {
      console.error("Failed to add student", e);
      alert("Failed to add student. Ensure Register ID is unique.");
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.registerId.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-10 font-sans">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Student Directory</h2>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Active Roster • {students.length} Total Enrolled</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group w-64 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-14 bg-white border-2 border-slate-50 rounded-2xl pl-12 pr-6 text-sm font-bold focus:border-slate-900 transition-all outline-none shadow-sm"
            />
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
            setIsAddDialogOpen(open);
            if (!open) stopCamera();
          }}>
            <DialogTrigger render={<Button className="h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl px-8 gap-3 font-black shadow-2xl shadow-slate-200" />}>
                <Plus size={20} />
                ENROLL NEW STUDENT
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl rounded-[3rem] border-none shadow-2xl p-0 overflow-hidden bg-white">
              <div className="grid lg:grid-cols-5 h-[650px]">
                {/* Left side: Form */}
                <div className="lg:col-span-2 p-10 space-y-8 bg-slate-50">
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-black text-slate-900 tracking-tight leading-none italic-none">New Student Registration</DialogTitle>
                    <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-4">Secure Biometric Onboarding</p>
                  </DialogHeader>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Identity Name</label>
                      <Input 
                        placeholder="Johnathan Doe" 
                        value={newStudent.name}
                        onChange={(e) => setNewStudent(prev => ({ ...prev, name: e.target.value }))}
                        className="h-14 rounded-2xl bg-white border-none font-bold shadow-sm" 
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Institutional Register ID</label>
                      <Input 
                        placeholder="21CS101" 
                        value={newStudent.registerId}
                        onChange={(e) => setNewStudent(prev => ({ ...prev, registerId: e.target.value }))}
                        className="h-14 rounded-2xl bg-white border-none font-bold shadow-sm" 
                      />
                    </div>
                  </div>

                  <div className="pt-10">
                    <Button 
                      onClick={handleAddStudent}
                      disabled={!newStudent.name || !newStudent.registerId || !faceDescriptor}
                      className="w-full h-16 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black shadow-2xl shadow-slate-200"
                    >
                      COMPLETE ENROLLMENT
                    </Button>
                  </div>
                </div>

                {/* Right side: Camera UI */}
                <div className="lg:col-span-3 bg-white p-10 flex flex-col items-center justify-center relative">
                   <AnimatePresence mode="wait">
                    {!isCapturing && !capturedImage ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="text-center space-y-6"
                      >
                        <div className="w-40 h-40 bg-slate-50 rounded-[2.5rem] flex items-center justify-center text-slate-300 mx-auto border-2 border-dashed border-slate-200">
                          <Camera size={48} />
                        </div>
                        <h4 className="text-xl font-black text-slate-900">Scan Required</h4>
                        <p className="text-slate-400 text-sm font-medium px-10">Capture high-quality biometric face data for student identification.</p>
                        <Button variant="outline" onClick={startCamera} className="rounded-2xl h-14 px-10 border-2 border-slate-100 font-bold gap-3">
                          <Scan size={20} /> Start Biometric Capture
                        </Button>
                      </motion.div>
                    ) : isCapturing ? (
                      <div className="w-full h-full relative rounded-[2rem] overflow-hidden bg-slate-900">
                        <video 
                          ref={videoRef} 
                          autoPlay 
                          muted 
                          className="w-full h-full object-cover"
                        />
                        {/* Overlay Face Guide */}
                        <div className="absolute inset-0 border-[40px] border-black/40 pointer-events-none" />
                        <div className="absolute inset-0 flex items-center justify-center">
                           <div className="w-64 h-80 border-2 border-white/50 rounded-full flex items-center justify-center">
                              <div className="w-full h-full border border-white/20 rounded-full animate-pulse" />
                           </div>
                        </div>
                        <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between gap-4">
                          <Button variant="ghost" className="bg-white/10 text-white backdrop-blur-md rounded-xl h-12" onClick={stopCamera}>
                            Cancel
                          </Button>
                          <Button className="flex-1 bg-white text-slate-900 h-14 rounded-2xl font-black" onClick={capturePhoto}>
                            CAPTURE FACE
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="w-full h-full flex flex-col items-center justify-center space-y-6"
                      >
                        <img src={capturedImage!} alt="Snapshot" className="w-64 h-80 object-cover rounded-[2.5rem] shadow-2xl border-4 border-slate-50" />
                        <div className="flex flex-col items-center gap-2">
                           {faceDescriptor ? (
                             <div className="flex items-center gap-2 text-emerald-500 font-black text-sm uppercase tracking-widest">
                               <ShieldCheck size={20} /> BIOMETRICS VERIFIED
                             </div>
                           ) : (
                             <div className="animate-pulse text-slate-400 font-bold text-xs">PROCESSING DATA...</div>
                           )}
                           <p className="text-slate-400 text-xs font-medium">Capture complete • Metadata extracted</p>
                        </div>
                        <Button variant="ghost" onClick={startCamera} className="text-slate-400 font-bold">Try Another Photo</Button>
                      </motion.div>
                    )}
                   </AnimatePresence>
                   <canvas ref={canvasRef} className="hidden" />
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Roster Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8">
        <AnimatePresence>
          {filteredStudents.map((student, i) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              key={student.id}
            >
              <Card className="border-none shadow-2xl shadow-slate-200/40 rounded-[2.5rem] bg-white group hover:-translate-y-2 transition-all duration-500 relative overflow-hidden">
                {/* Status Indicator */}
                <div className="absolute top-6 right-6 z-10">
                   <div className="h-4 w-4 bg-emerald-500 rounded-full border-4 border-white shadow-sm ring-4 ring-emerald-50/50" />
                </div>

                <div className="p-8 space-y-6">
                  <div className="relative mx-auto w-32 h-32">
                    <div className="absolute inset-0 bg-slate-900 rounded-[2.2rem] rotate-6 group-hover:rotate-12 transition-transform opacity-10" />
                    <div className="absolute inset-0 bg-slate-900 rounded-[2.2rem] -rotate-3 group-hover:-rotate-6 transition-transform opacity-10" />
                    <div className="relative w-full h-full rounded-[2.2rem] bg-slate-100 overflow-hidden border-4 border-white shadow-xl">
                      {student.photoURL ? (
                        <img src={student.photoURL} alt={student.name} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400 font-black text-4xl italic-none">
                          {student.name.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-center space-y-1">
                    <h3 className="text-xl font-black text-slate-900 line-clamp-1 tracking-tight">{student.name}</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{student.registerId}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-50 flex items-center justify-between">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Attendance</span>
                      <span className="text-lg font-black text-slate-900 mt-1">{student.attendanceCount || 0}</span>
                    </div>
                    <div className="flex items-center gap-2">
                       <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all shadow-sm">
                         <Edit2 size={18} />
                       </button>
                    </div>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {loading && (
        <div className="py-40 text-center font-black text-slate-300 italic text-xl">
          Indexing Classroom Data...
        </div>
      )}
      
      {!loading && filteredStudents.length === 0 && (
        <div className="py-40 text-center space-y-4">
           <Users size={64} className="mx-auto text-slate-200" />
           <p className="text-slate-400 font-bold">No students found matching your search.</p>
        </div>
      )}
    </div>
  );
}
