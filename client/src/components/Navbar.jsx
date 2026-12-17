import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Leaf,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Coins,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    addToast('You have been logged out.', 'success');
    navigate('/login', { replace: true });
  };

  const navLinks = [
    { to: '/', label: 'Home', end: true },
    { to: '/marketplace', label: 'Marketplace' },
    { to: '/wishlist', label: 'Wishlist' },
    { to: '/lost-and-found', label: 'Lost & Found' },
    { to: '/profile', label: 'Profile' },
  ];

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#1b5e20] text-white shadow-sm'
        : 'text-emerald-50 hover:bg-[#1b5e20]/70 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#2e7d32] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link
          to={user ? '/' : '/login'}
          className="flex items-center gap-2.5 font-bold tracking-tight text-white hover:opacity-95"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#c8e6c9] text-[#1b5e20] shadow-sm">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold">EcoSwap</span>
        </Link>

        {user && (
          <>
            <nav className="hidden md:flex items-center gap-1.5">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={linkClass}
                >
                  {item.label}
                </NavLink>
              ))}

              {user.role === 'admin' && (
                <NavLink to="/admin" className={linkClass}>
                  <span className="inline-flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </span>
                </NavLink>
              )}

              {user.role === 'student' && (
                <Link
                  to="/profile"
                  title="Your Eco Credits Balance"
                  className="ml-2 inline-flex items-center gap-1.5 rounded-full bg-[#e8f5e9] px-3 py-1.5 text-xs font-bold text-[#1b5e20] shadow-sm hover:bg-[#c8e6c9] transition-colors"
                >
                  <Coins className="h-3.5 w-3.5 text-[#2e7d32]" />
                  {user.credits} Credits
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1b5e20]"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </nav>

            <div className="flex items-center gap-2 md:hidden">
              {user.role === 'student' && (
                <Link
                  to="/profile"
                  className="inline-flex items-center gap-1 rounded-full bg-[#e8f5e9] px-2.5 py-1 text-xs font-bold text-[#1b5e20]"
                >
                  <Coins className="h-3.5 w-3.5" />
                  {user.credits}
                </Link>
              )}
              <button
                type="button"
                onClick={() => setMobileOpen((prev) => !prev)}
                className="rounded-lg p-2 text-white hover:bg-[#1b5e20]"
                aria-label="Toggle navigation menu"
              >
                {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </>
        )}
      </div>

      {user && mobileOpen && (
        <div className="border-t border-white/15 bg-[#256929] px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
            {user.role === 'admin' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                Admin Dashboard
              </NavLink>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex items-center justify-center gap-2 rounded-lg bg-[#1b5e20] px-3 py-2 text-sm font-semibold text-white"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
