import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  Briefcase,
  LayoutDashboard,
  KanbanSquare,
  ListFilter,
  Sparkles,
  PlusCircle,
  LogOut,
  Menu,
  X,
  User as UserIcon,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const { currentUser, userProfile, logout } = useAuth();
  const { success } = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      success('Logged out successfully');
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const navLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { to: '/board', label: 'Kanban Board', icon: <KanbanSquare className="w-4 h-4" /> },
    { to: '/applications', label: 'Application List', icon: <ListFilter className="w-4 h-4" /> },
    { to: '/chat', label: 'AI Copilot', icon: <Sparkles className="w-4 h-4 text-blue-400" /> },
  ];

  const getInitials = (name?: string) => {
    if (!name) return 'JD';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <nav
      id="main-navbar"
      className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <Link
              id="nav-brand-logo"
              to={currentUser ? '/dashboard' : '/'}
              className="flex items-center gap-3 group"
            >
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <div className="w-3.5 h-3.5 bg-white rounded-xs" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-white text-lg tracking-tight leading-tight">
                  ApplyTrack
                </span>
                <span className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">
                  Personal CRM
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            {currentUser && (
              <div className="hidden md:flex items-center gap-1.5">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    id={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
                      }`
                    }
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Right Action Items */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <>
                <Link
                  id="nav-add-btn"
                  to="/applications/new"
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-semibold rounded-full shadow-md shadow-blue-600/20 hover:shadow-blue-600/30 transition-all"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Add Application</span>
                </Link>

                <div className="h-5 w-px bg-slate-800 mx-1" />

                <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-slate-800/80 border border-slate-750 text-slate-300 text-xs font-medium">
                  <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-200">
                    {getInitials(userProfile?.name)}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="max-w-[110px] truncate font-semibold text-white text-xs leading-none" title={userProfile?.email}>
                      {userProfile?.name || 'User'}
                    </span>
                    <span className="text-[9px] text-slate-400 leading-none mt-0.5">Active Tracker</span>
                  </div>
                </div>

                <button
                  id="nav-logout-btn"
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  id="nav-login-link"
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                >
                  Log In
                </Link>
                <Link
                  id="nav-signup-link"
                  to="/signup"
                  className="px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-full shadow-md shadow-blue-600/25 transition-all"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            {currentUser && (
              <Link
                to="/applications/new"
                id="mobile-add-btn"
                className="p-2 bg-blue-600 text-white rounded-full shadow-sm"
                aria-label="Add Application"
              >
                <PlusCircle className="w-4 h-4" />
              </Link>
            )}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          id="mobile-nav-drawer"
          className="md:hidden border-b border-slate-800 bg-slate-900 px-4 pt-2 pb-4 space-y-1 shadow-2xl"
        >
          {currentUser ? (
            <>
              <div className="px-3 py-2.5 mb-2 rounded-xl bg-slate-800 flex items-center justify-between border border-slate-700">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-200">
                    {getInitials(userProfile?.name)}
                  </div>
                  <div className="text-xs">
                    <p className="font-bold text-white">
                      {userProfile?.name || 'Job Seeker'}
                    </p>
                    <p className="text-slate-400 truncate text-[11px]">{userProfile?.email}</p>
                  </div>
                </div>
                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-600/20 text-blue-400 border border-blue-500/30">
                  Pro
                </span>
              </div>

              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800'
                    }`
                  }
                >
                  {link.icon}
                  <span>{link.label}</span>
                </NavLink>
              ))}

              <div className="pt-2 border-t border-slate-800">
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 hover:bg-slate-800 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 text-sm font-semibold text-slate-300 bg-slate-800 rounded-xl"
              >
                Log In
              </Link>
              <Link
                to="/signup"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 rounded-xl"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
