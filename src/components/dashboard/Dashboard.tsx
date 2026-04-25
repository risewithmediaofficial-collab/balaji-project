import { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  CheckCircle, 
  Clock, 
  TrendingUp, 
  AlertCircle,
  ArrowUpRight,
  ArrowDownRight,
  Camera
} from 'lucide-react';
import { motion } from 'motion/react';
import { apiFetch } from '../../services/api';
import { Student, Attendance, User } from '../../types';
import { Card, CardContent } from '../ui/card';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area 
} from 'recharts';
import { useNavigate } from 'react-router-dom';

interface DashboardProps {
  user: User;
}

const data = [
  { name: 'Mon', attendance: 85 },
  { name: 'Tue', attendance: 92 },
  { name: 'Wed', attendance: 88 },
  { name: 'Thu', attendance: 95 },
  { name: 'Fri', attendance: 91 },
];

export default function Dashboard({ user }: DashboardProps) {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalStudents: 0,
    presentToday: 0,
    lateToday: 0,
    avgConfidence: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const students = await apiFetch('/students');
        const logs = await apiFetch('/attendance');
        
        const today = new Date().toISOString().split('T')[0];
        const todayLogs = logs.filter((log: any) => log.date === today);
        
        const present = todayLogs.filter((d: any) => d.status === 'present').length;
        const late = todayLogs.filter((d: any) => d.status === 'late').length;
        const avgConf = todayLogs.length > 0 
          ? todayLogs.reduce((acc: number, d: any) => acc + d.confidence, 0) / todayLogs.length 
          : 0;
          
        setStats({
          totalStudents: students.length,
          presentToday: present,
          lateToday: late,
          avgConfidence: avgConf / 100 // Scale back to 0-1 for display
        });
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-10 pb-10 font-sans">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight leading-none">
            Classroom <span className="text-blue-600 underline decoration-blue-100 decoration-8 underline-offset-4">Command</span>
          </h2>
          <p className="text-slate-400 font-bold mt-4 uppercase tracking-widest text-xs">Analytical Overview • {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
        </div>
        
        <button 
          onClick={() => navigate('/app/attendance')}
          className="group flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-black shadow-2xl shadow-slate-200 hover:-translate-y-1 transition-all"
        >
          <Camera size={20} className="group-hover:scale-110 transition-transform" />
          START LIVE SESSIONS
        </button>
      </header>

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          label="Total Roster" 
          val={stats.totalStudents} 
          icon={Users} 
          trend="Stable"
          color="blue"
        />
        <StatCard 
          label="Attendance Today" 
          val={stats.presentToday} 
          icon={CheckCircle} 
          trend="+4%" 
          trendUp={true}
          color="emerald"
        />
        <StatCard 
          label="Late Entrants" 
          val={stats.lateToday} 
          icon={Clock} 
          trend="-2%" 
          trendUp={false}
          color="amber"
        />
        <StatCard 
          label="AI Recognition" 
          val={`${(stats.avgConfidence * 100).toFixed(0)}%`} 
          icon={TrendingUp} 
          trend="Optimized"
          color="indigo"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <Card className="lg:col-span-2 border-none shadow-2xl shadow-slate-200/50 rounded-[3rem] bg-white p-10">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Attendance Velocity</h3>
              <p className="text-slate-400 font-bold tracking-widest uppercase text-[10px] mt-1">Last 5 Sessions Performance</p>
            </div>
            <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-xl">
               <span className="w-2 h-2 rounded-full bg-blue-600" />
               <span className="text-[10px] font-black text-slate-900 uppercase">Growth Rate</span>
            </div>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 700 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '20px', 
                    border: 'none', 
                    boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
                    fontWeight: 800
                  }} 
                />
                <Area 
                  type="monotone" 
                  dataKey="attendance" 
                  stroke="#2563eb" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorValue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Sidebar Mini Grid */}
        <div className="space-y-8">
           <Card className="border-none bg-slate-900 text-white rounded-[2.5rem] p-10 relative overflow-hidden shadow-2xl shadow-slate-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full translate-x-10 -translate-y-10" />
              <div className="relative z-10 space-y-6">
                <AlertCircle className="text-blue-400" size={32} />
                <h4 className="text-2xl font-black leading-tight italic-none">Suspicious activity was flagged.</h4>
                <p className="text-slate-400 font-bold text-sm">3 unknown faces detected during the last morning session. Review logs now.</p>
                <button className="w-full bg-white text-slate-900 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-blue-50 transition-colors">
                  Investigate Logs
                </button>
              </div>
           </Card>

           <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-[2.5rem] bg-white p-10">
              <h4 className="text-lg font-black text-slate-900 mb-6 tracking-tight">Today's Timeline</h4>
              <div className="space-y-6">
                {[
                  { time: '08:00 AM', event: 'Morning Gate Open', status: 'done' },
                  { time: '09:15 AM', event: 'Biometric Syncing', status: 'pending' },
                  { time: '11:00 AM', event: 'Lunch Break Logout', status: 'upcoming' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 group">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full mt-1.5 ${
                        item.status === 'done' ? 'bg-blue-600' : 
                        item.status === 'pending' ? 'bg-amber-400' : 'bg-slate-200'
                      }`} />
                      {i < 2 && <div className="w-[2px] h-10 bg-slate-50 my-1" />}
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">{item.time}</p>
                      <p className="text-sm font-bold text-slate-900 mt-1">{item.event}</p>
                    </div>
                  </div>
                ))}
              </div>
           </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, val, icon: Icon, trend, trendUp, color }: any) {
  const colors: Record<string, string> = {
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
  };

  return (
    <Card className="border-none shadow-2xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-8 hover:-translate-y-1 transition-all group overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-20 -translate-x-4 -translate-y-4 rounded-full ${colors[color].split(' ')[0]}`} />
      <div className="relative z-10 flex flex-col h-full justify-between">
        <div className="flex items-center justify-between">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colors[color]}`}>
            <Icon size={24} />
          </div>
          <div className={`flex items-center gap-1 text-[10px] font-black uppercase tracking-widest ${
            trendUp === true ? 'text-emerald-500' : 
            trendUp === false ? 'text-rose-500' : 'text-slate-400'
          }`}>
            {trendUp === true && <ArrowUpRight size={14} />}
            {trendUp === false && <ArrowDownRight size={14} />}
            {trend}
          </div>
        </div>
        <div className="mt-8">
          <h4 className="text-4xl font-black text-slate-900 tracking-tighter">{val}</h4>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{label}</p>
        </div>
      </div>
    </Card>
  );
}
