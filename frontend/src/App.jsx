import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import AnalysisResult from './pages/AnalysisResult';

// Phase 3 Pages
import JdMatch from './pages/JdMatch';
import ResumeBuilder from './pages/ResumeBuilder';
import LinkedInOptimizer from './pages/LinkedInOptimizer';
import CoverLetterGenerator from './pages/CoverLetterGenerator';
import InterviewPrep from './pages/InterviewPrep';
import CompareReports from './pages/CompareReports';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes>
          {/* Public / Auth routes (redirect to dashboard if already logged in) */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Secure application routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/upload" element={<Upload />} />
              <Route path="/analysis/:id" element={<AnalysisResult />} />
              
              {/* Phase 3 Secure Routes */}
              <Route path="/jd-match" element={<JdMatch />} />
              <Route path="/builder" element={<ResumeBuilder />} />
              <Route path="/linkedin" element={<LinkedInOptimizer />} />
              <Route path="/cover-letter" element={<CoverLetterGenerator />} />
              <Route path="/interview-prep" element={<InterviewPrep />} />
              <Route path="/compare" element={<CompareReports />} />
            </Route>
          </Route>

          {/* Catch-all redirects */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
