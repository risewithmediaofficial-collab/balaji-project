import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { apiFetch } from './services/api';
import { User } from './types';

// Pages
import Dashboard from './components/dashboard/Dashboard';
import LiveAttendance from './components/attendance/LiveAttendance';
import StudentManagement from './components/students/StudentManagement';
import AIInsights from './components/dashboard/AIInsights';
import HomeworkModule from './components/homework/HomeworkModule';
import Settings from './components/settings/Settings';
import Reports from './components/reports/Reports';
import Login from './components/auth/Login';
import LandingPage from './components/landing/LandingPage';

// Layout
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    setLoading(true);
    const token = localStorage.getItem('token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    
    try {
      const userData = await apiFetch('/auth/me');
      setUser(userData);
    } catch (error) {
      console.error("Auth check failed:", error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50 text-slate-500 font-medium">
        Loading StudentFlow...
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={user ? <Navigate to="/app" /> : <Login onLoginSuccess={checkAuth} />} />
        
        {/* Protected App Routes */}
        <Route path="/app/*" element={
          !user ? <Navigate to="/login" /> : (
            <div className="flex h-screen bg-slate-50">
              <Sidebar user={user} onLogout={() => {
                  localStorage.removeItem('token');
                  setUser(null);
              }} />
              <div className="flex-1 flex flex-col overflow-hidden">
                <Navbar user={user} onLogout={() => {
                  localStorage.removeItem('token');
                  setUser(null);
                }} />
                <main className="flex-1 overflow-y-auto p-8">
                  <Routes>
                    <Route path="/" element={<Dashboard user={user} />} />
                    <Route path="/attendance" element={<LiveAttendance user={user} />} />
                    <Route path="/students" element={<StudentManagement user={user} />} />
                    <Route path="/insights" element={<AIInsights user={user} />} />
                    <Route path="/homework" element={<HomeworkModule user={user} />} />
                    <Route path="/reports" element={<Reports user={user} />} />
                    <Route path="/settings" element={<Settings user={user} />} />
                    <Route path="*" element={<Navigate to="/" />} />
                  </Routes>
                </main>
              </div>
            </div>
          )
        } />
      </Routes>
    </Router>
  );
}
