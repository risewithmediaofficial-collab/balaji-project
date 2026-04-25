import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { 
  GraduationCap, 
  ShieldCheck, 
  Zap, 
  Globe, 
  Users, 
  ArrowRight,
  CheckCircle2,
  Play
} from 'lucide-react';
import { Button } from '../ui/button';

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="bg-[#FDFFFE] font-sans selection:bg-blue-100 italic-none">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-10 py-6 sticky top-0 bg-white/80 backdrop-blur-md z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white">
            <GraduationCap size={24} />
          </div>
          <span className="text-xl font-black text-slate-900 tracking-tighter">StudentFlow</span>
        </div>
        <div className="hidden md:flex items-center gap-10">
          <a href="#features" className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">Features</a>
          <a href="#solutions" className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">Solutions</a>
          <a href="#pricing" className="text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors">Pricing</a>
        </div>
        <div className="flex items-center gap-4">
          <Button variant="ghost" onClick={() => navigate('/login')} className="font-bold text-slate-600">Log in</Button>
          <Button onClick={() => navigate('/login')} className="bg-slate-900 text-white px-8 rounded-xl font-bold h-12 shadow-xl shadow-slate-200">Get Started</Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-10 pt-20 pb-32 max-w-7xl mx-auto grid lg:grid-cols-2 gap-20 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="space-y-8"
        >
          <Badge className="bg-blue-50 text-blue-600 border-none px-4 py-2 rounded-lg font-black uppercase tracking-widest text-[10px]">
            Future of Education
          </Badge>
          <h1 className="text-7xl font-black text-slate-900 leading-[1.05] tracking-tight">
            Automate your <span className="text-blue-600">classroom</span> with Biometric AI.
          </h1>
          <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-lg">
            Say goodbye to paper sheets. Use face recognition, geofencing, and real-time analytics to manage attendance flawlessly.
          </p>
          <div className="flex items-center gap-6">
            <Button className="h-16 px-10 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-slate-300 gap-3 group transition-all">
              Launch Dashboard
              <ArrowRight className="group-hover:translate-x-1 transition-transform" />
            </Button>
            <div className="flex items-center gap-3 cursor-pointer group">
              <div className="w-14 h-14 rounded-full border-2 border-slate-100 flex items-center justify-center text-slate-900 group-hover:bg-slate-900 group-hover:text-white transition-all">
                <Play size={20} fill="currentColor" />
              </div>
              <span className="font-bold text-slate-900">Watch Demo</span>
            </div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="relative"
        >
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-10 -right-10 w-60 h-60 bg-indigo-600/10 rounded-full blur-3xl" />
          <Card className="border-none shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] rounded-[3rem] overflow-hidden bg-white/50 backdrop-blur-sm border border-white/50 p-4">
            <img 
              src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=1200" 
              alt="Dashboard Preview" 
              className="rounded-[2.5rem] shadow-2xl"
            />
          </Card>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-32 bg-slate-50">
        <div className="px-10 max-w-7xl mx-auto">
          <div className="text-center space-y-4 mb-20">
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">Enterprise Infrastructure</h2>
            <p className="text-slate-500 font-medium text-lg">Scalable features for schools of any size.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-10">
            {[
              { icon: Zap, title: "Face Recognition", desc: "Scan 100+ students in seconds with high-precision biometric matching." },
              { icon: ShieldCheck, title: "Geofencing", desc: "Ensure students are physically present in the classroom with GPS verification." },
              { icon: Globe, title: "Offline Sync", desc: "No internet? No problem. Attendance queues locally and syncs when online." }
            ].map((f, i) => (
              <Card key={i} className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] bg-white p-10 hover:-translate-y-2 transition-all">
                <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-8">
                  <f.icon size={32} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-4">{f.title}</h3>
                <p className="text-slate-500 font-medium leading-relaxed">{f.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-10 border-t border-slate-100 text-center">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white">
              <GraduationCap size={18} />
            </div>
            <span className="text-lg font-black text-slate-900 tracking-tighter">StudentFlow</span>
          </div>
          <p className="text-slate-400 font-medium">© 2024 StudentFlow AI Technologies. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

const Badge = ({ children, className }: any) => (
  <span className={`inline-block ${className}`}>{children}</span>
);
const Card = ({ children, className }: any) => (
  <div className={`bg-white rounded-xl ${className}`}>{children}</div>
);
