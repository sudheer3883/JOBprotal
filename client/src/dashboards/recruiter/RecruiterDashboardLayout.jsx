import {
  FiHome,
  FiBriefcase,
  FiPlusSquare,
  FiLayers,
  FiInbox,
  FiUsers,
  FiBarChart2,
  FiBell,
  FiSettings,
} from 'react-icons/fi';
import DashboardLayout from '../../layouts/DashboardLayout';

const RECRUITER_NAV = [
  { to: '/recruiter/overview', label: 'Overview', icon: FiHome },
  { to: '/recruiter/company', label: 'Company Profile', icon: FiBriefcase },
  { to: '/recruiter/post-job', label: 'Post a Job', icon: FiPlusSquare },
  { to: '/recruiter/manage-jobs', label: 'Manage Jobs', icon: FiLayers },
  { to: '/recruiter/applications', label: 'Applications', icon: FiInbox },
  { to: '/recruiter/candidates', label: 'Candidates', icon: FiUsers },
  { to: '/recruiter/analytics', label: 'Analytics', icon: FiBarChart2 },
  { to: '/recruiter/notifications', label: 'Notifications', icon: FiBell },
  { to: '/recruiter/settings', label: 'Settings', icon: FiSettings },
];

const RecruiterDashboardLayout = () => (
  <DashboardLayout navItems={RECRUITER_NAV} portalLabel="Recruiter Studio" />
);

export default RecruiterDashboardLayout;
