import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Briefcase,
  CalendarClock,
  Clock,
  Plus,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchDashboardStats } from '../services/applicationService';
import { StatCard } from '../components/StatCard';
import { StatusBadge } from '../components/StatusBadge';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import {
  STATUS_STYLES,
  formatDate,
  getApiErrorMessage,
  getCompanyInitials,
  getDaysUntil,
} from '../utils/constants';

const glassTooltipStyle = {
  borderRadius: '14px',
  border: '1px solid rgba(255, 255, 255, 0.9)',
  background: 'rgba(255, 255, 255, 0.88)',
  backdropFilter: 'blur(12px)',
  boxShadow: '0 10px 28px -8px rgba(15, 23, 42, 0.14)',
  fontSize: '12px',
  color: '#0f172a',
};

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetchDashboardStats();
      setStats(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load dashboard analytics.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return <Spinner size="lg" label="Loading your dashboard analytics..." />;
  }

  if (error) {
    return (
      <div className="glass-card rounded-3xl p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Could not load dashboard</h2>
        <p className="mt-1.5 text-sm text-rose-600">{error}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="glass-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      </div>
    );
  }

  const summary = stats?.summary || {
    total: 0,
    applied: 0,
    shortlisted: 0,
    interviews: 0,
    offers: 0,
    rejected: 0,
    upcomingInterviewsCount: 0,
    responseRate: 0,
  };
  const statusBreakdown = stats?.statusBreakdown || [];
  const monthlyTrend = stats?.monthlyTrend || [];
  const recentApplications = stats?.recentApplications || [];
  const upcomingInterviews = stats?.upcomingInterviews || [];
  const upcomingDeadlines = stats?.upcomingDeadlines || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time snapshot of your internship and job search pipeline.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadDashboard}
            className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
          <Link
            to="/applications/new"
            className="glass-btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            New Application
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Applications"
          value={summary.total}
          subtitle={`${summary.responseRate}% response rate`}
          icon={Briefcase}
          tone="sky"
        />
        <StatCard
          title="Shortlisted"
          value={summary.shortlisted}
          subtitle={`${summary.applied} awaiting review`}
          icon={Sparkles}
          tone="indigo"
        />
        <StatCard
          title="Upcoming Interviews"
          value={summary.upcomingInterviewsCount}
          subtitle={`${summary.interviews} in interview stage`}
          icon={CalendarClock}
          tone="amber"
        />
        <StatCard
          title="Successful Offers"
          value={summary.offers}
          subtitle={`${summary.rejected} rejected`}
          icon={Award}
          tone="teal"
        />
      </div>

      {summary.total === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="No applications tracked yet"
          description="Add your first internship or job application to unlock live pipeline charts, interview reminders, and analytics."
          action={
            <Link
              to="/applications/new"
              className="glass-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Add your first application
            </Link>
          }
        />
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Status Breakdown Bar Chart */}
            <div className="glass-card rounded-3xl p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">Applications by Status</h2>
                <p className="text-xs text-slate-500">Current stage distribution across your pipeline</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusBreakdown} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.28)" vertical={false} />
                    <XAxis
                      dataKey="status"
                      tick={{ fill: '#475569', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: 'rgba(13, 148, 136, 0.06)' }}
                      contentStyle={glassTooltipStyle}
                    />
                    <Bar dataKey="count" name="Applications" radius={[10, 10, 0, 0]} maxBarSize={48}>
                      {statusBreakdown.map((entry) => (
                        <Cell
                          key={entry.status}
                          fill={STATUS_STYLES[entry.status]?.chart || '#0d9488'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 6-Month Activity Trend */}
            <div className="glass-card rounded-3xl p-6">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-900">Application Trend</h2>
                <p className="text-xs text-slate-500">Monthly application volume over the last 6 months</p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3} />
                        <stop offset="60%" stopColor="#0284c7" stopOpacity={0.1} />
                        <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.28)" vertical={false} />
                    <XAxis
                      dataKey="month"
                      tick={{ fill: '#475569', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip contentStyle={glassTooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="applications"
                      name="Applications"
                      stroke="#0d9488"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#trendGradient)"
                      activeDot={{ r: 5, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Upcoming Interviews & Deadlines */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Upcoming Interviews */}
            <div className="glass-card rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Interviews</h2>
                <Link
                  to="/applications?status=Interview"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  View all
                </Link>
              </div>
              {upcomingInterviews.length === 0 ? (
                <p className="glass-panel rounded-2xl px-4 py-6 text-center text-sm text-slate-500">
                  No upcoming interviews scheduled yet.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/50">
                  {upcomingInterviews.map((item) => {
                    const days = getDaysUntil(item.interviewDate);
                    return (
                      <li key={item._id} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          to={`/applications/${item._id}`}
                          className="-mx-2 flex items-center justify-between gap-3 rounded-2xl p-2 transition hover:bg-white/60"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 text-xs font-bold text-amber-700 ring-1 ring-amber-500/20">
                              {getCompanyInitials(item.company)}
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {item.company}
                              </p>
                              <p className="truncate text-xs text-slate-500">{item.role}</p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-semibold text-slate-900">
                              {formatDate(item.interviewDate, { month: 'short', day: 'numeric' })}
                            </p>
                            <p className="text-[11px] font-medium text-amber-700">
                              {item.interviewTime || (days === 0 ? 'Today' : `In ${days}d`)}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Upcoming Deadlines */}
            <div className="glass-card rounded-3xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-semibold text-slate-900">Upcoming Deadlines</h2>
                <Link
                  to="/applications"
                  className="text-xs font-semibold text-teal-700 hover:text-teal-800"
                >
                  Manage
                </Link>
              </div>
              {upcomingDeadlines.length === 0 ? (
                <p className="glass-panel rounded-2xl px-4 py-6 text-center text-sm text-slate-500">
                  You&apos;re all caught up — no pending deadlines.
                </p>
              ) : (
                <ul className="divide-y divide-slate-200/50">
                  {upcomingDeadlines.map((item) => {
                    const days = getDaysUntil(item.deadlineDate);
                    const urgent = days !== null && days <= 3;
                    return (
                      <li key={item._id} className="py-3 first:pt-0 last:pb-0">
                        <Link
                          to={`/applications/${item._id}`}
                          className="-mx-2 flex items-center justify-between gap-3 rounded-2xl p-2 transition hover:bg-white/60"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div
                              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ${
                                urgent
                                  ? 'bg-rose-500/12 text-rose-600 ring-rose-500/20'
                                  : 'bg-sky-500/12 text-sky-700 ring-sky-500/20'
                              }`}
                            >
                              <Clock className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {item.company}
                              </p>
                              <p className="truncate text-xs text-slate-500">{item.role}</p>
                            </div>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className="text-xs font-semibold text-slate-900">
                              {formatDate(item.deadlineDate, { month: 'short', day: 'numeric' })}
                            </p>
                            <p
                              className={`text-[11px] font-medium ${
                                urgent ? 'text-rose-600' : 'text-slate-500'
                              }`}
                            >
                              {days === 0 ? 'Due today' : `${days} days left`}
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Recent Applications Table */}
          <div className="glass-card overflow-hidden rounded-3xl">
            <div className="flex items-center justify-between border-b border-slate-200/50 px-6 py-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Recent Applications</h2>
                <p className="text-xs text-slate-500">Latest roles added to your tracker</p>
              </div>
              <Link
                to="/applications"
                className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700 hover:text-teal-800"
              >
                View all
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-white/40 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Company</th>
                    <th className="px-6 py-3">Role</th>
                    <th className="px-6 py-3">Type</th>
                    <th className="px-6 py-3">Status</th>
                    <th className="px-6 py-3 text-right">Applied</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/45">
                  {recentApplications.map((app) => (
                    <tr key={app._id} className="transition hover:bg-white/55">
                      <td className="px-6 py-3.5">
                        <Link
                          to={`/applications/${app._id}`}
                          className="flex items-center gap-3 font-semibold text-slate-900 hover:text-teal-700"
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500/15 to-teal-500/15 text-xs font-bold text-teal-800 ring-1 ring-teal-500/20">
                            {getCompanyInitials(app.company)}
                          </span>
                          {app.company}
                        </Link>
                      </td>
                      <td className="px-6 py-3.5 text-slate-700">{app.role}</td>
                      <td className="px-6 py-3.5 text-slate-500">{app.type}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={app.status} />
                      </td>
                      <td className="px-6 py-3.5 text-right text-slate-500 tabular-nums">
                        {formatDate(app.appliedDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
