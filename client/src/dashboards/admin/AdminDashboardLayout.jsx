import {
  FiHome,
  FiUsers,
  FiUserCheck,
  FiBriefcase,
  FiLayers,
  FiFlag,
  FiMail,
  FiSettings,
} from 'react-icons/fi';
import DashboardLayout from '../../layouts/DashboardLayout';

const ADMIN_NAV = [
  { to: '/admin/overview', label: 'Analytics Overview', icon: FiHome },
  { to: '/admin/students', label: 'Manage Students', icon: FiUsers },
  { to: '/admin/recruiters', label: 'Manage Recruiters', icon: FiUserCheck },
  { to: '/admin/companies', label: 'Manage Companies', icon: FiBriefcase },
  { to: '/admin/jobs', label: 'Manage Jobs', icon: FiLayers },
  { to: '/admin/reports', label: 'Reported Jobs', icon: FiFlag },
  { to: '/admin/contacts', label: 'Contact Inquiries', icon: FiMail },
  { to: '/admin/settings', label: 'Settings', icon: FiSettings },
];

const AdminDashboardLayout = () => (
  <DashboardLayout navItems={ADMIN_NAV} portalLabel="Admin Control Center" />
);

export default AdminDashboardLayout;
