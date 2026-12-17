import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, GraduationCap, Mail, Lock, User } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const ALLOWED_SUFFIXES = ['.edu', '.ac.in', '.edu.in', '.campus.edu'];
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function validateStudentEmailClient(email) {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed) return 'College email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  const domain = trimmed.split('@')[1];
  const isCollege = ALLOWED_SUFFIXES.some(
    (suffix) => domain.endsWith(suffix) && domain.length > suffix.length
  );
  if (!isCollege) {
    return 'Only college email addresses are allowed';
  }
  return '';
}

export default function StudentAuthPage() {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { setUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      const emailErr = validateStudentEmailClient(email);
      if (emailErr) {
        setError(emailErr);
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
    } else {
      if (!EMAIL_REGEX.test(email.trim())) {
        setError('Please enter a valid college email.');
        return;
      }
      if (!password) {
        setError('Please enter your password.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === 'register'
          ? '/api/auth/student/register'
          : '/api/auth/student/login';

      const payload =
        mode === 'register'
          ? { name: name.trim(), email: email.trim(), password }
          : { email: email.trim(), password };

      const data = await apiFetch(endpoint, {
        method: 'POST',
        body: payload,
      });

      setUser(data.user);
      addToast(data.message || 'Welcome to EcoSwap!', 'success');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e8f5e9] via-[#f5faf5] to-[#c8e6c9] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-emerald-100">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2e7d32] hover:text-[#1b5e20]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Portal Selection
        </Link>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f5e9] text-[#2e7d32]">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Campus Student Portal
            </h1>
            <p className="text-xs text-gray-500">
              Verified `.edu`, `.ac.in`, `.edu.in` students
            </p>
          </div>
        </div>

        {/* Toggle Tabs */}
        <div className="mt-6 grid grid-cols-2 rounded-xl bg-[#e8f5e9] p-1">
          <button
            type="button"
            onClick={() => switchMode('login')}
            className={`rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === 'login'
                ? 'bg-[#2e7d32] text-white shadow-sm'
                : 'text-[#1b5e20] hover:bg-white/50'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => switchMode('register')}
            className={`rounded-lg py-2 text-sm font-semibold transition-all ${
              mode === 'register'
                ? 'bg-[#2e7d32] text-white shadow-sm'
                : 'text-[#1b5e20] hover:bg-white/50'
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          {mode === 'register' && (
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Name
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Johnson"
                  className="eco-input pl-10"
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              College Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="eco-input pl-10"
                required
              />
            </div>
            {mode === 'register' && (
              <p className="mt-1 text-xs text-gray-500">
                Must be a valid college domain (.edu, .ac.in, .edu.in).
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-semibold text-gray-700">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="eco-input pl-10"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="eco-btn-primary w-full py-3"
          >
            {submitting
              ? mode === 'register'
                ? 'Creating Account...'
                : 'Signing In...'
              : mode === 'register'
                ? 'Create Account'
                : 'Login to EcoSwap'}
          </button>
        </form>

        {mode === 'login' && (
          <div className="mt-6 rounded-xl bg-[#f5faf5] border border-emerald-100 p-3.5 text-xs text-gray-600">
            <p className="font-semibold text-[#1b5e20]">Demo Student Accounts:</p>
            <p className="mt-1">
              <span className="font-mono">ananya@mit.edu</span> or{' '}
              <span className="font-mono">rohan@iitb.ac.in</span> (Password:{' '}
              <span className="font-mono">Student@123</span>)
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
