import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../utils/constants';
import authHeroImg from '../assets/auth-hero.jpg';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      await login(values);
      toast.success('Welcome back to InternTrack!');
      const from = location.state?.from;
      const destination = from?.pathname ? `${from.pathname}${from.search || ''}` : '/dashboard';
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to sign in. Please check your credentials.'));
    }
  };

  return (
    <div className="glass-canvas grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Artwork Panel */}
      <div className="relative hidden p-6 lg:sticky lg:top-0 lg:flex lg:h-screen">
        <div className="relative h-full w-full overflow-hidden rounded-[2rem] border border-white/80 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.22)]">
          <img
            src={authHeroImg}
            alt="InternTrack glassmorphism career progress visual"
            className="h-full w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-900/18 via-transparent to-white/10" />
          <div className="glass-card absolute top-6 left-6 flex items-center gap-2.5 rounded-2xl px-3.5 py-2">
            <div className="brand-gradient flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold text-white shadow-sm shadow-teal-600/30">
              IT
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">InternTrack</span>
          </div>
        </div>
      </div>

      {/* Right Glass Auth Form */}
      <div className="flex flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md shadow-teal-600/25">
              IT
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">InternTrack</span>
          </div>

          <div className="glass-card rounded-3xl p-8 sm:p-9">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">Sign in</h2>
            <p className="mt-1.5 text-sm text-slate-500">
              Enter your account details to access your dashboard.
            </p>

            {serverError && (
              <div className="mt-5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-700 backdrop-blur-sm">
                {serverError}
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@university.edu"
                  className="glass-input w-full rounded-xl px-3.5 py-2.5 text-sm"
                  {...register('email')}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="glass-input w-full rounded-xl px-3.5 py-2.5 pr-10 text-sm"
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 transition hover:text-teal-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="mt-1 text-xs font-medium text-rose-600">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="glass-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-500">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="font-semibold text-teal-700 hover:text-teal-800">
                Create one free
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
