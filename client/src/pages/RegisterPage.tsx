import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  Plane,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    dob: '',
    password: '',
    confirmPassword: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.password) {
      setError('Vui lòng nhập đầy đủ thông tin bắt buộc');
      return;
    }

    if (formData.password.length < 6) {
      setError('Mật khẩu phải ít nhất 6 ký tự');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      await register(
        formData.name,
        formData.email,
        formData.password,
        formData.phone,
        formData.dob
      );

      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Đăng ký thất bại');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition';

  const labelClass = 'text-sm font-medium text-slate-600';

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 relative overflow-hidden">

      {/* background blur */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/10 blur-[100px] rounded-full -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-cyan-600/10 blur-[100px] rounded-full -ml-20 -mb-20" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl bg-white rounded-3xl p-10 shadow-2xl border border-gray-100 relative z-10"
      >

        {/* HEADER */}
        <div className="text-center mb-10 space-y-6">

          <Link to="/" className="inline-flex items-center gap-3 group">
            <div className="bg-blue-600 p-2 rounded-xl group-hover:rotate-12 transition">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <span className="text-3xl font-black text-blue-600">AirPass</span>
          </Link>

          <div>
            <h1 className="text-3xl font-black text-gray-900 uppercase">
              Tạo tài khoản
            </h1>
            <p className="text-gray-500 mt-1">Đăng ký để bắt đầu trải nghiệm</p>
          </div>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-600 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* NAME + PHONE */}
          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-1">
              <label className={labelClass}>Họ tên</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Nhập họ tên"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Số điện thoại</label>
              <div className="relative">
                <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Nhập số điện thoại"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>

          {/* DOB */}
          <div className="space-y-1">
            <label className={labelClass}>Ngày sinh</label>
            <div className="relative">
              <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="date"
                value={formData.dob}
                onChange={(e) =>
                  setFormData({ ...formData, dob: e.target.value })
                }
                className={`${inputClass} pl-10 text-slate-600`}
              />
            </div>
          </div>

          {/* EMAIL */}
          <div className="space-y-1">
            <label className={labelClass}>Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                placeholder="Nhập email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="grid grid-cols-2 gap-4">

            <div className="space-y-1">
              <label className={labelClass}>Mật khẩu</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  placeholder="Mật khẩu"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className={labelClass}>Xác nhận</label>
              <div className="relative">
                <ShieldCheck className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="password"
                  placeholder="Nhập lại mật khẩu"
                  value={formData.confirmPassword}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value
                    })
                  }
                  className={`${inputClass} pl-10`}
                />
              </div>
            </div>
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition"
          >
            {isLoading ? (
              <Loader2 className="animate-spin" />
            ) : (
              <>
                <ArrowRight className="w-5 h-5" />
                ĐĂNG KÝ
              </>
            )}
          </button>
        </form>

        {/* FOOTER */}
        <div className="mt-6 text-center text-sm">
          <Link to="/login" className="text-blue-600 hover:underline">
            Đã có tài khoản? Đăng nhập
          </Link>
        </div>
      </motion.div>
    </div>
  );
};