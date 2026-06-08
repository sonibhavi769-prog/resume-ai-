import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { Mail, Lock, User, ArrowRight, AlertCircle, Check, X } from 'lucide-react';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Password checklist state
  const [checklist, setChecklist] = useState({
    length: false,
    uppercase: false,
    lowercase: false,
    number: false,
    special: false
  });

  // Run checklist evaluation whenever password changes
  useEffect(() => {
    setChecklist({
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[@$!%*?&#]/.test(password)
    });
  }, [password]);

  const isPasswordValid = Object.values(checklist).every(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }

    if (!isPasswordValid) {
      setError('Please ensure your password meets all safety criteria');
      return;
    }

    setIsLoading(true);
    try {
      await register(name, email, password);
      navigate('/');
    } catch (err) {
      setError(err || 'Registration failed. Try using a different email.');
    } finally {
      setIsLoading(false);
    }
  };

  const checklistItem = (label, met) => (
    <div className="flex items-center gap-1.5 text-[10px] font-semibold transition-colors duration-200">
      {met ? (
        <Check className="h-3 w-3 text-emerald-500 shrink-0" />
      ) : (
        <X className="h-3 w-3 text-slate-400 dark:text-slate-600 shrink-0" />
      )}
      <span className={met ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 dark:text-slate-550'}>{label}</span>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-surface-textDark dark:text-white">Create Account</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Sign up to analyze and optimize your resume</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/30 p-3.5 text-xs text-red-600 dark:text-red-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Full Name</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-550">
              <User className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="premium-input pl-10"
              placeholder="John Doe"
              required
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Email */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Email Address</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-550">
              <Mail className="h-4 w-4" />
            </div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="premium-input pl-10"
              placeholder="john@example.com"
              required
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Password</label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-400 dark:text-slate-550">
              <Lock className="h-4 w-4" />
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="premium-input pl-10"
              placeholder="••••••••"
              required
              disabled={isLoading}
            />
          </div>
          
          {/* Real-time Checklist Grid */}
          {password && (
            <div className="mt-2.5 rounded-xl bg-slate-50 dark:bg-slate-900/30 border border-slate-200/60 dark:border-slate-800 p-3 grid grid-cols-2 gap-2">
              {checklistItem('Min 8 characters', checklist.length)}
              {checklistItem('One uppercase (A-Z)', checklist.uppercase)}
              {checklistItem('One lowercase (a-z)', checklist.lowercase)}
              {checklistItem('One number (0-9)', checklist.number)}
              {checklistItem('Special symbol (@$!%*?&#)', checklist.special)}
            </div>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="btn-primary w-full py-3.5 text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          disabled={isLoading || (password.length > 0 && !isPasswordValid)}
        >
          {isLoading ? (
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
          ) : (
            <>
              Sign Up
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-4">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary dark:text-secondary hover:underline">
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default Register;
