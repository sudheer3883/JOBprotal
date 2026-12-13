import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ProtectedRoute, GuestRoute } from './routes/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import HomePage from './pages/HomePage';
import AboutPage from './pages/AboutPage';
import JobsPage from './pages/JobsPage';
import InternshipsPage from './pages/InternshipsPage';
import JobDetailsPage from './pages/JobDetailsPage';
import CompaniesPage from './pages/CompaniesPage';
import CompanyDetailsPage from './pages/CompanyDetailsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import ContactPage from './pages/ContactPage';
import FaqPage from './pages/FaqPage';
import NotFoundPage from './pages/NotFoundPage';

import StudentDashboardLayout from './dashboards/student/StudentDashboardLayout';
import StudentOverview from './dashboards/student/StudentOverview';
import StudentProfilePage from './dashboards/student/StudentProfilePage';
import {
  StudentBrowseJobs,
  StudentBrowseInternships,
} from './dashboards/student/StudentBrowseOpportunities';
import StudentApplications from './dashboards/student/StudentApplications';
import StudentSavedJobs from './dashboards/student/StudentSavedJobs';
import StudentResumePage from './dashboards/student/StudentResumePage';

import RecruiterDashboardLayout from './dashboards/recruiter/RecruiterDashboardLayout';
import RecruiterOverview from './dashboards/recruiter/RecruiterOverview';
import RecruiterCompanyPage from './dashboards/recruiter/RecruiterCompanyPage';
import RecruiterPostJobPage from './dashboards/recruiter/RecruiterPostJobPage';
import RecruiterManageJobsPage from './dashboards/recruiter/RecruiterManageJobsPage';
import RecruiterApplicationsPage from './dashboards/recruiter/RecruiterApplicationsPage';
import RecruiterCandidatesPage from './dashboards/recruiter/RecruiterCandidatesPage';
import RecruiterAnalyticsPage from './dashboards/recruiter/RecruiterAnalyticsPage';

import AdminDashboardLayout from './dashboards/admin/AdminDashboardLayout';
import AdminOverview from './dashboards/admin/AdminOverview';
import AdminUsersPage from './dashboards/admin/AdminUsersPage';
import AdminCompaniesPage from './dashboards/admin/AdminCompaniesPage';
import AdminJobsPage from './dashboards/admin/AdminJobsPage';
import AdminMessagesPage from './dashboards/admin/AdminMessagesPage';

import NotificationsPanel from './components/NotificationsPanel';
import AccountSettingsPanel from './components/AccountSettingsPanel';

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NotificationProvider>
          <Routes>
            {/* Public Website Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/jobs" element={<JobsPage />} />
              <Route path="/internships" element={<InternshipsPage />} />
              <Route path="/jobs/:id" element={<JobDetailsPage />} />
              <Route path="/internships/:id" element={<JobDetailsPage />} />
              <Route path="/companies" element={<CompaniesPage />} />
              <Route path="/companies/:id" element={<CompanyDetailsPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />

              <Route
                path="/login"
                element={
                  <GuestRoute>
                    <LoginPage />
                  </GuestRoute>
                }
              />
              <Route
                path="/auth/student"
                element={
                  <GuestRoute>
                    <LoginPage defaultRole="student" />
                  </GuestRoute>
                }
              />
              <Route
                path="/auth/recruiter"
                element={
                  <GuestRoute>
                    <LoginPage defaultRole="recruiter" />
                  </GuestRoute>
                }
              />
              <Route
                path="/auth/admin"
                element={
                  <GuestRoute>
                    <LoginPage defaultRole="admin" />
                  </GuestRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <GuestRoute>
                    <RegisterPage />
                  </GuestRoute>
                }
              />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Student Dashboard */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<StudentOverview />} />
              <Route path="profile" element={<StudentProfilePage />} />
              <Route path="jobs" element={<StudentBrowseJobs />} />
              <Route path="internships" element={<StudentBrowseInternships />} />
              <Route path="applications" element={<StudentApplications />} />
              <Route path="saved-jobs" element={<StudentSavedJobs />} />
              <Route path="resume" element={<StudentResumePage />} />
              <Route path="notifications" element={<NotificationsPanel />} />
              <Route path="settings" element={<AccountSettingsPanel />} />
            </Route>

            {/* Recruiter Dashboard */}
            <Route
              path="/recruiter"
              element={
                <ProtectedRoute allowedRoles={['recruiter']}>
                  <RecruiterDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<RecruiterOverview />} />
              <Route path="company" element={<RecruiterCompanyPage />} />
              <Route path="post-job" element={<RecruiterPostJobPage />} />
              <Route path="edit-job/:id" element={<RecruiterPostJobPage />} />
              <Route path="manage-jobs" element={<RecruiterManageJobsPage />} />
              <Route path="applications" element={<RecruiterApplicationsPage />} />
              <Route path="candidates" element={<RecruiterCandidatesPage />} />
              <Route path="analytics" element={<RecruiterAnalyticsPage />} />
              <Route path="notifications" element={<NotificationsPanel />} />
              <Route path="settings" element={<AccountSettingsPanel />} />
            </Route>

            {/* Admin Dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<AdminOverview />} />
              <Route path="students" element={<AdminUsersPage role="student" title="Manage Students" />} />
              <Route path="recruiters" element={<AdminUsersPage role="recruiter" title="Manage Recruiters" />} />
              <Route path="companies" element={<AdminCompaniesPage />} />
              <Route path="jobs" element={<AdminJobsPage reportedOnly={false} />} />
              <Route path="reports" element={<AdminJobsPage reportedOnly={true} />} />
              <Route path="contacts" element={<AdminMessagesPage />} />
              <Route path="settings" element={<AccountSettingsPanel />} />
            </Route>
          </Routes>

          <ToastContainer position="top-right" autoClose={3200} hideProgressBar={false} newestOnTop />
        </NotificationProvider>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
