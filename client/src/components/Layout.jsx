import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CircleDollarSign,
  Menu,
  X,
  Settings,
  LogOut,
} from 'lucide-react';

/**
 * PocketWise App Shell Layout
 *
 * Grounded Personal-Finance App Shell:
 * - min-h-screen flex flex-col bg-slate-50
 * - Desktop sidebar (240px wide, clean borders, no SaaS promo banners)
 * - Mobile overlay drawer for small screens (< 1024px)
 * - Top header with workspace breadcrumb, live connection status, and mobile menu trigger
 * - Sticky/bottom-pushed footer (mt-auto) with zero white gaps
 */
export function Layout({
  children,
  navItems = [],
  user,
  pageTitle = 'Dashboard',
  apiStatus = 'connected',
  mobileOpen = false,
  onOpenMobile,
  onCloseMobile,
  onLogout,
}) {
  const userInitial = user?.name?.slice(0, 1)?.toUpperCase() || 'P';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 antialiased font-sans">
      {/* Mobile Backdrop Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Desktop fixed + Mobile slide-over) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-white border-r border-slate-200/80 flex flex-col transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#1E3A5F] text-white flex items-center justify-center font-bold shadow-xs">
              <CircleDollarSign size={20} />
            </div>
            <span className="font-bold text-slate-900 text-base tracking-tight">Pocketwise</span>
          </div>
          <button
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Section Tag */}
        <div className="px-5 pt-4 pb-1.5">
          <span className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
            Workspace
          </span>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-1 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                  isActive
                    ? 'bg-[#1E3A5F] text-white shadow-2xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              <Icon size={17} className="shrink-0" />
              <span className="truncate">{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Profile / Settings Area (Clean, no AI SaaS promo banners) */}
        <div className="p-3 border-t border-slate-100 space-y-1">
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-lg transition-colors ${
                isActive
                  ? 'bg-slate-100 text-slate-900 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
              }`
            }
          >
            <Settings size={17} className="shrink-0" />
            <span>Settings</span>
          </NavLink>

          <div className="pt-2 mt-1 border-t border-slate-100 flex items-center justify-between px-2 py-1.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 border border-slate-200/80 font-semibold text-xs flex items-center justify-center shrink-0">
                {userInitial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate m-0">
                  {user?.name || 'Personal'}
                </p>
                <p className="text-[10px] text-slate-400 truncate m-0">
                  {user?.email || 'Pocketwise User'}
                </p>
              </div>
            </div>
            {onLogout && (
              <button
                onClick={onLogout}
                title="Sign out"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors shrink-0"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Viewport Content Area */}
      <div className="lg:pl-64 flex flex-col flex-1 min-h-screen">
        {/* Top Header Bar */}
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onOpenMobile}
              className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="hidden sm:inline">Workspace</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-semibold text-slate-900">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Connection Status Pill */}
            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  apiStatus === 'connected'
                    ? 'bg-emerald-500'
                    : apiStatus === 'checking'
                      ? 'bg-amber-500 animate-pulse'
                      : 'bg-rose-500'
                }`}
              />
              <span className="hidden sm:inline text-slate-500">
                {apiStatus === 'connected'
                  ? 'Connected'
                  : apiStatus === 'checking'
                    ? 'Syncing…'
                    : 'Offline'}
              </span>
            </div>

            {/* User Indicator */}
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200/80">
              <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center justify-center">
                {userInitial}
              </div>
              <span className="text-xs font-medium text-slate-700 hidden sm:inline">
                {user?.name || 'Account'}
              </span>
            </div>
          </div>
        </header>

        {/* Main Routed Page Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 box-border">
          {children}
        </main>

        {/* Clean Footer Sitting Directly Below Content */}
        <footer className="mt-8 py-5 px-4 sm:px-6 lg:px-8 border-t border-slate-200/80 text-xs text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left max-w-7xl mx-auto w-full box-border">
          <span>© {new Date().getFullYear()} Pocketwise</span>
          <span className="text-slate-400">Personal expense management system</span>
        </footer>
      </div>
    </div>
  );
}

export default Layout;
