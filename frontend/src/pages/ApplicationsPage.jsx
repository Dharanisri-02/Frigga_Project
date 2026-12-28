import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { deleteApplication, fetchApplications } from '../services/applicationService';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { Spinner } from '../components/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  PRIORITIES,
  formatDate,
  getApiErrorMessage,
  getCompanyInitials,
} from '../utils/constants';

export function ApplicationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const urlSearch = searchParams.get('search') || '';
  const [searchInput, setSearchInput] = useState(urlSearch);
  const searchTimerRef = useRef(null);
  const statusFilter = searchParams.get('status') || 'All';
  const typeFilter = searchParams.get('type') || 'All';
  const priorityFilter = searchParams.get('priority') || 'All';
  const sortBy = searchParams.get('sort') || 'newest';
  const currentPage = parseInt(searchParams.get('page') || '1', 10) || 1;

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Sync local search input whenever URL search changes externally (e.g. sidebar click)
  useEffect(() => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    return () => {
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, []);

  const updateParam = useCallback(
    (updates) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          Object.entries(updates).forEach(([key, value]) => {
            if (!value || value === 'All' || (key === 'page' && String(value) === '1')) {
              next.delete(key);
            } else {
              next.set(key, String(value));
            }
          });
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  const handleSearchChange = (value) => {
    setSearchInput(value);
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
    }
    searchTimerRef.current = setTimeout(() => {
      searchTimerRef.current = null;
      updateParam({ search: value, page: 1 });
    }, 350);
  };

  const handleClearSearch = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput('');
    updateParam({ search: '', page: 1 });
  };

  const loadApplications = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetchApplications({
        search: urlSearch || undefined,
        status: statusFilter !== 'All' ? statusFilter : undefined,
        type: typeFilter !== 'All' ? typeFilter : undefined,
        priority: priorityFilter !== 'All' ? priorityFilter : undefined,
        sort: sortBy,
        page: currentPage,
        limit: 10,
      });
      setApplications(res.data || []);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load applications.'));
    } finally {
      setIsLoading(false);
    }
  }, [urlSearch, statusFilter, typeFilter, priorityFilter, sortBy, currentPage]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteApplication(deleteTarget._id);
      toast.success(`Deleted ${deleteTarget.company} application`);
      setDeleteTarget(null);
      if (applications.length === 1 && currentPage > 1) {
        updateParam({ page: currentPage - 1 });
      } else {
        loadApplications();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete application.'));
    } finally {
      setIsDeleting(false);
    }
  };

  const hasFilters =
    Boolean(searchInput) ||
    statusFilter !== 'All' ||
    typeFilter !== 'All' ||
    priorityFilter !== 'All';

  const clearFilters = () => {
    if (searchTimerRef.current) {
      clearTimeout(searchTimerRef.current);
      searchTimerRef.current = null;
    }
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Applications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, and manage every job and internship application.
          </p>
        </div>
        <Link
          to="/applications/new"
          className="glass-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          Add Application
        </Link>
      </div>

      {/* Filters Toolbar */}
      <div className="glass-card rounded-3xl p-4">
        <div className="grid grid-cols-1 gap-3 xl:grid-cols-12">
          <div className="relative min-w-0 xl:col-span-4">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search company, role, or location..."
              className="glass-input w-full rounded-xl py-2.5 pr-9 pl-10 text-sm"
            />
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:col-span-8">
            <select
              value={statusFilter}
              onChange={(e) => updateParam({ status: e.target.value, page: 1 })}
              aria-label="Filter by status"
              className="glass-input min-w-0 w-full rounded-xl px-3 py-2.5 text-sm whitespace-nowrap"
            >
              <option value="All">All Statuses</option>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => updateParam({ type: e.target.value, page: 1 })}
              aria-label="Filter by type"
              className="glass-input min-w-0 w-full rounded-xl px-3 py-2.5 text-sm whitespace-nowrap"
            >
              <option value="All">All Types</option>
              {APPLICATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => updateParam({ priority: e.target.value, page: 1 })}
              aria-label="Filter by priority"
              className="glass-input min-w-0 w-full rounded-xl px-3 py-2.5 text-sm whitespace-nowrap"
            >
              <option value="All">All Priorities</option>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => updateParam({ sort: e.target.value, page: 1 })}
              aria-label="Sort applications"
              className="glass-input min-w-0 w-full rounded-xl px-3 py-2.5 text-sm whitespace-nowrap"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="company">Sort: Company</option>
              <option value="interview">Sort: Interview</option>
              <option value="deadline">Sort: Deadline</option>
              <option value="updated">Sort: Updated</option>
            </select>
          </div>
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-200/50 pt-3">
            <p className="text-xs text-slate-600">
              Showing <span className="font-semibold text-slate-900">{pagination.total}</span>{' '}
              matching result{pagination.total === 1 ? '' : 's'}
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-teal-700 hover:text-teal-800"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="glass-card rounded-3xl p-10">
          <Spinner size="md" label="Fetching applications..." />
        </div>
      ) : error ? (
        <div className="glass-card rounded-3xl p-8 text-center">
          <p className="text-sm font-medium text-rose-600">{error}</p>
          <button
            type="button"
            onClick={loadApplications}
            className="glass-btn-primary mt-4 rounded-xl px-4 py-2 text-sm font-semibold"
          >
            Try again
          </button>
        </div>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title={hasFilters ? 'No matching applications found' : 'No applications yet'}
          description={
            hasFilters
              ? 'Try adjusting your search keywords or clearing the active filters.'
              : 'Keep every internship and job opportunity organized in one place.'
          }
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="glass-btn-secondary rounded-xl px-4 py-2 text-sm font-semibold"
              >
                Clear filters
              </button>
            ) : (
              <Link
                to="/applications/new"
                className="glass-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
              >
                <Plus className="h-4 w-4" />
                Add Application
              </Link>
            )
          }
        />
      ) : (
        <div className="glass-card overflow-hidden rounded-3xl">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-white/45 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-3.5">Company & Role</th>
                  <th className="px-4 py-3.5">Type</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Priority</th>
                  <th className="px-4 py-3.5">Interview</th>
                  <th className="px-4 py-3.5">Applied</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/45">
                {applications.map((app) => (
                  <tr key={app._id} className="transition hover:bg-white/55">
                    <td className="px-6 py-4">
                      <Link
                        to={`/applications/${app._id}`}
                        className="group flex items-center gap-3"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/15 to-teal-500/15 text-xs font-bold text-teal-800 ring-1 ring-teal-500/20">
                          {getCompanyInitials(app.company)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900 group-hover:text-teal-700">
                            {app.company}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {app.role}
                            {app.location ? ` • ${app.location}` : ''}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-4 py-4 text-slate-600">{app.type}</td>
                    <td className="px-4 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="px-4 py-4">
                      <PriorityBadge priority={app.priority} />
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-600 tabular-nums">
                      {app.interviewDate
                        ? formatDate(app.interviewDate, { month: 'short', day: 'numeric' })
                        : '—'}
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500 tabular-nums">
                      {formatDate(app.appliedDate)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <Link
                          to={`/applications/${app._id}`}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-teal-500/10 hover:text-teal-700"
                          title="View details"
                          aria-label={`View ${app.company} application`}
                        >
                          <Eye className="h-4 w-4" />
                        </Link>
                        <Link
                          to={`/applications/${app._id}/edit`}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-sky-500/10 hover:text-sky-700"
                          title="Edit"
                          aria-label={`Edit ${app.company} application`}
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(app)}
                          className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-600"
                          title="Delete"
                          aria-label={`Delete ${app.company} application`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="divide-y divide-slate-200/45 md:hidden">
            {applications.map((app) => (
              <div key={app._id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link to={`/applications/${app._id}`} className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/15 to-teal-500/15 text-xs font-bold text-teal-800 ring-1 ring-teal-500/20">
                      {getCompanyInitials(app.company)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{app.company}</p>
                      <p className="truncate text-xs text-slate-500">{app.role}</p>
                    </div>
                  </Link>
                  <StatusBadge status={app.status} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {app.type} • Applied{' '}
                    {formatDate(app.appliedDate, { month: 'short', day: 'numeric' })}
                  </span>
                  <div className="flex items-center gap-3">
                    <Link
                      to={`/applications/${app._id}/edit`}
                      className="font-semibold text-teal-700"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(app)}
                      className="font-semibold text-rose-600"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/50 bg-white/35 px-6 py-3.5 sm:flex-row">
            <p className="text-xs text-slate-600">
              Page <span className="font-semibold text-slate-900">{pagination.page}</span> of{' '}
              <span className="font-semibold text-slate-900">{pagination.totalPages}</span> (
              {pagination.total} total)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!pagination.hasPrevPage}
                onClick={() => updateParam({ page: currentPage - 1 })}
                className="glass-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Prev
              </button>
              <button
                type="button"
                disabled={!pagination.hasNextPage}
                onClick={() => updateParam({ page: currentPage + 1 })}
                className="glass-btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete application?"
        message={`Are you sure you want to remove "${deleteTarget?.role}" at ${deleteTarget?.company}? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
