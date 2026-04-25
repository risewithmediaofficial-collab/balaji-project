import { useState } from 'react';
import { 
  User as UserIcon, 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Globe, 
  Palette,
  CreditCard,
  Check
} from 'lucide-react';
import { motion } from 'motion/react';
import { User } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

export default function Settings({ user }: { user: User }) {
  const [activeTab, setActiveTab] = useState('profile');

  const menuItems = [
    { id: 'profile', label: 'Profile Settings', icon: UserIcon },
    { id: 'security', label: 'Security & Auth', icon: Shield },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'billing', label: 'SaaS Subscription', icon: CreditCard },
  ];

  return (
    <div className="space-y-8 font-sans pb-10">
      <header>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">System Settings</h2>
        <p className="text-slate-500 font-medium mt-1">Manage your account, institutional data, and system preferences.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Navigation */}
        <aside className="w-full lg:w-80 shrink-0">
          <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-4">
            <div className="space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-bold ${
                    activeTab === item.id 
                      ? 'bg-slate-900 text-white shadow-lg shadow-slate-200' 
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <item.icon size={20} />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </Card>
        </aside>

        {/* Content Area */}
        <div className="flex-1 space-y-8">
          {activeTab === 'profile' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white overflow-hidden">
                <div className="h-40 bg-gradient-to-r from-blue-600 to-indigo-600 p-8 flex items-end">
                  <div className="flex items-center gap-6 translate-y-12">
                    <div className="w-32 h-32 rounded-[2.5rem] bg-white p-1 shadow-2xl">
                      <div className="w-full h-full rounded-[2.2rem] bg-slate-100 flex items-center justify-center text-slate-400">
                        <UserIcon size={48} />
                      </div>
                    </div>
                    <div className="text-white">
                      <h3 className="text-2xl font-black">{user.name}</h3>
                      <p className="font-bold text-white/70 uppercase tracking-widest text-xs">{user.role}</p>
                    </div>
                  </div>
                </div>
                
                <CardContent className="p-10 pt-20 space-y-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                      <Input defaultValue={user.name} className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                      <Input defaultValue={user.email} disabled className="h-14 rounded-2xl bg-slate-50 border-none font-bold opacity-60" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Institution</label>
                      <Input defaultValue="Global University of Science" className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-1">Staff ID</label>
                      <Input defaultValue="ST-2024-88" className="h-14 rounded-2xl bg-slate-50 border-none font-bold" />
                    </div>
                  </div>
                  
                  <div className="pt-6 border-t border-slate-50 flex justify-end">
                    <Button className="h-14 bg-slate-900 text-white px-10 rounded-2xl font-bold shadow-xl shadow-slate-200">
                      Save Changes
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'billing' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-10">
                <div className="flex flex-col md:flex-row gap-10 items-center">
                  <div className="flex-1 space-y-4">
                    <Badge className="bg-indigo-50 text-indigo-600 rounded-lg border-none px-4 py-2 font-black uppercase tracking-widest text-[10px]">Current Plan</Badge>
                    <h3 className="text-4xl font-black text-slate-900">Education Pro</h3>
                    <p className="text-lg text-slate-500 font-medium leading-relaxed">
                      Your institution is currently on the Pro plan with 1,280/5,000 active student slots used.
                    </p>
                    <div className="pt-4 flex items-center gap-2 font-bold text-slate-400">
                      <Check className="text-emerald-500" size={20} />
                      Next billing date: June 12, 2024
                    </div>
                  </div>
                  <div className="w-full md:w-auto">
                    <Button className="h-16 px-10 bg-slate-900 text-white rounded-2xl font-bold text-lg shadow-2xl shadow-slate-300">
                      Manage Plan
                    </Button>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-emerald-500 text-white p-10 space-y-6">
                    <h4 className="text-xl font-black uppercase tracking-widest text-emerald-100">Annual Savings</h4>
                    <h5 className="text-5xl font-black">$4,200 <span className="text-2xl font-medium tracking-normal text-emerald-100">Saved</span></h5>
                    <p className="font-bold opacity-80 leading-relaxed">By choosing annual billing, your institution saved over 20% compared to monthly plans.</p>
                 </Card>
                 <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-10 space-y-6 border-2 border-slate-100">
                    <h4 className="text-xl font-black uppercase tracking-widest text-slate-400">Upgrade Required?</h4>
                    <p className="text-slate-500 font-bold leading-relaxed">Add AI-driven classroom predictive analysis for just $50/mo per department.</p>
                    <Button variant="outline" className="w-full h-14 rounded-2xl border-2 border-slate-100 hover:bg-slate-50 font-black text-slate-900">
                      Explore Add-ons
                    </Button>
                 </Card>
              </div>
            </motion.div>
          )}

          {activeTab === 'notifications' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white p-10 overflow-hidden">
                <CardTitle className="text-2xl font-black mb-8">Notification Preferences</CardTitle>
                <div className="space-y-6">
                  {[
                    { title: "Attendance Alerts", desc: "Notify when a student is flagged as suspicious three times." },
                    { title: "Weekly Summary", desc: "Receive a weekly AI-generated performance report." },
                    { title: "System Updates", desc: "Stay informed about new SaaS features and maintenance." },
                    { title: "Parent Feedbacks", desc: "Get notified when parents submit inquiries." }
                  ].map((n, i) => (
                    <div key={i} className="flex items-center justify-between py-6 border-b border-slate-50 last:border-none">
                      <div className="max-w-md">
                        <h4 className="font-bold text-slate-900">{n.title}</h4>
                        <p className="text-sm text-slate-400 font-medium">{n.desc}</p>
                      </div>
                      <div className="w-14 h-8 bg-emerald-500 rounded-full relative cursor-pointer shadow-inner">
                        <div className="absolute top-1 right-1 w-6 h-6 bg-white rounded-full shadow-md" />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
