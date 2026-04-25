import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { apiFetch } from '../../services/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { User } from '../../types';
import { Brain, Zap, Target, ShieldAlert } from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

const data = [
  { name: 'On Time', value: 75 },
  { name: 'Late', value: 15 },
  { name: 'Excused', value: 7 },
  { name: 'Absent', value: 3 },
];

const riskData = [
  { name: 'Student A', risk: 85, trend: 'up' },
  { name: 'Student B', risk: 45, trend: 'down' },
  { name: 'Student C', risk: 12, trend: 'down' },
  { name: 'Student D', risk: 68, trend: 'up' },
];

export default function AIInsights({ user }: { user: User }) {
  const [attendanceData, setAttendanceData] = useState(data);
  const [riskDataState, setRiskDataState] = useState(riskData);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const students = await apiFetch('/students');
        const logs = await apiFetch('/attendance');
        
        let present = 0, late = 0, absent = 0;
        logs.forEach((log: any) => {
          if (log.status === 'present') present++;
          if (log.status === 'late') late++;
          if (log.status === 'absent') absent++;
        });
        
        if (logs.length > 0) {
          setAttendanceData([
            { name: 'On Time', value: present },
            { name: 'Late', value: late },
            { name: 'Absent', value: absent },
          ]);
        }
        
        const studentStats = students.map((s: any) => {
          const sLogs = logs.filter((l: any) => (l.student?._id === s._id || l.student === s._id));
          const sPresent = sLogs.filter((l: any) => l.status === 'present').length;
          const total = sLogs.length || 1;
          const risk = 100 - Math.round((sPresent / total) * 100);
          return { name: s.name, risk, trend: risk > 50 ? 'up' : 'down' };
        }).sort((a: any, b: any) => b.risk - a.risk).slice(0, 4);
        
        if (studentStats.length > 0) setRiskDataState(studentStats);
      } catch (e) {
         console.error(e);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="space-y-8 font-sans pb-10">
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-4">
          AI Analytics & Insights
          <Badge className="bg-indigo-600 text-white rounded-lg border-none px-3 py-1 text-xs uppercase tracking-widest font-black">Beta</Badge>
        </h2>
        <p className="text-slate-500 font-medium mt-1">Predictive analysis and pattern recognition for student performance.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <Card className="md:col-span-1 border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-10 pb-0">
             <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
              <Brain size={32} />
            </div>
            <CardTitle className="text-2xl font-black text-slate-900">Attendance Mix</CardTitle>
          </CardHeader>
          <CardContent className="h-72 p-6 pt-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={attendanceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {attendanceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-4 px-4 pb-4">
              {attendanceData.map((item, i) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                  <span className="text-xs font-bold text-slate-500">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2 border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-slate-900 text-white p-2">
          <CardHeader className="p-10 py-8">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-black">Performance Outlook</CardTitle>
                <p className="text-slate-400 font-medium mt-1">Class-wide prediction based on consistency</p>
              </div>
              <Zap className="text-amber-400" size={32} />
            </div>
          </CardHeader>
          <CardContent className="h-80 p-8 pt-0">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 h-full items-end pb-8">
              {[80, 45, 92, 67, 88, 74].map((h, i) => (
                <div key={i} className="flex flex-col items-center gap-4">
                  <div 
                    className="w-full bg-gradient-to-t from-blue-600 to-indigo-400 rounded-2xl shadow-lg shadow-blue-500/20" 
                    style={{ height: `${h}%` }}
                  />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">W0{i+1}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-10">
          <div className="flex items-center gap-4 mb-8 text-rose-500">
            <ShieldAlert size={32} />
            <h3 className="text-2xl font-black text-slate-900 tracking-tight">Risk Attrition Score</h3>
          </div>
          <div className="space-y-6">
            {riskDataState.map((student) => (
              <div key={student.name} className="space-y-2">
                <div className="flex justify-between text-sm font-bold">
                  <span className="text-slate-700">{student.name}</span>
                  <span className={student.risk > 70 ? 'text-rose-500' : 'text-emerald-500'}>{student.risk}% Risk</span>
                </div>
                <div className="h-3 w-full bg-slate-50 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${student.risk}%` }}
                    className={`h-full rounded-full ${student.risk > 70 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-10 flex flex-col justify-center items-center text-center space-y-6">
          <div className="w-24 h-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center text-emerald-600">
            <Target size={48} />
          </div>
          <div>
            <h3 className="text-2xl font-black text-slate-900">Optimization Goal</h3>
            <p className="text-slate-500 font-medium max-w-xs mt-2">You are 15% away from your class attendance target of 95%.</p>
          </div>
          <Button className="h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl px-10 font-bold text-lg shadow-xl shadow-emerald-200 transition-all transform hover:scale-[1.05]">
            Generate Strategy
          </Button>
        </Card>
      </div>
    </div>
  );
}
