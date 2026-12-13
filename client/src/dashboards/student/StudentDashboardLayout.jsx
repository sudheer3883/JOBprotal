import {
  FiHome,
  FiUser,
  FiBriefcase,
  FiAward,
  FiFileText,
  FiBookmark,
  FiUploadCloud,
  FiBell,
  FiSettings,
} from 'react-icons/fi';
import DashboardLayout from '../../layouts/DashboardLayout';

const STUDENT_NAV = [
  { to: '/student/overview', label: 'Overview', icon: FiHome },
  { to: '/student/profile', label: 'My Profile', icon: FiUser },
  { to: '/student/jobs', label: 'Browse Jobs', icon: FiBriefcase },
  { to: '/student/internships', label: 'Browse Internships', icon: FiAward },
  { to: '/student/applications', label: 'My Applications', icon: FiFileText },
  { to: '/student/saved-jobs', label: 'Saved Jobs', icon: FiBookmark },
  { to: '/student/resume', label: 'Resume Management', icon: FiUploadCloud },
  { to: '/student/notifications', label: 'Notifications', icon: FiBell },
  { to: '/student/settings', label: 'Settings', icon: FiSettings },
];

const StudentDashboardLayout = () => (
  <DashboardLayout navItems={STUDENT_NAV} portalLabel="Student Workspace" />
);

export default StudentDashboardLayout;
