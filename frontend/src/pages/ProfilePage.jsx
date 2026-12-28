import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { KeyRound, Loader2, Save, UserCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { updateUserPassword, updateUserProfile } from '../services/authService';
import { getApiErrorMessage, isValidOptionalHttpUrl } from '../utils/constants';

const optionalUrl = z
  .string()
  .trim()
  .refine(isValidOptionalHttpUrl, {
    message: 'Must be a valid URL starting with http:// or https://',
  });

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  university: z.string().trim().max(120).optional().default(''),
  major: z.string().trim().max(120).optional().default(''),
  graduationYear: z
    .string()
    .trim()
    .refine(
      (v) => !v || (/^\d{4}$/.test(v) && Number(v) >= 2000 && Number(v) <= 2040),
      'Enter a valid year (2000–2040)'
    )
    .optional()
    .default(''),
  targetRole: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().max(30).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  portfolioUrl: optionalUrl.optional().default(''),
  linkedinUrl: optionalUrl.optional().default(''),
  githubUrl: optionalUrl.optional().default(''),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

const inputClass = 'glass-input w-full rounded-xl px-3.5 py-2.5 text-sm';
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-700';
const errorClass = 'mt-1 text-xs font-medium text-rose-600';

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: '',
      university: '',
      major: '',
      graduationYear: '',
      targetRole: '',
      phone: '',
      location: '',
      portfolioUrl: '',
      linkedinUrl: '',
      githubUrl: '',
    },
  });

  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    if (user) {
      profileForm.reset({
        name: user.name || '',
        university: user.university || '',
        major: user.major || '',
        graduationYear: user.graduationYear ? String(user.graduationYear) : '',
        targetRole: user.targetRole || '',
        phone: user.phone || '',
        location: user.location || '',
        portfolioUrl: user.portfolioUrl || '',
        linkedinUrl: user.linkedinUrl || '',
        githubUrl: user.githubUrl || '',
      });
    }
  }, [user, profileForm]);

  const handleProfileSave = async (values) => {
    setSavingProfile(true);
    try {
      const payload = {
        ...values,
        graduationYear: values.graduationYear ? Number(values.graduationYear) : '',
      };
      const res = await updateUserProfile(payload);
      updateUser(res.user);
      toast.success('Profile updated successfully');
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        apiErrors.forEach((e) => {
          if (e.field && e.message) {
            profileForm.setError(e.field, { type: 'server', message: e.message });
          }
        });
      }
      toast.error(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordSave = async (values) => {
    setSavingPassword(true);
    try {
      await updateUserPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      passwordForm.reset();
      toast.success('Password updated successfully');
    } catch (err) {
      const apiErrors = err?.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        apiErrors.forEach((e) => {
          if (e.field && e.message) {
            passwordForm.setError(e.field, { type: 'server', message: e.message });
          }
        });
      }
      toast.error(getApiErrorMessage(err, 'Failed to update password.'));
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal details, academic info, and account security.
        </p>
      </div>

      {/* User Summary */}
      <div className="glass-card flex items-center gap-4 rounded-3xl p-6">
        <div className="brand-gradient flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-white shadow-lg shadow-teal-600/25">
          {initials}
        </div>
        <div className="min-w-0">
          <h2 className="truncate text-lg font-bold text-slate-900">{user?.name}</h2>
          <p className="truncate text-sm text-slate-500">{user?.email}</p>
          {(user?.targetRole || user?.university) && (
            <p className="mt-1 text-xs font-semibold text-teal-700">
              {[user?.targetRole, user?.university].filter(Boolean).join(' • ')}
            </p>
          )}
        </div>
      </div>

      {/* Personal Information */}
      <form
        onSubmit={profileForm.handleSubmit(handleProfileSave)}
        className="glass-card rounded-3xl p-6"
        noValidate
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/50 pb-4">
          <UserCircle className="h-5 w-5 text-teal-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">Personal & Academic Info</h2>
            <p className="text-xs text-slate-500">Keep your career links and details handy.</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="name" className={labelClass}>
              Full Name <span className="text-rose-500">*</span>
            </label>
            <input id="name" type="text" className={inputClass} {...profileForm.register('name')} />
            {profileForm.formState.errors.name && (
              <p className={errorClass}>{profileForm.formState.errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className={labelClass}>
              Email Address
            </label>
            <input
              id="email"
              type="email"
              value={user?.email || ''}
              disabled
              className="w-full rounded-xl border border-slate-200/70 bg-slate-200/40 px-3.5 py-2.5 text-sm text-slate-500"
            />
          </div>

          <div>
            <label htmlFor="university" className={labelClass}>
              University / College
            </label>
            <input
              id="university"
              type="text"
              placeholder="e.g., Anna University"
              className={inputClass}
              {...profileForm.register('university')}
            />
          </div>

          <div>
            <label htmlFor="major" className={labelClass}>
              Major / Degree
            </label>
            <input
              id="major"
              type="text"
              placeholder="e.g., B.E. Computer Science"
              className={inputClass}
              {...profileForm.register('major')}
            />
          </div>

          <div>
            <label htmlFor="graduationYear" className={labelClass}>
              Graduation Year
            </label>
            <input
              id="graduationYear"
              type="text"
              inputMode="numeric"
              placeholder="e.g., 2027"
              className={inputClass}
              {...profileForm.register('graduationYear')}
            />
            {profileForm.formState.errors.graduationYear && (
              <p className={errorClass}>{profileForm.formState.errors.graduationYear.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="targetRole" className={labelClass}>
              Target Role
            </label>
            <input
              id="targetRole"
              type="text"
              placeholder="e.g., Full-Stack Intern"
              className={inputClass}
              {...profileForm.register('targetRole')}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone
            </label>
            <input
              id="phone"
              type="text"
              placeholder="+91 98765 43210"
              className={inputClass}
              {...profileForm.register('phone')}
            />
          </div>

          <div>
            <label htmlFor="location" className={labelClass}>
              Location
            </label>
            <input
              id="location"
              type="text"
              placeholder="Chennai, India"
              className={inputClass}
              {...profileForm.register('location')}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="portfolioUrl" className={labelClass}>
              Portfolio URL
            </label>
            <input
              id="portfolioUrl"
              type="url"
              placeholder="https://yourportfolio.dev"
              className={inputClass}
              {...profileForm.register('portfolioUrl')}
            />
            {profileForm.formState.errors.portfolioUrl && (
              <p className={errorClass}>{profileForm.formState.errors.portfolioUrl.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="linkedinUrl" className={labelClass}>
              LinkedIn URL
            </label>
            <input
              id="linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/yourhandle"
              className={inputClass}
              {...profileForm.register('linkedinUrl')}
            />
            {profileForm.formState.errors.linkedinUrl && (
              <p className={errorClass}>{profileForm.formState.errors.linkedinUrl.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="githubUrl" className={labelClass}>
              GitHub URL
            </label>
            <input
              id="githubUrl"
              type="url"
              placeholder="https://github.com/yourhandle"
              className={inputClass}
              {...profileForm.register('githubUrl')}
            />
            {profileForm.formState.errors.githubUrl && (
              <p className={errorClass}>{profileForm.formState.errors.githubUrl.message}</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="glass-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {savingProfile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Profile
              </>
            )}
          </button>
        </div>
      </form>

      {/* Security / Change Password */}
      <form
        onSubmit={passwordForm.handleSubmit(handlePasswordSave)}
        className="glass-card rounded-3xl p-6"
        noValidate
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200/50 pb-4">
          <KeyRound className="h-5 w-5 text-teal-600" />
          <div>
            <h2 className="text-base font-semibold text-slate-900">Change Password</h2>
            <p className="text-xs text-slate-500">
              Passwords are encrypted with bcrypt before storage.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="currentPassword" className={labelClass}>
              Current Password
            </label>
            <input
              id="currentPassword"
              type="password"
              className={inputClass}
              {...passwordForm.register('currentPassword')}
            />
            {passwordForm.formState.errors.currentPassword && (
              <p className={errorClass}>{passwordForm.formState.errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="newPassword" className={labelClass}>
              New Password
            </label>
            <input
              id="newPassword"
              type="password"
              className={inputClass}
              {...passwordForm.register('newPassword')}
            />
            {passwordForm.formState.errors.newPassword && (
              <p className={errorClass}>{passwordForm.formState.errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className={labelClass}>
              Confirm New Password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className={inputClass}
              {...passwordForm.register('confirmPassword')}
            />
            {passwordForm.formState.errors.confirmPassword && (
              <p className={errorClass}>{passwordForm.formState.errors.confirmPassword.message}</p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="rounded-xl bg-gradient-to-r from-slate-800 to-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-slate-900/20 transition hover:brightness-110 disabled:opacity-60 inline-flex items-center gap-2"
          >
            {savingPassword ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              'Update Password'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
