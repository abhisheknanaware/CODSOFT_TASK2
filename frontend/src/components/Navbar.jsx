import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LuBrain, LuLogOut, LuLayoutDashboard, LuCirclePlus, LuBookOpen, LuMenu, LuX, LuUser as UserIcon } from 'react-icons/lu';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  // Close drawer on path changes
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 w-full  bg-white/90 py-4 backdrop-blur-md shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Brand Logo with pulse indicator */}
        <Link to="/" className="flex items-center gap-1.5 font-title text-base sm:text-lg font-black tracking-tight text-zinc-900 hover:opacity-90 transition-opacity">
          <LuBrain size={18} className="text-brand-primary brand-glow" />
          <span className="flex items-center gap-1">
            <span>Quiz<span className="text-brand-primary">Quest</span></span>
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse mt-0.5" />
          </span>
        </Link>

        {/* Desktop Navigation Links (md and up) */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/quizzes"
            className="relative py-1 text-xs font-bold uppercase tracking-wider text-zinc-550 hover:text-zinc-950 transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-brand-primary after:transition-all after:duration-200 flex items-center gap-1.5"
            title="Browse Quizzes"
          >
            <LuBookOpen size={13} />
            <span>Quizzes</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-6">
              <Link
                to="/create-quiz"
                className="relative py-1 text-xs font-bold uppercase tracking-wider text-zinc-550 hover:text-zinc-950 transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-brand-primary after:transition-all after:duration-200 flex items-center gap-1.5"
                title="Create a Quiz"
              >
                <LuCirclePlus size={13} />
                <span>Create</span>
              </Link>
              <Link
                to="/dashboard"
                className="relative py-1 text-xs font-bold uppercase tracking-wider text-zinc-550 hover:text-zinc-950 transition-colors after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-brand-primary after:transition-all after:duration-200 flex items-center gap-1.5"
                title="User Dashboard"
              >
                <LuLayoutDashboard size={13} />
                <span>Dashboard</span>
              </Link>

              <div className="h-4 w-px bg-zinc-200" />

              <div className="flex items-center gap-2 select-none">
                <div className="w-7 h-7 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-[10px] font-bold text-brand-primary uppercase">
                  {user.username.substring(0, 2)}
                </div>
                <span className="text-xs text-zinc-700 font-bold">
                  {user.username}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-zinc-50/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-550 transition-all hover:bg-zinc-100 hover:border-zinc-300 hover:text-zinc-900 cursor-pointer active:scale-95"
                title="Logout Account"
              >
                <LuLogOut size={11} />
                <span>Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-5">
              <Link
                to="/login"
                className="text-xs font-bold text-zinc-550 hover:text-zinc-950 transition-colors uppercase tracking-wider py-1"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-[10px] font-bold uppercase tracking-wider px-4 py-2.5 transition-all shadow-[0_2px_4px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.06)] active:scale-95 cursor-pointer"
              >
                Sign up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button (Hamburger) */}
        <div className="flex md:hidden">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-lg border border-zinc-200 p-2 text-zinc-650 hover:bg-zinc-50 transition-colors cursor-pointer"
            aria-label="Toggle menu"
          >
            {isOpen ? <LuX size={18} /> : <LuMenu size={18} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/20 backdrop-blur-sm md:hidden animate-fade-in"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Mobile Drawer Menu */}
      <div
        className={`fixed top-0 right-0 z-50 h-full w-[280px] bg-white border-l border-zinc-200 p-6 shadow-2xl transition-transform duration-300 ease-out md:hidden ${isOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        <div className="flex flex-col h-full justify-between">
          <div>
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-zinc-100 pb-5 mb-6">
              <span className="flex items-center gap-1.5 font-title text-base font-black tracking-tight text-zinc-900">
                <LuBrain size={18} className="text-brand-primary brand-glow" />
                <span>QuizQuest</span>
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="rounded-lg border border-zinc-200 p-1.5 text-zinc-550 hover:bg-zinc-50 cursor-pointer"
              >
                <LuX size={16} />
              </button>
            </div>

            {/* Links */}
            <div className="flex flex-col gap-4">
              <Link
                to="/quizzes"
                className="flex items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 transition-all"
              >
                <LuBookOpen size={16} className="text-zinc-450" />
                <span>Browse Quizzes</span>
              </Link>

              {user ? (
                <>
                  <Link
                    to="/create-quiz"
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 transition-all"
                  >
                    <LuCirclePlus size={16} className="text-zinc-450" />
                    <span>Create a Quiz</span>
                  </Link>

                  <Link
                    to="/dashboard"
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-xs font-bold uppercase tracking-wider text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 transition-all"
                  >
                    <LuLayoutDashboard size={16} className="text-zinc-450" />
                    <span>Dashboard</span>
                  </Link>
                </>
              ) : null}
            </div>
          </div>

          {/* User Section at Bottom */}
          <div className="border-t border-zinc-100 pt-6">
            {user ? (
              <div className="flex flex-col gap-5">
                <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3.5 border border-zinc-100 select-none">
                  <div className="w-9 h-9 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-xs font-bold text-brand-primary uppercase">
                    {user.username.substring(0, 2)}
                  </div>
                  <div className="overflow-hidden">
                    <div className="text-xs font-bold text-zinc-800 truncate">{user.username}</div>
                    <div className="text-[10px] text-zinc-450 truncate">{user.email}</div>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-50 hover:bg-red-100/70 border border-red-100 py-3 text-xs font-bold uppercase tracking-wider text-red-650 transition-all cursor-pointer"
                >
                  <LuLogOut size={14} />
                  <span>Log Out</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  to="/login"
                  className="flex w-full items-center justify-center rounded-lg border border-zinc-200 py-3 text-xs font-bold uppercase tracking-wider text-zinc-700 hover:bg-zinc-50 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="flex w-full items-center justify-center rounded-lg bg-zinc-900 hover:bg-zinc-800 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
