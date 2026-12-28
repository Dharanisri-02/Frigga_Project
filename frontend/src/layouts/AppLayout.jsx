import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  UserCircle,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Applications', to: '/applications', icon: Briefcase },
  { label: 'Profile', to: '/profile', icon: UserCircle },
];

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const userInitials = (user?.name || 'U')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const renderNavLinks = (onNavigate) => (
    <nav className="flex-1 space-y-1.5 px-3 py-4">
      {navItems.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
              isActive
                ? 'bg-gradient-to-r from-sky-500/14 to-teal-500/14 text-teal-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] ring-1 ring-teal-500/20'
                : 'text-slate-600 hover:bg-white/65 hover:text-slate-900'
            }`
          }
        >
          <Icon className="h-[18px] w-[18px] shrink-0" />
          {label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="glass-canvas">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="glass-modal relative z-50 flex w-68 flex-col">
            <div className="flex h-16 items-center justify-between border-b border-slate-200/60 px-5">
              <Link
                to="/dashboard"
                className="flex items-center gap-2.5"
                onClick={() => setSidebarOpen(false)}
              >
                <div className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md shadow-teal-600/25">
                  IT
                </div>
                <span className="text-lg font-bold tracking-tight text-slate-900">InternTrack</span>
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-white/70"
                aria-label="Close navigation menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setSidebarOpen(false))}
            <div className="border-t border-slate-200/60 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-rose-500/10 hover:text-rose-700"
              >
                <LogOut className="h-[18px] w-[18px]" />
                Sign out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Frosted Glass Sidebar */}
      <aside className="glass-sidebar fixed inset-y-0 left-0 z-30 hidden w-64 flex-col lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-white/75 px-5">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="brand-gradient flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-white shadow-md shadow-teal-600/25">
              IT
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-slate-900">
                InternTrack
              </span>
              <span className="block text-[11px] font-medium text-teal-700/80">
                Career Tracker
              </span>
            </div>
          </Link>
        </div>

        <div className="px-4 pt-5">
          <Link
            to="/applications/new"
            className="glass-btn-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            Add Application
          </Link>
        </div>

        {renderNavLinks()}

        <div className="border-t border-white/75 p-4">
          <div className="glass-panel mb-3 flex items-center gap-3 rounded-2xl px-3 py-2.5">
            <div className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white shadow-sm shadow-teal-600/20">
              {userInitials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 transition hover:bg-rose-500/10 hover:text-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="lg:pl-64">
        <header className="glass-topbar sticky top-0 z-20 flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-white/70 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-slate-900 lg:hidden">InternTrack</span>
            <p className="hidden text-sm text-slate-600 lg:block">
              Welcome back,{' '}
              <span className="font-semibold text-slate-900">
                {user?.name?.split(' ')[0] || 'Student'}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/applications/new"
              className="glass-btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold sm:text-sm lg:hidden"
            >
              <Plus className="h-4 w-4" />
              Add
            </Link>
            <Link
              to="/profile"
              className="brand-gradient flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white shadow-md shadow-teal-600/20 ring-2 ring-white/90 transition hover:brightness-105"
              title="Profile Settings"
            >
              {userInitials}
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
