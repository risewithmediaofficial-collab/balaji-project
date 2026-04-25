import { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  SwitchCamera, 
  MapPin, 
  UserCheck, 
  Clock,
  ShieldCheck,
  AlertCircle,
  X,
  RefreshCw,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../../services/api';
import { Student, Attendance, User } from '../../types';
import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { loadModels, getFaceEmbeddings, matchFace } from '../../services/faceRecognition';
import { useNavigate } from 'react-router-dom';

interface LiveAttendanceProps {
  user: User;
}

export default function LiveAttendance({ user }: LiveAttendanceProps) {
  const navigate = useNavigate();
  const [students, setStudents] = useState<Student[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [lastRecognized, setLastRecognized] = useState<Student | null>(null);
  const [sessionCount, setSessionCount] = useState(0);
  const [status, setStatus] = useState<'idle' | 'loading' | 'active'>('idle');
  const [recognitionProgress, setRecognitionProgress] = useState(0);
  const [recognizingStudent, setRecognizingStudent] = useState<Student | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const scanningTimer = useRef<any>(null);

  useEffect(() => {
    // 1. Fetch Students
    const fetchStudents = async () => {
      try {
        const data = await apiFetch('/students');
        setStudents(data);
      } catch (err) {
        console.error("Failed to fetch students", err);
      }
    };
    fetchStudents();

    // 2. Load Models
    loadModels().then(() => setStatus('idle'));

    return () => {
      stopScanning();
    };
  }, []);

  useEffect(() => {
    let interval: any;
    if (isScanning) {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);
      }, 1000);
    } else {
      setElapsedTime(0);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600).toString().padStart(2, '0');
    const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${h}:${m}:${s}`;
  };

  const startScanning = async () => {
    setStatus('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsScanning(true);
        setStatus('active');
        processLoop();
      }
    } catch (err) {
      console.error("Access denied", err);
      setStatus('idle');
    }
  };

  const stopScanning = () => {
    if (videoRef.current?.srcObject) {
       const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
       tracks.forEach(t => t.stop());
    }
    setIsScanning(false);
    setStatus('idle');
    if (scanningTimer.current) clearTimeout(scanningTimer.current);
  };

  const processLoop = async () => {
    if (!videoRef.current || !isScanning) return;

    try {
      const descriptor = await getFaceEmbeddings(videoRef.current);
      if (descriptor) {
        const studentDescriptors = students
          .filter(s => s.faceDescriptor)
          .map(s => s.faceDescriptor as number[]);
        
        if (studentDescriptors.length > 0) {
          const matchResult = await matchFace(descriptor, studentDescriptors);
          
          if (matchResult && matchResult.label !== 'unknown' && matchResult.distance < 0.6) {
            const index = parseInt(matchResult.label.split('-')[1]);
            const recognizedStudent = students.filter(s => s.faceDescriptor)[index];
            
            if (recognizedStudent) {
              if (recognizingStudent?.id === recognizedStudent.id) {
                setRecognitionProgress(prev => {
                  const next = prev + 34; // 3 seconds = 3 steps of ~34%
                  if (next >= 100) {
                    markAttendance(recognizedStudent, matchResult.distance);
                    setRecognizingStudent(null);
                    return 0;
                  }
                  return next;
                });
              } else {
                setRecognizingStudent(recognizedStudent);
                setRecognitionProgress(20);
              }
            }
          } else {
            setRecognizingStudent(null);
            setRecognitionProgress(0);
          }
        }
      }
    } catch (e) {
      console.error("Frame processing error", e);
    }

    if (isScanning) {
      scanningTimer.current = setTimeout(processLoop, 1000); // Process every second
    }
  };

  const markAttendance = async (student: Student, confidence: number) => {
    const today = new Date().toISOString().split('T')[0];
    
    setLastRecognized(student);
    setSessionCount(prev => prev + 1);

    try {
      await apiFetch('/attendance', {
        method: 'POST',
        body: JSON.stringify({
          studentId: student.id,
          date: today,
          status: 'present',
          confidence: Math.round((1 - confidence) * 100)
        })
      });
      
      // Auto-clear notification after 6s
      setTimeout(() => setLastRecognized(null), 6000);
    } catch (e) {
      console.error("Failed to mark attendance", e);
    }
  };

  return (
    <div className="h-full flex flex-col font-sans -m-8 relative select-none">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-slate-900 z-0">
        <video 
          ref={videoRef} 
          autoPlay 
          muted 
          className={`w-full h-full object-cover transition-opacity duration-1000 ${isScanning ? 'opacity-40' : 'opacity-0'}`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-slate-900/50" />
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col p-10">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => navigate('/app')}
              className="w-14 h-14 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center text-white hover:bg-white/20 transition-all"
            >
              <LogOut className="rotate-180" size={24} />
            </button>
            <div>
              <h2 className="text-3xl font-black text-white italic-none tracking-tight">Active Attendance Session</h2>
              <p className="text-blue-400 font-bold text-xs uppercase tracking-widest mt-1">Biometric Verification Portal</p>
            </div>
          </div>

          <div className="flex bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-2">
            <div className={`px-6 py-3 rounded-xl flex items-center gap-3 transition-all ${isScanning ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-400'}`}>
              <div className={`w-2 h-2 rounded-full ${isScanning ? 'bg-white animate-pulse' : 'bg-slate-700'}`} />
              <span className="text-xs font-black uppercase tracking-widest">{isScanning ? 'Live System' : 'Standby'}</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center relative">
          <AnimatePresence mode="wait">
            {!isScanning ? (
              <motion.div 
                key="standby"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.1 }}
                className="max-w-md w-full text-center space-y-10"
              >
                <div className="w-32 h-32 bg-blue-600 rounded-[2.5rem] flex items-center justify-center text-white mx-auto shadow-2xl shadow-blue-500/30 animate-bounce-slow">
                  <Camera size={48} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-5xl font-black text-white leading-tight italic-none">Ready to start?</h3>
                  <p className="text-slate-400 font-medium text-lg leading-relaxed">Position the device to capture incoming students. Automated AI will handle verification.</p>
                </div>
                <Button 
                  onClick={startScanning}
                  disabled={status === 'loading'}
                  className="w-full h-20 bg-white text-slate-900 rounded-[2rem] font-black hover:bg-blue-50 transition-all text-xl shadow-2xl flex items-center justify-center gap-4"
                >
                  {status === 'loading' ? (
                    <RefreshCw className="animate-spin" />
                  ) : (
                    <>INITIALIZE BIOMETRIC FEED <ShieldCheck size={24} /></>
                  )}
                </Button>
              </motion.div>
            ) : (
              <motion.div 
                key="active"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="w-full max-w-4xl h-[60vh] relative"
              >
                  {/* Face Guide Overlay */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-[300px] h-[380px] border-4 border-white/20 rounded-[4rem] group relative">
                      {/* Progress Ring */}
                      <svg className="absolute -inset-4 w-[calc(100%+32px)] h-[calc(100%+32px)] -rotate-90" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <rect
                          x="2"
                          y="2"
                          width="96"
                          height="96"
                          rx="15"
                          fill="transparent"
                          stroke="rgba(255,255,255,0.1)"
                          strokeWidth="2"
                        />
                        <motion.rect
                          x="2"
                          y="2"
                          width="96"
                          height="96"
                          rx="15"
                          fill="transparent"
                          stroke="#3b82f6"
                          strokeWidth="2"
                          strokeDasharray="400"
                          initial={{ strokeDashoffset: 400 }}
                          animate={{ strokeDashoffset: 400 - (400 * recognitionProgress) / 100 }}
                          transition={{ duration: 0.5 }}
                        />
                      </svg>

                      {/* Recognizing Indicator */}
                      {recognizingStudent && (
                        <div className="absolute -top-20 left-1/2 -translate-x-1/2 bg-blue-600 text-white px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest animate-pulse whitespace-nowrap">
                          Scanning: {recognizingStudent.name} ({recognitionProgress}%)
                        </div>
                      )}

                      <div className="absolute inset-0 border-[2px] border-blue-500/30 rounded-[4rem] animate-ping opacity-20" />
                      
                      {/* Corner Accents */}
                      <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-blue-500 rounded-tl-[4rem] -translate-x-1 -translate-y-1" />
                      <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-blue-500 rounded-tr-[4rem] translate-x-1 -translate-y-1" />
                      <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-blue-500 rounded-bl-[4rem] -translate-x-1 translate-y-1" />
                      <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-blue-500 rounded-br-[4rem] translate-x-1 translate-y-1" />
                    </div>
                  </div>

                  {/* Recognition Popup */}
                  <AnimatePresence>
                    {lastRecognized && (
                      <motion.div 
                        initial={{ opacity: 0, y: 50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.1, filter: 'blur(10px)' }}
                        className="absolute bottom-10 left-1/2 -translate-x-1/2 z-50 w-full max-w-sm"
                      >
                        <Card className="border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] rounded-[3rem] bg-emerald-500 text-white p-8 overflow-hidden relative">
                           <div className="absolute top-0 right-0 w-40 h-40 bg-white/20 blur-3xl -translate-x-10 -translate-y-10 rounded-full" />
                           <div className="flex flex-col items-center gap-6 relative z-10 text-center">
                              <div className="w-24 h-24 rounded-[1.8rem] overflow-hidden border-4 border-white shadow-xl">
                                <img src={lastRecognized.photoURL} alt="" className="w-full h-full object-cover" />
                              </div>
                              <div>
                                <h4 className="text-2xl font-black italic-none leading-none tracking-tight">{lastRecognized.name}</h4>
                                <p className="text-emerald-100 font-bold uppercase tracking-widest text-[10px] mt-2">Verified Presence</p>
                              </div>
                              <div className="bg-white/20 backdrop-blur-md px-6 py-2 rounded-xl text-xs font-black uppercase">
                                Successful Entry • {(100).toFixed(0)}% Match
                              </div>
                           </div>
                        </Card>
                      </motion.div>
                    )}
                  </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Bar Stats */}
        <footer className="mt-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <SessionStat label="Live Session Count" val={sessionCount} icon={UserCheck} active={isScanning} />
          <SessionStat label="Time Elapsed" val={formatTime(elapsedTime)} icon={Clock} active={isScanning} />
          
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-4 flex gap-4">
              <Button 
                 onClick={stopScanning}
                 disabled={!isScanning}
                 className="flex-1 h-full bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-black gap-2 transition-all"
              >
                <X size={20} /> TERMINATE
              </Button>
              {isScanning && students.length > 0 && (
                <Button 
                  onClick={() => markAttendance(students[0], 0.1)}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl px-6 font-black"
                >
                  DEBUG MARK
                </Button>
              )}
              <Button 
                 variant="ghost" 
                 className="w-20 h-full bg-white/10 text-white rounded-2xl hover:bg-white/20"
              >
                 <SwitchCamera size={24} />
              </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

function SessionStat({ label, val, icon: Icon, active }: any) {
  return (
    <div className={`bg-white/5 backdrop-blur-xl border border-white/10 rounded-[2rem] p-6 flex items-center gap-6 transition-all ${active ? 'opacity-100' : 'opacity-40'}`}>
       <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-white">
          <Icon size={24} />
       </div>
       <div>
         <p className="text-slate-400 font-black uppercase tracking-widest text-[10px]">{label}</p>
         <p className="text-2xl font-black text-white mt-1">{val}</p>
       </div>
    </div>
  );
}
