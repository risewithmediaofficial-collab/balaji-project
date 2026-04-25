import { useState, useEffect } from 'react';
import { 
  Download, 
  Search, 
  Filter, 
  Calendar,
  FileSpreadsheet,
  FileText,
  ChevronDown
} from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { apiFetch } from '../../services/api';
import { Attendance, User } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '../ui/table';
import { Badge } from '../ui/badge';

export default function Reports({ user }: { user: User }) {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRecords = async () => {
      try {
        const data = await apiFetch('/attendance');
        setRecords(data);
      } catch (err) {
        console.error("Failed to fetch reports", err);
      } finally {
        setLoading(false);
      }
    };

    fetchRecords();
  }, []);

  const exportToCSV = () => {
    const headers = ['Student Name', 'ID', 'Date', 'Time', 'Status', 'Confidence'];
    const rows = records.map(r => [
      r.student?.name || 'Unknown',
      r.student?.registerId || r.studentId,
      r.date,
      new Date(r.createdAt).toLocaleTimeString(),
      r.status,
      r.confidence
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + headers.join(",") + "\n"
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `attendance_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="space-y-8 font-sans pb-10">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">System Reports</h2>
          <p className="text-slate-500 font-medium mt-1">Export attendance logs and audit history for administration.</p>
        </div>
        
        <div className="flex items-center gap-3">
          <Button onClick={exportToCSV} className="h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl px-8 gap-3 font-bold shadow-xl shadow-slate-200">
            <Download size={20} />
            Export CSV
          </Button>
          <Button variant="outline" className="h-14 border-2 border-slate-100 rounded-2xl px-6 gap-3 font-bold text-slate-600">
            <FileText size={20} />
            PDF Export
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <Card className="border-none shadow-xl shadow-slate-200/40 rounded-3xl bg-white p-8">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Total Logs</p>
            <h3 className="text-4xl font-black text-slate-900 mt-2">{records.length}</h3>
            <div className="mt-4 flex items-center gap-2 text-emerald-500 text-sm font-bold">
              <Calendar size={16} /> 
              Last 30 Days
            </div>
         </Card>
         <Card className="border-none shadow-xl shadow-slate-200/40 rounded-3xl bg-white p-8">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Average Confidence</p>
            <h3 className="text-4xl font-black text-slate-900 mt-2">
              {(records.reduce((acc, r) => acc + (r.confidence || 0), 0) / (records.length || 1) * 100).toFixed(1)}%
            </h3>
            <div className="mt-4 flex items-center gap-2 text-blue-500 text-sm font-bold text-nowrap">
              <FileSpreadsheet size={16} /> 
              Biometric Accuracy
            </div>
         </Card>
         <Card className="border-none shadow-xl shadow-slate-200/40 rounded-3xl bg-white p-8">
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Flags Rate</p>
            <h3 className="text-4xl font-black text-slate-900 mt-2">
              {(records.filter(r => r.isSuspicious).length / (records.length || 1) * 100).toFixed(1)}%
            </h3>
            <div className="mt-4 flex items-center gap-2 text-rose-500 text-sm font-bold">
              <Filter size={16} /> 
              Needs Verification
            </div>
         </Card>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/40 rounded-[2.5rem] bg-white overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
          <div className="relative flex-1 max-w-md group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-slate-900 transition-colors" size={18} />
            <input 
              type="text" 
              placeholder="Search logs..."
              className="w-full h-12 bg-slate-50 border-none rounded-2xl pl-12 pr-6 text-sm font-medium focus:ring-2 focus:ring-slate-900 transition-all outline-none"
            />
          </div>
          <Button variant="ghost" className="gap-2 text-slate-500 font-bold">
            Filter by Date
            <ChevronDown size={18} />
          </Button>
        </div>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-none">
                <TableHead className="px-8 py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Student</TableHead>
                <TableHead className="py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Date</TableHead>
                <TableHead className="py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Timestamp</TableHead>
                <TableHead className="py-5 text-xs font-black text-slate-400 uppercase tracking-widest">Status</TableHead>
                <TableHead className="px-8 py-5 text-right text-xs font-black text-slate-400 uppercase tracking-widest">Accuracy</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((r, i) => (
                <TableRow key={r._id || r.id} className="border-slate-50 hover:bg-slate-50/10 transition-colors">
                  <TableCell className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-600">
                        {(r.student?.name || 'U').substring(0, 1)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{r.student?.name || 'Unknown Student'}</p>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{r.student?.registerId || 'NO-ID'}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-5 font-bold text-slate-500 uppercase tracking-widest text-[10px]">
                    {r.date}
                  </TableCell>
                  <TableCell className="py-5 font-bold text-slate-600">
                    {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </TableCell>
                  <TableCell className="py-5">
                     <Badge className={cn("rounded-xl border-none font-bold uppercase tracking-widest text-[10px] px-3 py-1", 
                       r.status === 'present' ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white')}>
                      {r.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-8 py-5 text-right font-black text-slate-900">
                    {(r.confidence || 0)}%
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {records.length === 0 && (
            <div className="py-20 text-center text-slate-300 font-bold italic">
              No records found in database.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
