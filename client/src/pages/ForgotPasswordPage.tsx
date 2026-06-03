import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, ArrowLeft } from 'lucide-react';
import { fetchApi } from '../utils/api';

export const ForgotPasswordPage = () => {

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState('');

  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState('');

  const [error, setError] = useState('');

  // ===== CHECK EMAIL =====
  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);
    setError('');
    setMessage('');

    try {

      const data = await fetchApi('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });

      if (data.exists) {
        setStep(2);
      }

    } catch (err: any) {

      setError(err.message || 'Có lỗi xảy ra');

    } finally {

      setLoading(false);

    }
  };

  // ===== RESET PASSWORD =====
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();

    setLoading(true);

    setError('');

    setMessage('');

    try {

      const data = await fetchApi('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({
          email,
          newPassword
        }),
      });

      setMessage(data.message);

    } catch (err: any) {

      setError(err.message || 'Có lỗi xảy ra');

    } finally {

      setLoading(false);

    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center px-4">

      <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">

        {/* Header */}
        <div className="mb-8 text-center">

          <div className="w-16 h-16 mx-auto rounded-2xl bg-blue-100 flex items-center justify-center mb-4">
            {step === 1 ? (
              <Mail className="w-8 h-8 text-blue-600" />
            ) : (
              <Lock className="w-8 h-8 text-blue-600" />
            )}
          </div>

          <h1 className="text-3xl font-black text-gray-900">

            {step === 1
              ? 'Quên mật khẩu'
              : 'Đặt lại mật khẩu'}

          </h1>

          <p className="text-gray-500 mt-3 text-sm leading-relaxed">

            {step === 1
              ? 'Nhập email để xác minh tài khoản.'
              : 'Nhập mật khẩu mới cho tài khoản của bạn.'}

          </p>
        </div>

        {/* STEP 1 */}
        {step === 1 && (
          <form
            onSubmit={handleCheckEmail}
            className="space-y-5"
          >

            <div>

              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                Email
              </label>

              <input
                type="email"
                placeholder="Nhập email của bạn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full h-14 px-4 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black tracking-wide transition-all disabled:opacity-50"
            >
              {loading ? 'ĐANG KIỂM TRA...' : 'TIẾP TỤC'}
            </button>

          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form
            onSubmit={handleResetPassword}
            className="space-y-5"
          >

            <div>

              <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-2">
                Mật khẩu mới
              </label>

              <input
                type="password"
                placeholder="Nhập mật khẩu mới"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                className="w-full h-14 px-4 rounded-2xl border border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 outline-none transition-all"
              />

            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black tracking-wide transition-all disabled:opacity-50"
            >
              {loading ? 'ĐANG ĐỔI...' : 'ĐỔI MẬT KHẨU'}
            </button>

          </form>
        )}

        {/* SUCCESS */}
        {message && (
          <div className="mt-5 bg-green-50 border border-green-200 text-green-700 rounded-2xl px-4 py-3 text-sm font-medium">
            {message}
          </div>
        )}

        {/* ERROR */}
        {error && (
          <div className="mt-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-sm font-medium">
            {error}
          </div>
        )}

        {/* Back */}
        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-gray-500 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại đăng nhập
        </Link>

      </div>

    </div>
  );
};