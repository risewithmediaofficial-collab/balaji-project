import React, { useState } from 'react';
import { motion } from 'motion/react';
import { apiFetch } from '../../services/api';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/card';
import { LogIn, UserPlus, GraduationCap } from 'lucide-react';

export default function Login({ onLoginSuccess }: { onLoginSuccess: () => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email || !password || (isRegister && !name)) {
      setError("Please fill in all required fields.");
      return;
    }
    
    setLoading(true);
    try {
      let data;
      if (isRegister) {
        data = await apiFetch('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ email, password, name, role: 'teacher' })
        });
      } else {
        data = await apiFetch('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password })
        });
      }
      
      if (data.token) {
        localStorage.setItem('token', data.token);
        onLoginSuccess();
      }
    } catch (err: any) {
      console.error("Authentication failed:", err);
      setError(err.message || "Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] p-4 font-sans">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <Card className="w-full max-w-md border-none shadow-2xl shadow-slate-200/50 rounded-3xl overflow-hidden">
          <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
          <CardHeader className="pt-10 pb-6 text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shadow-sm">
              <GraduationCap size={40} />
            </div>
            <div className="space-y-1">
              <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">StudentFlow</CardTitle>
              <CardDescription className="text-slate-500 font-medium tracking-normal">
                Next-gen Classroom Management System
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="pb-6 px-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 rounded-xl font-medium">
                  {error}
                </div>
              )}
              {isRegister && (
                <div className="space-y-2">
                  <Input 
                    type="text" 
                    placeholder="Full Name" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-12 rounded-xl"
                    required={isRegister}
                  />
                </div>
              )}
              <div className="space-y-2">
                <Input 
                  type="email" 
                  placeholder="Email Address" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 rounded-xl"
                  required
                />
              </div>
              <div className="space-y-2">
                <Input 
                  type="password" 
                  placeholder="Password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl"
                  required
                />
              </div>
              
              <Button 
                type="submit"
                disabled={loading}
                className="w-full mt-4 h-14 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl flex items-center justify-center gap-3 text-lg font-semibold transition-all transform hover:scale-[1.02] active:scale-95 shadow-xl shadow-slate-200"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    {isRegister ? <UserPlus size={20} /> : <LogIn size={20} />}
                    {isRegister ? 'Register Account' : 'Sign In'}
                  </>
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="pb-8 px-8 flex flex-col items-center gap-4">
            <p className="text-sm text-slate-500 font-medium">
              {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
              <button 
                type="button"
                onClick={() => setIsRegister(!isRegister)}
                className="text-blue-600 font-semibold hover:underline"
              >
                {isRegister ? "Sign In" : "Register"}
              </button>
            </p>
            <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">
              Secured by Custom JWT Auth
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
