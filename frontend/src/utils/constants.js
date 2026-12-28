export const APPLICATION_STATUSES = [
  'Applied',
  'Shortlisted',
  'Interview',
  'Selected',
  'Rejected',
];

export const APPLICATION_TYPES = ['Internship', 'Full-time', 'Part-time', 'Contract'];

export const WORK_MODES = ['Remote', 'Hybrid', 'Onsite'];

export const PRIORITIES = ['Low', 'Medium', 'High'];

export const STATUS_STYLES = {
  Applied: {
    badge: 'bg-sky-500/10 text-sky-700 border-sky-500/25 backdrop-blur-sm',
    dot: 'bg-sky-500',
    chart: '#0284c7',
  },
  Shortlisted: {
    badge: 'bg-indigo-500/10 text-indigo-700 border-indigo-500/25 backdrop-blur-sm',
    dot: 'bg-indigo-500',
    chart: '#6366f1',
  },
  Interview: {
    badge: 'bg-amber-500/12 text-amber-700 border-amber-500/25 backdrop-blur-sm',
    dot: 'bg-amber-500',
    chart: '#d97706',
  },
  Selected: {
    badge: 'bg-teal-500/12 text-teal-700 border-teal-500/25 backdrop-blur-sm',
    dot: 'bg-teal-500',
    chart: '#0d9488',
  },
  Rejected: {
    badge: 'bg-rose-500/10 text-rose-700 border-rose-500/25 backdrop-blur-sm',
    dot: 'bg-rose-500',
    chart: '#e11d48',
  },
};

export const PRIORITY_STYLES = {
  Low: 'bg-slate-500/10 text-slate-600 border border-slate-500/15',
  Medium: 'bg-sky-500/10 text-sky-700 border border-sky-500/20',
  High: 'bg-rose-500/10 text-rose-700 border border-rose-500/20',
};

export function formatDate(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { ...options, timeZone: 'UTC' });
}

export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().split('T')[0];
}

export function getDaysUntil(value) {
  if (!value) return null;
  const target = new Date(value);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  return Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
}

export function isValidOptionalHttpUrl(value) {
  if (!value || !value.trim()) return true;
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function getSafeExternalUrl(value) {
  if (!value || typeof value !== 'string') return null;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

export function getCompanyInitials(company = '') {
  const words = company.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export function getApiErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}
