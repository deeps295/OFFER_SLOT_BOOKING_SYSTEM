import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { Ticket, Menu, X, Moon, Sun, Search, User } from 'lucide-react';

export const MainLayout: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchRef, setSearchRef] = useState('');

  // Handle Dark Mode toggle
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchRef.trim()) {
      navigate(`/offers?search=${encodeURIComponent(searchRef)}`);
      setSearchRef('');
    }
  };

  return (
    <div className="flex flex-col min-h-screen transition-colors duration-300 bg-slate-50 dark:bg-[#0F172A] text-slate-800 dark:text-slate-100">
      
      {/* Sticky Navbar */}
      <nav className="sticky top-0 z-50 px-4 py-3 border-b glass-card-light dark:glass-card-dark border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 text-brand-purple dark:text-brand-violet font-extrabold text-xl font-sans tracking-wide">
            <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-purple to-brand-cyan text-white shadow-lg shadow-purple-500/20">
              <Ticket className="w-5 h-5" />
            </div>
            <span>Smart<span className="text-brand-cyan">Slot</span></span>
          </Link>

          {/* Search bar Desktop */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex items-center relative w-80">
            <input 
              type="text" 
              placeholder="Search offers or businesses..." 
              value={searchRef}
              onChange={(e) => setSearchRef(e.target.value)}
              className="w-full px-4 py-1.5 pl-10 text-sm rounded-full bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-700 dark:text-slate-200"
            />
            <Search className="absolute left-3 w-4 h-4 text-slate-400" />
          </form>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center space-x-6 font-medium text-sm">
            <Link 
              to="/offers" 
              className={`hover:text-brand-purple dark:hover:text-brand-violet transition-colors ${location.pathname === '/offers' ? 'text-brand-purple dark:text-brand-violet' : ''}`}
            >
              Browse Offers
            </Link>
            <Link 
              to="/lookup" 
              className={`hover:text-brand-purple dark:hover:text-brand-violet transition-colors ${location.pathname === '/lookup' ? 'text-brand-purple dark:text-brand-violet' : ''}`}
            >
              My Bookings
            </Link>
            
            {/* Dark Mode toggle */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:text-brand-purple dark:hover:text-brand-cyan transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Admin Login Portal */}
            <Link 
              to="/admin/login" 
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet hover:from-brand-violet hover:to-brand-purple text-white shadow-md shadow-purple-500/10 font-semibold transition-all hover:scale-105"
            >
              <User className="w-4 h-4" />
              <span>Admin Portal</span>
            </Link>
          </div>

          {/* Mobile Actions Container */}
          <div className="flex md:hidden items-center space-x-3">
            {/* Mobile dark mode */}
            <button 
              onClick={() => setDarkMode(!darkMode)}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Mobile menu toggle */}
            <button 
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-brand-purple hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Drawer */}
        {isOpen && (
          <div className="md:hidden mt-3 p-4 space-y-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
            <form onSubmit={handleSearchSubmit} className="flex items-center relative">
              <input 
                type="text" 
                placeholder="Search offers..." 
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                className="w-full px-4 py-2 pl-10 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 focus:outline-none text-sm text-slate-800 dark:text-slate-100"
              />
              <Search className="absolute left-3 w-4 h-4 text-slate-400" />
            </form>
            <div className="flex flex-col space-y-3 font-semibold text-sm">
              <Link 
                to="/offers" 
                onClick={() => setIsOpen(false)}
                className="py-1 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Browse Offers
              </Link>
              <Link 
                to="/lookup" 
                onClick={() => setIsOpen(false)}
                className="py-1 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                My Bookings
              </Link>
              <hr className="border-slate-200 dark:border-slate-800" />
              <Link 
                to="/admin/login" 
                onClick={() => setIsOpen(false)}
                className="flex items-center justify-center space-x-2 py-2.5 rounded-xl bg-gradient-to-r from-brand-purple to-brand-violet text-white text-center font-bold"
              >
                <User className="w-4 h-4" />
                <span>Admin Portal</span>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Modern Glowing Footer */}
      <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 py-8 px-4 text-slate-500 dark:text-slate-400 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 font-bold text-slate-800 dark:text-slate-200">
            <div className="p-1.5 rounded-lg bg-gradient-to-tr from-brand-purple to-brand-cyan text-white">
              <Ticket className="w-4 h-4" />
            </div>
            <span>SmartSlot Inc.</span>
          </div>
          <div className="flex items-center space-x-6 font-medium">
            <Link to="/offers" className="hover:text-brand-purple dark:hover:text-brand-cyan">Explore</Link>
            <Link to="/lookup" className="hover:text-brand-purple dark:hover:text-brand-cyan">Check Booking</Link>
            <Link to="/admin/login" className="hover:text-brand-purple dark:hover:text-brand-cyan">Merchant Login</Link>
          </div>
          <p className="text-xs">
            &copy; {new Date().getFullYear()} SmartSlot Booking. Powered by .NET 8 & React.
          </p>
        </div>
      </footer>
    </div>
  );
};
