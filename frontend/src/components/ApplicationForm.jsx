import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Loader2, Save } from 'lucide-react';
import {
  APPLICATION_STATUSES,
  APPLICATION_TYPES,
  PRIORITIES,
  WORK_MODES,
  isValidOptionalHttpUrl,
  toDateInputValue,
} from '../utils/constants';

const optionalUrl = z
  .string()
  .trim()
  .refine(isValidOptionalHttpUrl, {
    message: 'Enter a valid URL starting with http:// or https://',
  });

const optionalEmail = z
  .string()
  .trim()
  .refine((val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
    message: 'Enter a valid email address',
  });

const applicationSchema = z.object({
  company: z.string().trim().min(1, 'Company name is required').max(120),
  role: z.string().trim().min(1, 'Job title / role is required').max(150),
  type: z.enum(APPLICATION_TYPES),
  status: z.enum(APPLICATION_STATUSES),
  priority: z.enum(PRIORITIES),
  workMode: z.enum(WORK_MODES),
  location: z.string().trim().max(120).optional().default(''),
  compensation: z.string().trim().max(80).optional().default(''),
  applicationUrl: optionalUrl.optional().default(''),
  appliedDate: z.string().optional().default(''),
  deadlineDate: z.string().optional().default(''),
  interviewDate: z.string().optional().default(''),
  interviewTime: z.string().trim().max(40).optional().default(''),
  interviewNotes: z.string().trim().max(2000).optional().default(''),
  contactName: z.string().trim().max(100).optional().default(''),
  contactEmail: optionalEmail.optional().default(''),
  notes: z.string().trim().max(3000).optional().default(''),
});

const inputClass = 'glass-input w-full rounded-xl px-3.5 py-2.5 text-sm';
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';
const errorClass = 'mt-1 text-xs font-medium text-rose-600';

