import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LuBrain, LuUserPlus, LuCircleAlert } from 'react-icons/lu';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { username, email, password, confirmPassword } = formData;

    if (!username || !email || !password || !confirmPassword) {
      setError('Please fill in all fields');
      return;
    }

    if (username.length < 3) {
      setError('Username must be at least 3 characters long');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await register(username, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to register. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto my-10 max-w-md w-full px-4">
      <div className="premium-card p-8 rounded-2xl shadow-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex justify-center mb-4">
            <LuBrain size={36} className="text-brand-primary brand-glow" />
          </div>
          <h2 className="font-title text-2xl font-extrabold text-zinc-900 tracking-tight">Join QuizQuest</h2>
          <p className="text-xs text-zinc-500 mt-1">Create an account to build quizzes and track attempts</p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-lg bg-red-50 border border-red-100 p-3.5 text-xs text-red-700 mb-6 leading-relaxed shadow-sm shadow-red-500/5">
            <LuCircleAlert size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-[10px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="username">
              Username
            </label>
            <input
              type="text"
              id="username"
              name="username"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="e.g. quizmaster"
              value={formData.username}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-[10px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="email">
              Email Address
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-[10px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="Min. 6 characters"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-5">
            <label className="block text-[10px] font-bold text-zinc-500 mb-1.5 uppercase tracking-wider" htmlFor="confirmPassword">
              Confirm Password
            </label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="Repeat password"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 py-3.5 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-zinc-500">
          Already have an account? <Link to="/login" className="text-brand-primary font-semibold hover:underline">Login</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
