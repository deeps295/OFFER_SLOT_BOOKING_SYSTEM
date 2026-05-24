import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Tag, 
  CalendarDays, 
  BookOpen, 
  Store, 
  BarChart3, 
  LogOut, 
  Ticket,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useToast } from '../hooks/useToast';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  // Check auth
  useEffect(() => {
    if (!isAuthenticated) {
      toast.warning('Please log in to access the merchant dashboard.');
      navigate('/admin/login');
    }
  }, [isAuthenticated, navigate]);

  // Dark mode trigger
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully.');
    navigate('/admin/login');
  };

  const navLinks = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Manage Offers', path: '/admin/offers', icon: Tag },
    { label: 'Manage Slots', path: '/admin/slots', icon: CalendarDays },
    { label: 'Manage Bookings', path: '/admin/bookings', icon: BookOpen },
    { label: 'Business Profile', path: '/admin/profile', icon: Store },
    { label: 'Detailed Analytics', path: '/admin/analytics', icon: BarChart3 }
  ];

  if (!isAuthenticated) return null;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100">
      
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-slate-200 dark:border-slate-800 glass-card-light dark:glass-card-dark shrink-0">
        
        {/* Brand Header */}
        <div className="flex items-center space-x-2 px-6 py-6 border-b border-slate-200 dark:border-slate-800">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-cyan text-white shadow-lg shadow-purple-500/20">
            <Ticket className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl font-sans tracking-wide">
            Smart<span className="text-brand-cyan">Merchant</span>
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive 
                    ? 'bg-gradient-to-r from-brand-purple to-brand-violet text-white shadow-md shadow-purple-500/10 scale-102' 
                    : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer info & Logout */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center space-x-3 px-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-brand-purple to-brand-cyan flex items-center justify-center text-white font-extrabold text-xs">
              {user?.name.charAt(0) || 'A'}
            </div>
            <div className="truncate">
              <p className="text-xs font-bold truncate">{user?.name || 'Admin User'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Header bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between lg:justify-end px-6 py-4 border-b border-slate-200 dark:border-slate-800 glass-card-light dark:glass-card-dark">
          
          {/* Mobile Menu Trigger */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Right Header Actions */}
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-xs font-medium text-slate-500 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors">
              View Public Site
            </Link>

            {/* Dark Mode toggle */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {/* Merchant Indicator badge */}
            <div className="hidden sm:block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-bold text-xs">
              Live Terminal
            </div>
          </div>
        </header>

        {/* Page children */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Drawer Navigation */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsOpen(false)} />
          
          <div className="relative flex flex-col w-64 max-w-xs bg-white dark:bg-slate-950 border-r border-slate-200 dark:border-slate-800 p-6 space-y-6">
            <button 
              onClick={() => setIsOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-lg text-slate-400"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 pb-4 border-b border-slate-200 dark:border-slate-800">
              <Ticket className="w-5 h-5 text-brand-purple" />
              <span className="font-extrabold text-lg">SmartMerchant</span>
            </div>

            <nav className="flex-1 space-y-1.5">
              {navLinks.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setIsOpen(false)}
                    className={`flex items-center space-x-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive 
                        ? 'bg-gradient-to-r from-brand-purple to-brand-violet text-white' 
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-xs font-bold px-2">{user?.name}</p>
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-3 w-full px-4 py-2.5 rounded-xl text-xs font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
