import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useSelector } from 'react-redux';

// Layout
import Navbar from './components/layout/Navbar.jsx';

// Auth Pages
import LandingPage from './pages/LandingPageNew.jsx';
import AboutPage from './pages/AboutPage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import SignupPage from './pages/auth/SignupPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';
import VerifyEmailPage from './pages/auth/VerifyEmailPage.jsx';

// Dashboard Pages
import ClientDashboard from './pages/dashboard/ClientDashboard.jsx';
import FreelancerDashboard from './pages/dashboard/FreelancerDashboard.jsx';
import AdminDashboard from './pages/dashboard/AdminDashboard.jsx';

// Job Pages
import JobsPage from './pages/jobs/JobsPage.jsx';
import JobDetailPage from './pages/jobs/JobDetailPage.jsx';
import CreateJobPage from './pages/jobs/CreateJobPage.jsx';
import ApplyJobPage from './pages/jobs/ApplyJobPage.jsx';

// Profile Pages
import ProfilePage from './pages/profile/ProfilePage.jsx';
import EditProfilePage from './pages/profile/EditProfilePage.jsx';
import StaticPage from './pages/StaticPage.jsx';

// Other Pages
import ApplicationsPage from './pages/ApplicationsPage.jsx';
import PortfolioPage from './pages/PortfolioPage.jsx';
import ChatPage from './pages/ChatPage.jsx';
import NotificationsPage from './pages/NotificationsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import BlogPage from './pages/BlogPage.jsx';
import CareersPage from './pages/CareersPage.jsx';
import PressPage from './pages/PressPage.jsx';
import HelpCenterPage from './pages/HelpCenterPage.jsx';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage.jsx';
import TermsPage from './pages/TermsPage.jsx';
import ContactPage from './pages/ContactPage.jsx';
import FeedbackPage from './pages/FeedbackPage.jsx';
import AiMatchingPage from './pages/AiMatchingPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';
import Footer from './components/layout/Footer.jsx';
import GigsPage from './pages/GigsPage.jsx';
import FindFreelancersPage from './pages/FindFreelancersPage.jsx';

// Admin Pages
import AdminUsersPage from './pages/admin/AdminUsersPage.jsx';
import AdminJobsPage from './pages/admin/AdminJobsPage.jsx';
import AdminReportsPage from './pages/admin/AdminReportsPage.jsx';

// Protected Route Component
import ProtectedRoute from './components/ProtectedRoute.jsx';

const DashboardRedirect = () => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role === 'client') return <Navigate to="/dashboard/client" replace />;
  if (user?.role === 'freelancer') return <Navigate to="/dashboard/freelancer" replace />;
  if (user?.role === 'admin') return <Navigate to="/dashboard/admin" replace />;
  return <Navigate to="/login" replace />;
};

function ScrollToTop() {
  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);
  return null;
}

export default function App() {
  const { darkMode } = useSelector((state) => state.ui);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-white dark:bg-dark-900 text-gray-900 dark:text-gray-100 transition-colors duration-300 glassmorphism-app">
        <ScrollToTop />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: darkMode ? '#1e293b' : '#fff',
              color: darkMode ? '#f1f5f9' : '#0f172a',
              border: darkMode ? '1px solid rgba(255,255,255,0.1)' : '1px solid rgba(0,0,0,0.08)',
              borderRadius: '12px',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Routes>
          {/* ── Public Routes ───────────────────────────── */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/register/:role" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          <Route path="/jobs/:id" element={<JobDetailPage />} />
          <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/profile/:id" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
          <Route path="/freelancer/:id" element={<ProfilePage />} />
          <Route path="/portfolio/:id" element={<PortfolioPage />} />

          {/* ── Dashboard Redirect ───────────────────────── */}
          <Route path="/dashboard" element={<DashboardRedirect />} />

          {/* ── Freelancer Dashboard ─────────────────────── */}
          <Route
            path="/dashboard/freelancer"
            element={
              <ProtectedRoute role="freelancer">
                <FreelancerDashboard />
              </ProtectedRoute>
            }
          />

          {/* ── Client Dashboard ─────────────────────────── */}
          <Route
            path="/dashboard/client"
            element={
              <ProtectedRoute role="client">
                <ClientDashboard />
              </ProtectedRoute>
            }
          />

          {/* ── Admin Dashboard ──────────────────────────── */}
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ── Freelancer-only routes ───────────────────── */}
          <Route
            path="/jobs"
            element={
              <ProtectedRoute role="freelancer">
                <JobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/jobs/:id/apply"
            element={
              <ProtectedRoute role="freelancer">
                <ApplyJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/gigs"
            element={
              <ProtectedRoute role="freelancer">
                <GigsPage />
              </ProtectedRoute>
            }
          />

          {/* ── Client-only routes ───────────────────────── */}
          <Route
            path="/jobs/create"
            element={
              <ProtectedRoute role="client">
                <CreateJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/post-job"
            element={
              <ProtectedRoute role="client">
                <CreateJobPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/freelancers"
            element={
              <ProtectedRoute role="client">
                <FindFreelancersPage />
              </ProtectedRoute>
            }
          />

          {/* ── Common authenticated routes ──────────────── */}
          <Route
            path="/profile/edit"
            element={
              <ProtectedRoute>
                <EditProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <ApplicationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat/:conversationId"
            element={
              <ProtectedRoute>
                <ChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <ProtectedRoute>
                <AnalyticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-matching"
            element={
              <ProtectedRoute>
                <AiMatchingPage />
              </ProtectedRoute>
            }
          />

          {/* ── Admin routes ─────────────────────────────── */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute role="admin">
                <AdminUsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/jobs"
            element={
              <ProtectedRoute role="admin">
                <AdminJobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/reports"
            element={
              <ProtectedRoute role="admin">
                <AdminReportsPage />
              </ProtectedRoute>
            }
          />

          {/* ── Static / informational pages ─────────────── */}
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/press" element={<PressPage />} />
          <Route path="/help" element={<HelpCenterPage />} />
          <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
          <Route path="/terms-of-service" element={<TermsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/feedback" element={<FeedbackPage />} />
          <Route path="/privacy" element={<Navigate to="/privacy-policy" replace />} />
          <Route path="/terms" element={<Navigate to="/terms-of-service" replace />} />

          {/* ── 404 ──────────────────────────────────────── */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Footer />
      </div>
    </div>
  );
}
