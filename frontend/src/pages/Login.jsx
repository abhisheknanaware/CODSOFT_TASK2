import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { LuBrain, LuArrowRight, LuCircleAlert } from 'react-icons/lu';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    usernameOrEmail: '',
    password: '',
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
    if (!formData.usernameOrEmail || !formData.password) {
      setError('Please fill in all fields');
      return;
    }

    try {
      setError('');
      setLoading(true);
      await login(formData.usernameOrEmail, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto my-14 max-w-md w-full px-4">
      <div className="premium-card p-8 rounded-2xl shadow-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="flex justify-center mb-4">
            <LuBrain size={36} className="text-brand-primary brand-glow" />
          </div>
          <h2 className="font-title text-2xl font-extrabold text-zinc-900 tracking-tight">Welcome back</h2>
          <p className="text-xs text-zinc-500 mt-1">Log in to test your skills and publish custom quizzes</p>
        </div>

        {error && (
          <div className="flex items-center gap-2.5 rounded-lg bg-red-50 border border-red-100 p-3.5 text-xs text-red-700 mb-6 leading-relaxed shadow-sm shadow-red-500/5">
            <LuCircleAlert size={15} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-wider" htmlFor="usernameOrEmail">
              Username or Email
            </label>
            <input
              type="text"
              id="usernameOrEmail"
              name="usernameOrEmail"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="Enter your username or email"
              value={formData.usernameOrEmail}
              onChange={handleChange}
              disabled={loading}
              required
            />
          </div>

          <div className="mb-6">
            <label className="block text-[10px] font-bold text-zinc-500 mb-2 uppercase tracking-wider" htmlFor="password">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="w-full rounded-lg bg-white border border-zinc-200 px-4 py-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-700 focus:ring-2 focus:ring-zinc-800 transition-all"
              placeholder="••••••••"
              value={formData.password}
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
            {loading ? 'Logging in...' : 'Login'}
            {!loading && <LuArrowRight size={14} />}
          </button>
        </form>

        <div className="text-center mt-6 text-xs text-zinc-500">
          Don't have an account? <Link to="/register" className="text-brand-primary font-semibold hover:underline">Sign Up</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
