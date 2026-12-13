export const formatSalary = (min, max, currency = 'USD', period = 'year') => {
  if (!min && !max) return 'Competitive';
  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';
  const fmt = (n) => {
    if (!n) return '';
    if (n >= 1000 && period === 'year') return `${Math.round(n / 1000)}k`;
    return n.toLocaleString();
  };
  const suffix = period === 'month' ? '/mo' : period === 'hour' ? '/hr' : '/yr';
  if (min && max) return `${symbol}${fmt(min)} - ${symbol}${fmt(max)}${suffix}`;
  if (min) return `From ${symbol}${fmt(min)}${suffix}`;
  return `Up to ${symbol}${fmt(max)}${suffix}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const timeAgo = (dateStr) => {
  if (!dateStr) return '';
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(dateStr);
};

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('') || 'J';
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Shortlisted':
    case 'approved':
    case 'Selected':
    case 'Active':
      return 'badge-soft-success';
    case 'Interview Scheduled':
    case 'Under Review':
      return 'badge-soft-info';
    case 'Applied':
    case 'pending':
      return 'badge-soft-warning';
    case 'Rejected':
    case 'rejected':
    case 'Inactive':
      return 'badge-soft-danger';
    default:
      return 'badge-soft-slate';
  }
};

export const JOB_CATEGORIES = [
  'Software Engineering',
  'Data Science',
  'UI/UX Design',
  'Product Management',
  'DevOps & Cloud',
  'Marketing & Growth',
  'Finance & Analytics',
  'Cybersecurity',
  'Operations',
];

export const EXPERIENCE_LEVELS = [
  'Fresher / Entry',
  'Junior (1-2 yrs)',
  'Mid-Level (2-5 yrs)',
  'Senior (5+ yrs)',
  'Lead / Principal',
];

export const WORK_MODES = ['Remote', 'Hybrid', 'On-site'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
