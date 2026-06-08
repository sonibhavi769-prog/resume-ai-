import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/common/Navbar';

const DashboardLayout = () => {
  return (
    <div className="relative flex min-h-screen flex-col bg-surface-light dark:bg-surface-darkBg transition-colors duration-200">
      {/* Header Navbar */}
      <Navbar />

      {/* Main Page Content */}
      <main className="flex-1 px-6 py-10 lg:px-8 max-w-[1280px] mx-auto w-full">
        <Outlet />
      </main>

      {/* Standard Footer */}
      <footer className="border-t border-surface-borderLight dark:border-surface-borderDark bg-white dark:bg-surface-darkBg py-8 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-[1280px] px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} ATSResume. Designed for high-performance careers.</p>
          <div className="flex gap-6">
            <span className="hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer transition-colors">Terms of Service</span>
            <span className="hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer transition-colors">Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DashboardLayout;
