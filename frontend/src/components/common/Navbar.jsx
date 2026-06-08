import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { 
  FileText, LayoutDashboard, UploadCloud, LogOut, Menu, X, User, ChevronDown,
  Sparkles, Linkedin, Target, Mail, HelpCircle, GitCompare, Sun, Moon
} from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const linkClass = (path) => {
    return `flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-tight transition-all duration-150 ${
      isActive(path)
        ? 'bg-slate-100 dark:bg-slate-800 text-primary dark:text-white border border-surface-borderLight dark:border-surface-borderDark'
        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border border-transparent'
    }`;
  };

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-surface-borderLight dark:border-surface-borderDark bg-white/90 dark:bg-surface-darkBg/90 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2 text-md font-bold text-slate-800 dark:text-white hover:opacity-90">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-sm-premium">
                <FileText className="h-4 w-4" />
              </div>
              <span className="tracking-tight">ATS<span className="text-primary font-extrabold dark:text-secondary">Resume</span></span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:block">
            <div className="flex items-center gap-1.5">
              <Link to="/" className={linkClass('/')}>
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              <Link to="/upload" className={linkClass('/upload')}>
                <UploadCloud className="h-3.5 w-3.5" />
                Analyze
              </Link>

              {/* Tools Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-tight transition-all duration-150 ${
                    isDropdownOpen || ['/builder', '/jd-match', '/linkedin', '/cover-letter', '/interview-prep', '/compare'].some(isActive)
                      ? 'bg-slate-100 dark:bg-slate-800 text-primary dark:text-white border border-surface-borderLight dark:border-surface-borderDark'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <Sparkles className="h-3.5 w-3.5 text-primary dark:text-secondary" />
                  Toolkit
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkCard p-1.5 shadow-lg-premium space-y-0.5">
                    <Link
                      to="/builder"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive('/builder') ? 'bg-slate-50 dark:bg-slate-900 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 text-primary dark:text-secondary" />
                      Resume Builder
                    </Link>
                    <Link
                      to="/jd-match"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive('/jd-match') ? 'bg-slate-50 dark:bg-slate-900 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Target className="h-3.5 w-3.5 text-slate-500" />
                      Job Match Score
                    </Link>
                    <Link
                      to="/linkedin"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive('/linkedin') ? 'bg-slate-50 dark:bg-slate-900 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Linkedin className="h-3.5 w-3.5 text-blue-500" />
                      LinkedIn Auditor
                    </Link>
                    <Link
                      to="/cover-letter"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive('/cover-letter') ? 'bg-slate-50 dark:bg-slate-900 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5 text-indigo-500" />
                      Cover Letter Generator
                    </Link>
                    <Link
                      to="/interview-prep"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive('/interview-prep') ? 'bg-slate-50 dark:bg-slate-900 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5 text-pink-500" />
                      Interview Coach
                    </Link>
                    <Link
                      to="/compare"
                      onClick={() => setIsDropdownOpen(false)}
                      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                        isActive('/compare') ? 'bg-slate-50 dark:bg-slate-900 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-900 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <GitCompare className="h-3.5 w-3.5 text-emerald-500" />
                      Version Compare
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* User Info, Theme Toggle & Actions */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-surface-borderLight dark:border-surface-borderDark hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors"
              title="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {user && (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl bg-slate-50 dark:bg-surface-darkCard px-3 py-1.5 border border-surface-borderLight dark:border-surface-borderDark">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white uppercase">
                    {user.name[0]}
                  </div>
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{user.name}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-xl border border-surface-borderLight dark:border-surface-borderDark hover:bg-rose-50 dark:hover:bg-rose-950/20 px-3.5 py-2 text-xs font-semibold text-slate-500 hover:text-rose-600 transition-all"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Logout
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-surface-borderLight dark:border-surface-borderDark text-slate-500 dark:text-slate-400 transition-colors"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-slate-900 hover:text-slate-200 focus:outline-none"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden border-b border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg px-6 pb-5 pt-3 space-y-2">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold ${
              isActive('/') ? 'bg-slate-100 dark:bg-slate-800 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
          <Link
            to="/upload"
            onClick={() => setIsOpen(false)}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-bold ${
              isActive('/upload') ? 'bg-slate-100 dark:bg-slate-800 text-primary dark:text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <UploadCloud className="h-4 w-4" />
            Analyze Resume
          </Link>

          <div className="border-t border-surface-borderLight dark:border-surface-borderDark my-2 pt-2">
            <span className="px-3 text-[10px] uppercase font-bold text-slate-400 tracking-wider">AI Toolkit</span>
            <div className="space-y-0.5 mt-1.5">
              <Link
                to="/builder"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive('/builder') ? 'text-primary dark:text-white bg-slate-50 dark:bg-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Resume Builder
              </Link>
              <Link
                to="/jd-match"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive('/jd-match') ? 'text-primary dark:text-white bg-slate-50 dark:bg-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Target className="h-3.5 w-3.5" />
                Job Description Match
              </Link>
              <Link
                to="/linkedin"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive('/linkedin') ? 'text-primary dark:text-white bg-slate-50 dark:bg-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Linkedin className="h-3.5 w-3.5" />
                LinkedIn Optimizer
              </Link>
              <Link
                to="/cover-letter"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive('/cover-letter') ? 'text-primary dark:text-white bg-slate-50 dark:bg-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                Cover Letter Generator
              </Link>
              <Link
                to="/interview-prep"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive('/interview-prep') ? 'text-primary dark:text-white bg-slate-50 dark:bg-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                Interview Prep Coach
              </Link>
              <Link
                to="/compare"
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium ${
                  isActive('/compare') ? 'text-primary dark:text-white bg-slate-50 dark:bg-slate-900' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <GitCompare className="h-3.5 w-3.5" />
                Version Compare
              </Link>
            </div>
          </div>

          {user && (
            <div className="border-t border-surface-borderLight dark:border-surface-borderDark pt-2 mt-2">
              <div className="flex items-center gap-3 px-3 py-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-white uppercase">
                  {user.name[0]}
                </div>
                <div>
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-250">{user.name}</div>
                  <div className="text-xs text-slate-400">{user.email}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setIsOpen(false);
                  handleLogout();
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
