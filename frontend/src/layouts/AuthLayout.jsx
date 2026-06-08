import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import { FileText } from 'lucide-react';

const AuthLayout = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-surface-light dark:bg-surface-darkBg">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 dark:border-slate-800 border-t-primary dark:border-t-secondary"></div>
      </div>
    );
  }

  // If already authenticated, redirect straight to dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-light dark:bg-surface-darkBg px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="flex flex-col items-center justify-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm-premium">
            <FileText className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-surface-textDark dark:text-white">
            ATS Resume Analyzer
          </h2>
          <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
            Optimize your resume for applicant tracking systems using AI
          </p>
        </div>

        {/* Content Card */}
        <div className="premium-card p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
