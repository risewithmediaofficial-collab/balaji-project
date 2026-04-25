import { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Filter,
  MoreVertical,
  ArrowRight,
  ClipboardList
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { apiFetch } from '../../services/api';
import { Assignment, User } from '../../types';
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

interface HomeworkModuleProps {
  user: User;
}

export default function HomeworkModule({ user }: HomeworkModuleProps) {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Form State
  const [newAssignment, setNewAssignment] = useState({ title: '', description: '', dueDate: '' });

  const fetchAssignments = async () => {
    try {
      const data = await apiFetch('/homework');
      setAssignments(data);
    } catch (err) {
      console.error("Failed to fetch homeworks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleAddAssignment = async () => {
    if (!newAssignment.title || !newAssignment.dueDate) return;
    
    try {
      const added = await apiFetch('/homework', {
        method: 'POST',
        body: JSON.stringify(newAssignment)
      });
      setAssignments(prev => [...prev, added].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()));
      setIsAddDialogOpen(false);
      setNewAssignment({ title: '', description: '', dueDate: '' });
    } catch (err) {
      console.error("Failed to create homework", err);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await apiFetch(`/homework/${id}`, { method: 'DELETE' });
      setAssignments(prev => prev.filter(a => (a as any)._id !== id && a.id !== id));
    } catch (err) {
      console.error("Failed to delete homework", err);
    }
  };

  const filtered = assignments.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-10 pb-10 font-sans">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-none italic-none">Resource Hub</h2>
          <p className="text-slate-400 font-bold text-xs uppercase tracking-widest mt-2">Active Assignments • {assignments.length} Tasks Tracked</p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative group w-64 md:w-80">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search assignments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-14 bg-white border-2 border-slate-50 rounded-2xl pl-12 pr-6 text-sm font-bold focus:border-slate-900 transition-all outline-none shadow-sm"
            />
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger render={<Button className="h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl px-8 gap-3 font-black shadow-2xl shadow-slate-200" />}>
                <Plus size={20} />
                CREATE TASK
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-[2.5rem] border-none shadow-2xl p-8 bg-white">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black text-slate-900 tracking-tight italic-none">Assign New Task</DialogTitle>
                <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-2">Classroom Deliverables</p>
              </DialogHeader>
              <div className="space-y-6 mt-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                  <Input 
                    placeholder="e.g. AI Ethics Research" 
                    value={newAssignment.title}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, title: e.target.value }))}
                    className="h-14 rounded-2xl bg-slate-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Deadline Date</label>
                  <Input 
                    type="date"
                    value={newAssignment.dueDate}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, dueDate: e.target.value }))}
                    className="h-14 rounded-2xl bg-slate-50 border-none font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Task Specification</label>
                  <textarea 
                    placeholder="Details about the assignment..."
                    value={newAssignment.description}
                    onChange={(e) => setNewAssignment(prev => ({ ...prev, description: e.target.value }))}
                    className="w-full min-h-[120px] p-4 rounded-2xl bg-slate-50 border-none font-bold text-sm focus:ring-2 focus:ring-slate-900 transition-all outline-none resize-none"
                  />
                </div>
              </div>
              <div className="mt-8 flex gap-3">
                <Button variant="ghost" className="flex-1 rounded-2xl font-bold" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                <Button className="flex-[2] h-14 bg-slate-900 text-white rounded-2xl font-black shadow-xl shadow-slate-200" onClick={handleAddAssignment}>
                  PUBLISH TASK
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </header>

      {/* Assignment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <AnimatePresence>
          {filtered.map((assignment, i) => (
            <motion.div
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              key={assignment.id}
            >
              <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white group hover:-translate-y-2 transition-all duration-500 overflow-hidden flex flex-col h-full">
                <div className="p-8 space-y-6 flex-1">
                  <div className="flex items-start justify-between">
                    <div className="w-14 h-14 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all duration-500">
                      <ClipboardList size={28} />
                    </div>
                    <Badge variant="outline" className="rounded-xl bg-slate-50 border-none font-black text-slate-400 uppercase tracking-widest text-[9px] px-3 py-1.5 flex items-center gap-2">
                      <Clock size={12} />
                      Due on {new Date(assignment.dueDate).toLocaleDateString()}
                    </Badge>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-tight italic-none group-hover:text-blue-600 transition-colors uppercase">
                      {assignment.title}
                    </h3>
                    <p className="text-slate-500 font-bold text-sm leading-relaxed line-clamp-3">
                      {assignment.description || "No specific details provided for this task."}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 mt-auto flex items-center gap-2">
                   <button 
                     onClick={() => handleDelete((assignment as any)._id || assignment.id)}
                     className="w-12 h-14 rounded-2xl hover:bg-rose-500 hover:text-white text-slate-400 transition-all flex items-center justify-center"
                   >
                     <Trash2 size={20} />
                   </button>
                   <button className="flex-1 h-14 bg-white hover:bg-slate-900 hover:text-white text-slate-900 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all flex items-center justify-center gap-2">
                     View Submissions <ArrowRight size={14} />
                   </button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {!loading && filtered.length === 0 && (
        <div className="py-40 text-center space-y-6">
           <div className="w-24 h-24 bg-slate-50 rounded-[2.5rem] flex items-center justify-center text-slate-200 mx-auto border-2 border-dashed border-slate-200">
             <BookOpen size={48} />
           </div>
           <div>
             <p className="text-slate-400 font-bold">No active assignments found.</p>
             <p className="text-slate-300 text-sm font-medium">Click "Create Task" to get started.</p>
           </div>
        </div>
      )}
    </div>
  );
}

function Trash2({ size, className }: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
  );
}
