import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  DollarSign,
  ExternalLink,
  Mail,
  MapPin,
  Pencil,
  Trash2,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  deleteApplication,
  fetchApplicationById,
  updateApplication,
} from '../services/applicationService';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { Spinner } from '../components/Spinner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import {
  APPLICATION_STATUSES,
  STATUS_STYLES,
  formatDate,
  getApiErrorMessage,
  getCompanyInitials,
  getSafeExternalUrl,
} from '../utils/constants';

export function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadApplication = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await fetchApplicationById(id);
      setApplication(res.data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not find this application.'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const handleQuickStatusChange = async (newStatus) => {
    if (!application || application.status === newStatus) return;
    setIsUpdatingStatus(true);
    try {
      const res = await updateApplication(id, { status: newStatus });
      setApplication(res.data);
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status.'));
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteApplication(id);
      toast.success('Application deleted');
      navigate('/applications', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to delete application.'));
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return <Spinner size="lg" label="Loading application..." />;
  }

  if (error || !application) {
    return (
      <div className="glass-card rounded-3xl p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Application not found</h2>
        <p className="mt-1 text-sm text-rose-600">{error}</p>
        <Link
          to="/applications"
          className="glass-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
      </div>
    );
  }

  const timeline = [...(application.statusHistory || [])].reverse();
  const safeJobUrl = getSafeExternalUrl(application.applicationUrl);

  return (
    <div className="space-y-6">
      <Link
        to="/applications"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to applications
      </Link>

      {/* Header Card */}
      <div className="glass-card rounded-3xl p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/18 to-teal-500/18 text-lg font-bold text-teal-800 ring-1 ring-teal-500/20">
              {getCompanyInitials(application.company)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  {application.company}
                </h1>
                <StatusBadge status={application.status} />
                <PriorityBadge priority={application.priority} />
              </div>
              <p className="mt-1 text-base font-medium text-slate-600">{application.role}</p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span>
                  {application.type} • {application.workMode}
                </span>
                {application.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {application.location}
                  </span>
                )}
                {application.compensation && (
                  <span className="inline-flex items-center gap-1">
                    <DollarSign className="h-3.5 w-3.5" />
                    {application.compensation}
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  Applied {formatDate(application.appliedDate)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {safeJobUrl && (
              <a
                href={safeJobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium"
              >
                <ExternalLink className="h-4 w-4" />
                Job Link
              </a>
            )}
            <Link
              to={`/applications/${id}/edit`}
              className="glass-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setShowDeleteDialog(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-sm font-semibold text-rose-700 backdrop-blur-sm transition hover:bg-rose-500/18"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>

        {/* Quick Status Switcher */}
        <div className="mt-6 border-t border-slate-200/50 pt-5">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            Update Status
          </p>
          <div className="flex flex-wrap gap-2">
            {APPLICATION_STATUSES.map((status) => {
              const active = application.status === status;
              return (
                <button
                  key={status}
                  type="button"
                  disabled={isUpdatingStatus || active}
                  onClick={() => handleQuickStatusChange(status)}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? `${STATUS_STYLES[status].badge} ring-2 ring-teal-500/20 ring-offset-1`
                      : 'border-white/80 bg-white/60 text-slate-600 hover:bg-white/90 hover:text-slate-900'
                  } disabled:cursor-default`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Interview Section */}
          <section className="glass-card rounded-3xl p-6">
            <h2 className="text-base font-semibold text-slate-900">Interview Tracking</h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="glass-panel rounded-2xl p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-teal-600" />
                  Interview Date
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {application.interviewDate ? formatDate(application.interviewDate) : 'Not scheduled'}
                </p>
              </div>
              <div className="glass-panel rounded-2xl p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Clock className="h-3.5 w-3.5 text-teal-600" />
                  Interview Time
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {application.interviewTime || 'Not set'}
                </p>
              </div>
            </div>
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500">Interview Notes & Prep</p>
              <p className="glass-panel mt-1.5 whitespace-pre-line rounded-2xl p-4 text-sm text-slate-700">
                {application.interviewNotes ||
                  'No interview notes added yet. Click Edit to add round details or preparation reminders.'}
              </p>
            </div>
          </section>

          {/* General Notes */}
          <section className="glass-card rounded-3xl p-6">
            <h2 className="text-base font-semibold text-slate-900">Application Notes</h2>
            <p className="glass-panel mt-3 whitespace-pre-line rounded-2xl p-4 text-sm text-slate-700">
              {application.notes || 'No additional notes recorded for this application.'}
            </p>
          </section>
        </div>

        <div className="space-y-6">
          {/* Key Dates & Contact */}
          <section className="glass-card rounded-3xl p-6">
            <h2 className="text-base font-semibold text-slate-900">Key Details</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Deadline</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {application.deadlineDate ? formatDate(application.deadlineDate) : '—'}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500">Last Updated</dt>
                <dd className="font-medium text-slate-900 tabular-nums">
                  {formatDate(application.updatedAt)}
                </dd>
              </div>
            </dl>

            <div className="mt-5 border-t border-slate-200/50 pt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Recruiter Contact
              </h3>
              <div className="mt-3 space-y-2.5 text-sm">
                <p className="flex items-center gap-2 text-slate-700">
                  <User className="h-4 w-4 text-teal-600/80" />
                  {application.contactName || 'Not provided'}
                </p>
                <p className="flex items-center gap-2 break-all text-slate-700">
                  <Mail className="h-4 w-4 shrink-0 text-teal-600/80" />
                  {application.contactEmail ? (
                    <a
                      href={`mailto:${application.contactEmail}`}
                      className="text-teal-700 hover:underline"
                    >
                      {application.contactEmail}
                    </a>
                  ) : (
                    'Not provided'
                  )}
                </p>
              </div>
            </div>
          </section>

          {/* Status History Timeline */}
          <section className="glass-card rounded-3xl p-6">
            <h2 className="text-base font-semibold text-slate-900">Status Timeline</h2>
            {timeline.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">No history recorded yet.</p>
            ) : (
              <ol className="relative mt-4 space-y-4 border-l border-slate-300/60 pl-5">
                {timeline.map((entry, idx) => (
                  <li key={`${entry.status}-${idx}`} className="relative">
                    <span
                      className={`absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full ring-4 ring-white/90 ${
                        STATUS_STYLES[entry.status]?.dot || 'bg-slate-400'
                      }`}
                    />
                    <p className="text-sm font-semibold text-slate-900">{entry.status}</p>
                    <p className="text-xs text-slate-500">{formatDate(entry.changedAt)}</p>
                    {entry.note && <p className="mt-1 text-xs text-slate-600">{entry.note}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        isOpen={showDeleteDialog}
        title="Delete application?"
        message={`This will permanently delete your "${application.role}" application at ${application.company}.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
      />
    </div>
  );
}
