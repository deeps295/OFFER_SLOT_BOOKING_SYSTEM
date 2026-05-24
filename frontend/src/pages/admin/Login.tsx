import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuthStore } from '../../store/authStore';
import { authService } from '../../services/authService';
import { useToast } from '../../hooks/useToast';
import { Ticket, Mail, Lock, Loader2, ArrowLeft } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const loginStore = useAuthStore((state) => state.login);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'admin@smartbooking.com',
      password: 'admin123',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setLoading(true);
    try {
      const response = await authService.login(values.email, values.password);
      
      loginStore(
        { name: response.username, email: response.email, role: response.role },
        response.token
      );
      
      toast.success(`Welcome back, ${response.username}!`);
      navigate('/admin/dashboard');
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || 'Login failed. Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 bg-slate-950 text-[#F8FAFC] relative">
      
      {/* Background Neon Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-purple/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-brand-cyan/10 rounded-full blur-3xl" />

      {/* Back to Site link */}
      <Link 
        to="/" 
        className="absolute top-6 left-6 inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Public Site</span>
      </Link>

      <div className="w-full max-w-md space-y-8 relative z-10">
        
        {/* Logo and heading */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-brand-purple to-brand-cyan text-white shadow-xl shadow-purple-500/10 mb-2">
            <Ticket className="w-7 h-7" />
          </div>
          <h1 className="text-3xl font-black tracking-tight font-sans">Merchant Workspace</h1>
          <p className="text-xs text-slate-400 font-medium">Log in to manage promotional slots & view analytics.</p>
        </div>

        {/* Login Form card */}
        <div className="p-8 rounded-3xl border border-slate-800 bg-[#0F172A]/70 backdrop-blur-md shadow-2xl space-y-6">
          
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            
            {/* Email field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 block">Email Address</label>
              <div className="relative">
                <input
                  {...register('email')}
                  type="email"
                  placeholder="admin@smartbooking.com"
                  className="w-full px-4 py-2.5 pl-11 rounded-xl bg-slate-900 border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-200"
                />
                <Mail className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500" />
              </div>
              {errors.email && <p className="text-xs text-red-400 font-semibold">{errors.email.message}</p>}
            </div>

            {/* Password field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 block">Password</label>
              <div className="relative">
                <input
                  {...register('password')}
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 pl-11 rounded-xl bg-slate-900 border border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-200"
                />
                <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-500" />
              </div>
              {errors.password && <p className="text-xs text-red-400 font-semibold">{errors.password.message}</p>}
            </div>

            {/* Actions button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-brand-purple to-brand-violet text-white font-extrabold shadow-lg shadow-purple-500/20 hover:opacity-95 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                  <span>Authenticating...</span>
                </>
              ) : (
                <span>Log In</span>
              )}
            </button>

          </form>

          {/* Seed credentials indicator */}
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 text-[11px] leading-relaxed text-slate-400 space-y-1 text-center font-medium">
            <span className="text-brand-cyan font-bold uppercase tracking-wider block mb-0.5">Showcase Credentials</span>
            <p>Username: <span className="text-slate-200 font-bold">admin@smartbooking.com</span></p>
            <p>Password: <span className="text-slate-200 font-bold">admin123</span></p>
          </div>

        </div>

      </div>

    </div>
  );
};