export function ApplicationForm({
  defaultValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  isSubmitting = false,
  serverErrors = [],
}) {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      company: '',
      role: '',
      type: 'Internship',
      status: 'Applied',
      priority: 'Medium',
      workMode: 'Remote',
      location: '',
      compensation: '',
      applicationUrl: '',
      appliedDate: new Date().toISOString().split('T')[0],
      deadlineDate: '',
      interviewDate: '',
      interviewTime: '',
      interviewNotes: '',
      contactName: '',
      contactEmail: '',
      notes: '',
    },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        company: defaultValues.company || '',
        role: defaultValues.role || '',
        type: defaultValues.type || 'Internship',
        status: defaultValues.status || 'Applied',
        priority: defaultValues.priority || 'Medium',
        workMode: defaultValues.workMode || 'Remote',
        location: defaultValues.location || '',
        compensation: defaultValues.compensation || '',
        applicationUrl: defaultValues.applicationUrl || '',
        appliedDate: toDateInputValue(defaultValues.appliedDate) || '',
        deadlineDate: toDateInputValue(defaultValues.deadlineDate) || '',
        interviewDate: toDateInputValue(defaultValues.interviewDate) || '',
        interviewTime: defaultValues.interviewTime || '',
        interviewNotes: defaultValues.interviewNotes || '',
        contactName: defaultValues.contactName || '',
        contactEmail: defaultValues.contactEmail || '',
        notes: defaultValues.notes || '',
      });
    }
  }, [defaultValues, reset]);

  useEffect(() => {
    if (Array.isArray(serverErrors) && serverErrors.length > 0) {
      serverErrors.forEach((err) => {
        if (err?.field && err?.message) {
          setError(err.field, { type: 'server', message: err.message });
        }
      });
    }
  }, [serverErrors, setError]);

  const handleFormSubmit = (values) => {
    const cleaned = {
      ...values,
      deadlineDate: values.deadlineDate || '',
      interviewDate: values.interviewDate || '',
      appliedDate: values.appliedDate || new Date().toISOString().split('T')[0],
    };
    onSubmit(cleaned);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6" noValidate>
      {/* Core Details */}
      <section className="glass-card rounded-3xl p-6">
        <h2 className="text-base font-semibold text-slate-900">Role & Company Details</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Essential information about the opportunity you applied for.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="company" className={labelClass}>
              Company <span className="text-rose-500">*</span>
            </label>
            <input
              id="company"
              type="text"
              placeholder="e.g., Stripe, Google, Frigga"
              className={inputClass}
              {...register('company')}
            />
            {errors.company && <p className={errorClass}>{errors.company.message}</p>}
          </div>

          <div>
            <label htmlFor="role" className={labelClass}>
              Job Title / Role <span className="text-rose-500">*</span>
            </label>
            <input
              id="role"
              type="text"
              placeholder="e.g., Software Engineer Intern"
              className={inputClass}
              {...register('role')}
            />
            {errors.role && <p className={errorClass}>{errors.role.message}</p>}
          </div>

          <div>
            <label htmlFor="status" className={labelClass}>
              Application Status
            </label>
            <select id="status" className={inputClass} {...register('status')}>
              {APPLICATION_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="type" className={labelClass}>
              Opportunity Type
            </label>
            <select id="type" className={inputClass} {...register('type')}>
              {APPLICATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="workMode" className={labelClass}>
              Work Mode
            </label>
            <select id="workMode" className={inputClass} {...register('workMode')}>
              {WORK_MODES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="priority" className={labelClass}>
              Priority
            </label>
            <select id="priority" className={inputClass} {...register('priority')}>
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="location" className={labelClass}>
              Location
            </label>
            <input
              id="location"
              type="text"
              placeholder="e.g., Bengaluru, San Francisco"
              className={inputClass}
              {...register('location')}
            />
          </div>

          <div>
            <label htmlFor="compensation" className={labelClass}>
              Stipend / Salary
            </label>
            <input
              id="compensation"
              type="text"
              placeholder="e.g., $45/hr or ₹50,000/month"
              className={inputClass}
              {...register('compensation')}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="applicationUrl" className={labelClass}>
              Job Posting / Portal URL
            </label>
            <input
              id="applicationUrl"
              type="url"
              placeholder="https://careers.example.com/jobs/123"
              className={inputClass}
              {...register('applicationUrl')}
            />
            {errors.applicationUrl && <p className={errorClass}>{errors.applicationUrl.message}</p>}
          </div>
        </div>
      </section>

      {/* Timeline & Interview */}
      <section className="glass-card rounded-3xl p-6">
        <h2 className="text-base font-semibold text-slate-900">Dates & Interview Tracking</h2>
        <p className="mt-0.5 text-sm text-slate-500">
          Keep track of application deadlines and upcoming interview schedules.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="appliedDate" className={labelClass}>
              Applied Date
            </label>
            <input id="appliedDate" type="date" className={inputClass} {...register('appliedDate')} />
          </div>

          <div>
            <label htmlFor="deadlineDate" className={labelClass}>
              Application Deadline
            </label>
            <input
              id="deadlineDate"
              type="date"
              className={inputClass}
              {...register('deadlineDate')}
            />
          </div>

          <div>
            <label htmlFor="interviewDate" className={labelClass}>
              Interview Date
            </label>
            <input
              id="interviewDate"
              type="date"
              className={inputClass}
              {...register('interviewDate')}
            />
          </div>

          <div>
            <label htmlFor="interviewTime" className={labelClass}>
              Interview Time
            </label>
            <input
              id="interviewTime"
              type="text"
              placeholder="e.g., 10:30 AM IST"
              className={inputClass}
              {...register('interviewTime')}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="interviewNotes" className={labelClass}>
              Interview Notes / Prep Checklist
            </label>
            <textarea
              id="interviewNotes"
              rows={3}
              placeholder="Round details, topics to revise, interviewer names, meeting link..."
              className={inputClass}
              {...register('interviewNotes')}
            />
          </div>
        </div>
      </section>

      {/* Recruiter & General Notes */}
      <section className="glass-card rounded-3xl p-6">
        <h2 className="text-base font-semibold text-slate-900">Contact & Notes</h2>
        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="contactName" className={labelClass}>
              Recruiter / Contact Name
            </label>
            <input
              id="contactName"
              type="text"
              placeholder="e.g., Priya Sharma"
              className={inputClass}
              {...register('contactName')}
            />
          </div>

          <div>
            <label htmlFor="contactEmail" className={labelClass}>
              Recruiter / Contact Email
            </label>
            <input
              id="contactEmail"
              type="email"
              placeholder="recruiter@company.com"
              className={inputClass}
              {...register('contactEmail')}
            />
            {errors.contactEmail && <p className={errorClass}>{errors.contactEmail.message}</p>}
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="notes" className={labelClass}>
              Additional Notes
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Referral details, resume version submitted, follow-up reminders..."
              className={inputClass}
              {...register('notes')}
            />
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={onCancel}
          className="glass-btn-secondary rounded-xl px-5 py-2.5 text-sm font-medium"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="glass-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {submitLabel}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
