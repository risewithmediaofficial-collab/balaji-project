import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Camera, 
  BarChart3, 
  BookOpen, 
  LogOut,
  GraduationCap,
  FileSpreadsheet,
  Settings,
  User as UserIcon
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { User } from '../../types';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

const navItems = [
  { icon: LayoutDashboard, label: 'Command Center', path: '/app' },
  { icon: Camera, label: 'Live Sessions', path: '/app/attendance' },
  { icon: Users, label: 'Directory', path: '/app/students' },
  { icon: FileSpreadsheet, label: 'Audit Logs', path: '/app/reports' },
  { icon: BookOpen, label: 'Homework Management', path: '/app/homework' },
  { icon: Settings, label: 'System Prefs', path: '/app/settings' },
];

export default function Sidebar({ user, onLogout }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    onLogout();
    navigate('/');
  };

  return (
    <aside className="w-80 bg-white border-r border-slate-100 flex flex-col font-sans shrink-0">
      <div className="p-10">
        <div className="flex items-center gap-4 group cursor-pointer" onClick={() => navigate('/')}>
          <div className="w-12 h-12 bg-slate-900 rounded-[1.2rem] flex items-center justify-center text-white shadow-xl shadow-slate-200 group-hover:rotate-12 transition-transform">
            <GraduationCap size={28} />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter leading-none">StudentFlow</h1>
            <p className="text-[10px] font-black text-blue-600 uppercase tracking-[0.2em] mt-1.5">v2.0 Professional</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-6 space-y-2 mt-4">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                'flex items-center gap-4 px-6 py-4 rounded-2xl transition-all duration-300 font-bold group',
                isActive 
                  ? 'bg-slate-900 text-white shadow-2xl shadow-slate-200' 
                  : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'
              )}
            >
              <item.icon size={20} className={cn(isActive ? 'text-white' : 'text-slate-300 group-hover:text-slate-900 transition-colors')} />
              <span className="text-sm tracking-tight">{item.label}</span>
              {isActive && (
                <motion.div 
                  layoutId="active-pill"
                  className="ml-auto w-1.5 h-1.5 bg-blue-500 rounded-full" 
                />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-8">
        <div className="bg-slate-50 rounded-[2rem] p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-slate-400 shadow-sm">
              <UserIcon size={20} />
            </div>
            <div className="overflow-hidden">
               <p className="text-xs font-black text-slate-900 truncate leading-none">{user.name}</p>
               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1 truncate">{user.email}</p>
            </div>
          </div>
          <button 
            onClick={handleSignOut}
            className="w-full h-12 flex items-center justify-center gap-3 bg-white hover:bg-rose-500 hover:text-white text-slate-400 rounded-xl py-3 text-xs font-black uppercase tracking-widest transition-all shadow-sm border border-slate-100"
          >
            <LogOut size={16} /> SIGN OUT
          </button>
        </div>
      </div>
    </aside>
  );
}
