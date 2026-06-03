import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNavigate, Link } from 'react-router-dom';
import { User, Mail, Phone, Calendar, MapPin, Shield, LogOut, Edit2, Check, X, Plane, Clock, ChevronRight, Star, Heart, ShieldCheck, XCircle, AlertCircle, CheckCircle2, Upload, Copy, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { fetchApi } from '../utils/api';
import type { Booking } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
const safeFormat = (date: any, fmt: string, options?: any) => {
  try {
    if (!date) return '--:--';

    let d: Date;

    if (typeof date === 'string') {
      d = new Date(date.includes('T') ? date : date.replace(' ', 'T'));
    } else {
      d = new Date(date);
    }

    if (isNaN(d.getTime())) return '--:--';

    return format(d, fmt, options);
  } catch {
    return '--:--';
  }
};

export const ProfilePage = () => {
  const { user, logout } = useAuth();
  const { lastMessage } = useSocket();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [isEditing, setIsEditing] = useState(false);
const [editData, setEditData] = useState({ 
  name: user?.name || '', 
  phone: user?.phone || '', 
  dob: user?.dob
    ? new Date(user.dob).toISOString().split('T')[0]
    : '',
  avatar_url: user?.avatar_url || ''
});

const [passwordData, setPasswordData] = useState({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
});
  const [loading, setLoading] = useState(true);
  const [ratingBookingId, setRatingBookingId] = useState<string | null>(null);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);
  const [flightRating, setFlightRating] = useState(5);
  const [airlineRating, setAirlineRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [cancellationReason, setCancellationReason] = useState<string>('');
  const [customReason, setCustomReason] = useState<string>('');
  const [showCancelSuccess, setShowCancelSuccess] = useState(false);
  const [selectedBookingForTicket, setSelectedBookingForTicket] = useState<Booking | null>(null);
const getDuration = (departure: string, arrival: string) => {
  const start = new Date(departure).getTime();
  const end = new Date(arrival).getTime();

  const diff = end - start;

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
};

  const cancellationReasons = [
    'Thay đổi kế hoạch cá nhân',
    'Tìm thấy giá vé rẻ hơn',
    'Lỗi khi đặt vé (sai thông tin)',
    'Vấn đề về sức khỏe/công việc đột xuất',
    'Khác (tự viết lý do)'
  ];

  const presetAvatars = [
    'https://i.pravatar.cc/150?u=1',
    'https://i.pravatar.cc/150?u=2',
    'https://i.pravatar.cc/150?u=3',
    'https://i.pravatar.cc/150?u=4',
    'https://i.pravatar.cc/150?u=5',
    'https://i.pravatar.cc/150?u=6',
  ];

  useEffect(() => {
    const loadBookings = async () => {
      setLoading(true);
      try {
        const data = await fetchApi('/api/bookings');
        setBookings(data);
      } catch (error) {
        console.error('Failed to load bookings:', error);
      } finally {
        setLoading(false);
      }
    };
    loadBookings();
  }, []);

  useEffect(() => {
    if (lastMessage) {
      const relevantTypes = [
        'BOOKING_CREATED', 
        'BOOKING_CANCELLED', 
        'BOOKING_CONFIRMED', 
        'BOOKING_COMPLETED',
        'FLIGHT_COMPLETED'
      ];
      if (relevantTypes.includes(lastMessage.type)) {
        const refresh = async () => {
          try {
            const data = await fetchApi('/api/bookings');
            setBookings(data);
          } catch (error) {
            console.error('Failed to refresh bookings:', error);
          }
        };
        refresh();
      }
    }
  }, [lastMessage]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
    const updatedUser = await fetchApi('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({
        ...editData,
        dob: editData.dob 
      })
    });

    // update local user
    const currentUser = JSON.parse(
      localStorage.getItem('user') || '{}'
    );

    localStorage.setItem(
      'user',
      JSON.stringify({
        ...currentUser,
        ...updatedUser
      })
    );

    toast.success('Cập nhật thông tin thành công');

    setIsEditing(false);

    window.location.reload();

  } catch (error) {
    toast.error('Cập nhật thất bại');
  }
};
const handleChangePassword = async () => {

  if (
    !passwordData.currentPassword ||
    !passwordData.newPassword ||
    !passwordData.confirmPassword
  ) {
    toast.error('Vui lòng nhập đầy đủ thông tin');
    return;
  }

  if (
    passwordData.newPassword !==
    passwordData.confirmPassword
  ) {
    toast.error('Mật khẩu xác nhận không khớp');
    return;
  }

  if (passwordData.newPassword.length < 6) {
    toast.error('Mật khẩu phải từ 6 ký tự');
    return;
  }

  try {

    await fetchApi('/api/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify({
        currentPassword:
          passwordData.currentPassword,
        newPassword:
          passwordData.newPassword
      })
    });

    toast.success('Đổi mật khẩu thành công');

    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });

  } catch (error: any) {
    toast.error(
      error.message || 'Đổi mật khẩu thất bại'
    );
  }
};

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error('Kích thước ảnh không được vượt quá 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditData({ ...editData, avatar_url: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(`Đã sao chép ${label}`);
  };

  const handleCancelBooking = async () => {
    if (!cancellingBookingId) return;
    
    const reason = cancellationReason === 'Khác (tự viết lý do)' ? customReason : cancellationReason;
    if (!reason) {
      toast.error('Vui lòng chọn hoặc nhập lý do huỷ vé');
      return;
    }

    try {
      await fetchApi(`/api/bookings/${cancellingBookingId}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason })
      });
      
      setBookings(bookings.map(b => b._id === cancellingBookingId ? { ...b, status: 'cancelled' } : b));
      setCancellingBookingId(null);
      setCancellationReason('');
      setCustomReason('');
      setShowCancelSuccess(true);
    } catch (error: any) {
      toast.error(error.message || 'Huỷ vé thất bại');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="space-y-4">
            <span className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]">Hồ sơ cá nhân</span>
            <h2 className="text-5xl font-serif italic text-slate-900 tracking-tight leading-none">
              Chào mừng trở lại, <br />
              <span className="not-italic font-sans font-black uppercase">{user.name.split(' ')[0]}</span>
            </h2>
          </div>
          <div className="flex items-center space-x-3 text-slate-400">
            <ShieldCheck className="w-5 h-5 text-brand-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Tài khoản được bảo mật 2 lớp</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Profile Card */}
          <aside className="lg:col-span-4 space-y-8 sticky top-32">
            <div className="glass p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 space-y-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
              
              <div className="flex flex-col items-center space-y-6 relative z-10">
                <div className="relative group">
                  <div className="w-32 h-32 bg-brand-100 rounded-[2.5rem] flex items-center justify-center border-4 border-white shadow-xl shadow-brand-100 overflow-hidden">
                    {user.avatar_url ? (
                      <img 
                        src={user.avatar_url} 
                        alt={user.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <User className="w-16 h-16 text-brand-600" />
                    )}
                  </div>
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="absolute bottom-0 right-0 w-10 h-10 bg-slate-900 text-white rounded-2xl flex items-center justify-center shadow-lg hover:bg-brand-600 transition-all active:scale-90"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-center">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">{user.name}</h3>
                  <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">Thành viên hạng Vàng</span>
                </div>
              </div>

              <div className="space-y-6">
                {isEditing ? (
                  <form onSubmit={handleUpdateProfile} className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-2">Họ và tên</label>
                      <input 
                        type="text" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                        value={editData.name}
                        onChange={(e) => setEditData({...editData, name: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-2">Số điện thoại</label>
                      <input 
                        type="tel" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                        value={editData.phone}
                        onChange={(e) => setEditData({...editData, phone: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-2">Ngày sinh</label>
                      <input 
                        type="date"
                        lang="vi" 
                        className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                        value={editData.dob}
                        onChange={(e) => setEditData({...editData, dob: e.target.value})}
                        required
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[8px] font-black text-slate-400 uppercase tracking-widest ml-2">Ảnh đại diện</label>
                      <div className="grid grid-cols-6 gap-2">
                        {presetAvatars.map((avatar, idx) => (
                          <button
                            key={avatar}
                            type="button"
                            onClick={() => setEditData({...editData, avatar_url: avatar})}
                            className={cn(
                              "w-full aspect-square rounded-lg overflow-hidden border-2 transition-all",
                              editData.avatar_url === avatar ? "border-brand-600 scale-95" : "border-transparent hover:border-slate-200"
                            )}
                          >
                            <img src={avatar} alt={`Avatar ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          </button>
                        ))}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <input 
                            type="file" 
                            id="avatar-upload"
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                          />
                          <label 
                            htmlFor="avatar-upload"
                            className="flex-1 flex items-center justify-center space-x-2 bg-slate-50 border border-dashed border-slate-200 rounded-xl p-3 text-[10px] font-bold text-slate-500 hover:border-brand-500 hover:text-brand-600 cursor-pointer transition-all"
                          >
                            <Upload className="w-3 h-3" />
                            <span>Tải ảnh từ máy tính</span>
                          </label>
                        </div>
                        <div className="relative group/url">
                          <input 
                            type="url" 
                            placeholder="Hoặc nhập URL ảnh của bạn..."
                            className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 pr-10 text-[10px] font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                            value={editData.avatar_url}
                            onChange={(e) => setEditData({...editData, avatar_url: e.target.value})}
                          />
                          {editData.avatar_url && (
                            <button 
                              type="button"
                              onClick={() => copyToClipboard(editData.avatar_url, 'URL ảnh')}
                              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-brand-600 transition-colors"
                              title="Sao chép URL"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2 pt-2">
                      <button 
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="flex-1 py-3 rounded-xl border border-slate-100 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
                      >Hủy</button>
                      <button 
                        type="submit"
                        className="flex-1 bg-brand-600 text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-700 transition-all shadow-lg shadow-brand-100"
                      >Lưu</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group/item relative">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Mail className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Email</div>
                        <div className="text-xs font-bold text-slate-700 truncate">{user.email}</div>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(user.email, 'Email')}
                        className="p-2 opacity-0 group-hover/item:opacity-100 transition-all text-slate-400 hover:text-brand-600"
                        title="Sao chép Email"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-100 group/item relative">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Phone className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Số điện thoại</div>
                        <div className="text-xs font-bold text-slate-700 truncate">{user.phone || 'Chưa cập nhật'}</div>
                      </div>
                      {user.phone && (
                        <button 
                          onClick={() => copyToClipboard(user.phone, 'Số điện thoại')}
                          className="p-2 opacity-0 group-hover/item:opacity-100 transition-all text-slate-400 hover:text-brand-600"
                          title="Sao chép Số điện thoại"
                        >
                          <Copy className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                        <Calendar className="w-5 h-5 text-slate-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Ngày sinh</div>
                        <div className="text-xs font-bold text-slate-700 truncate">{user.dob
                        ? safeFormat(user.dob, 'dd/MM/yyyy')
                        : 'Chưa cập nhật'}</div>
                      </div>
                    </div>
                  </>
                )}
              </div>

{/* Change Password */}
<div className="bg-slate-50 border border-slate-100 rounded-[2rem] p-6 space-y-5">
  <div>
    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
      Đổi mật khẩu
    </h3>
    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
      Bảo mật tài khoản của bạn
    </p>
  </div>

  <div className="space-y-3">
    <input
      type="password"
      placeholder="Mật khẩu hiện tại"
      value={passwordData.currentPassword}
      onChange={(e) =>
        setPasswordData({
          ...passwordData,
          currentPassword: e.target.value
        })
      }
      className="w-full bg-white border border-slate-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
    />

    <input
      type="password"
      placeholder="Mật khẩu mới"
      value={passwordData.newPassword}
      onChange={(e) =>
        setPasswordData({
          ...passwordData,
          newPassword: e.target.value
        })
      }
      className="w-full bg-white border border-slate-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
    />

    <input
      type="password"
      placeholder="Xác nhận mật khẩu mới"
      value={passwordData.confirmPassword}
      onChange={(e) =>
        setPasswordData({
          ...passwordData,
          confirmPassword: e.target.value
        })
      }
      className="w-full bg-white border border-slate-100 rounded-xl p-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 outline-none transition-all"
    />
  </div>

  <button
    onClick={handleChangePassword}
    className="w-full bg-slate-900 text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-600 transition-all"
  >
    Cập nhật mật khẩu
  </button>
</div>
              <button 
                onClick={() => { logout(); navigate('/'); }}
                className="w-full flex items-center justify-center space-x-3 py-5 rounded-2xl border border-slate-100 text-slate-400 hover:text-red-500 hover:border-red-100 hover:bg-red-50 transition-all font-black text-xs uppercase tracking-widest"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất tài khoản</span>
              </button>
            </div>

            <div className="p-8 bg-slate-900 rounded-[3rem] text-white space-y-6 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-brand-400" />
                </div>
                <h4 className="text-lg font-black tracking-tight leading-tight uppercase">Đặc quyền VIP</h4>
                <p className="text-slate-400 text-[10px] font-medium leading-relaxed">Bạn chỉ còn 3 chuyến bay nữa để nâng cấp lên hạng Kim Cương với nhiều ưu đãi phòng chờ thương gia.</p>
                <button className="w-full bg-white/10 text-white py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-white/20 transition-all">XEM TIẾN TRÌNH</button>
              </div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-500/10 rounded-full blur-3xl" />
            </div>
          </aside>

          {/* Booking History */}
          <main className="lg:col-span-8 space-y-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest">Lịch sử đặt vé</h2>
              <div className="flex items-center space-x-2 text-slate-400">
                <Clock className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Cập nhật 5 phút trước</span>
              </div>
            </div>

            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-48 bg-white rounded-[2.5rem] animate-pulse" />
                ))}
              </div>
            ) : bookings.length > 0 ? (
              <div className="space-y-6">
                {bookings.map((booking, i) => (
                  <motion.div 
                    key={`${booking.id}-${i}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="group bg-white rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl hover:shadow-slate-200 transition-all border border-slate-100 relative overflow-hidden"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                      {/* Flight Info */}
                      <div className="md:col-span-8 space-y-8">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                              <Plane className="w-6 h-6 text-brand-600" />
                            </div>
                            <div>
                              <div className="text-lg font-black text-slate-900 tracking-tight uppercase">{booking.airline_name}</div>
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã đặt chỗ: <span className="text-brand-600 font-mono">#{booking.id}</span></div>
                            </div>
                          </div>
                          <div className={cn(
                            "px-4 py-1 rounded-full border text-[10px] font-black uppercase tracking-widest",
                            booking.status === 'confirmed' ? "bg-green-50 text-green-600 border-green-100" : 
                            booking.status === 'pending' ? "bg-yellow-50 text-yellow-600 border-yellow-100" :
                            booking.status === 'completed' ? "bg-blue-50 text-blue-600 border-blue-100" :
                            "bg-red-50 text-red-600 border-red-100"
                          )}>
                            {booking.status === 'confirmed' ? 'Đã xác nhận' : 
                             booking.status === 'pending' ? 'Chờ xác nhận' : 
                             booking.status === 'completed' ? 'Hoàn thành' : 'Đã hủy'}
                          </div>
                        </div>

                        <div className="flex justify-between items-center px-4">
                          <div className="text-center space-y-1">
                            <div className="text-2xl font-black text-slate-900">{safeFormat(booking.departure_time, 'HH:mm')}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{booking.origin_code}</div>
                          </div>
                          <div className="flex-1 px-8 flex flex-col items-center space-y-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
  {getDuration(booking.departure_time, booking.arrival_time)}
</span>
                            <div className="w-full h-[1px] bg-dashed-line text-slate-200 relative" />
                            <Plane className="w-4 h-4 text-slate-200" />
                          </div>
                          <div className="text-center space-y-1">
                            <div className="text-2xl font-black text-slate-900">{safeFormat(booking.arrival_time, 'HH:mm')}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{booking.destination_code}</div>
                          </div>
                        </div>

                        {/* Additional Services */}
                        {booking.additional_services && (
                          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap gap-3">
                            {(() => {
                              try {
                                const services = JSON.parse(booking.additional_services);
                                return services.map((service: any, idx: number) => (
  <div key={`${service.label}-${idx}`} className="flex items-center space-x-2 px-3 py-1.5 bg-brand-50 rounded-xl border border-brand-100">
                                    <div className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                                    <span className="text-[9px] font-black text-brand-700 uppercase tracking-widest">{service.label}</span>
                                  </div>
                                ));
                              } catch (e) {
                                return null;
                              }
                            })()}
                          </div>
                        )}
                      </div>

                      {/* Price & Action */}
                      <div className="md:col-span-4 flex flex-col justify-between items-center md:items-end md:border-l md:border-slate-100 md:pl-8">
                        <div className="text-right">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Tổng thanh toán</span>
                          <div className="text-3xl font-black text-slate-900 tracking-tighter">{formatCurrency(booking.total_price)}</div>
                        </div>
                        <div className="flex items-center space-x-4">
                          {booking.status === 'completed' && !booking.is_reviewed && (
                            <button 
                              onClick={() => setRatingBookingId(booking.id)}
                              className="flex items-center space-x-2 text-brand-600 hover:text-brand-700 transition-colors py-2 group/rate"
                            >
                              <Star className="w-4 h-4" />
                              <span className="text-[10px] font-black uppercase tracking-widest">Đánh giá</span>
                            </button>
                          )}
                          {booking.is_reviewed && (
                            <div className="flex items-center space-x-2 text-green-500 py-2">
                              <CheckCircle2 className="w-4 h-4" />
                              <span className="text-[10px] font-black uppercase tracking-widest">Đã đánh giá</span>
                            </div>
                          )}
                          {(booking.status === 'completed' ||
  booking.status === 'cancelled') && (
  <button
    onClick={async () => {
      try {
        await fetchApi(`/api/bookings/${booking.id}`, {
          method: 'DELETE'
        });

        setBookings(prev =>
          prev.filter(b => b.id !== booking.id)
        );

        toast.success('Đã xoá vé');
      } catch (error: any) {
        toast.error(error.message || 'Xoá vé thất bại');
      }
    }}
    className="flex items-center space-x-2 text-slate-400 hover:text-red-500 transition-colors py-2"
  >
    <X className="w-4 h-4" />
    <span className="text-[10px] font-black uppercase tracking-widest">
      Xoá vé
    </span>
  </button>
)}
                          {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                            <button 
                              onClick={() => setCancellingBookingId(booking.id)}
                              className="flex items-center space-x-2 text-red-400 hover:text-red-600 transition-colors py-2 group/cancel"
                            >
                              <XCircle className="w-4 h-4" />
                              <span className="text-[10px] font-black uppercase tracking-widest">Huỷ vé</span>
                            </button>
                          )}
                          {(booking.status === 'confirmed' ||
                            booking.status === 'completed') && (
                          <button 
                            onClick={() => setSelectedBookingForTicket(booking)}
                            className="flex items-center space-x-2 text-brand-600 hover:text-brand-700 transition-colors py-2 group/btn"
                          >
                            <span className="text-[10px] font-black uppercase tracking-widest">Chi tiết vé</span>
                            <ChevronRight className="w-4 h-4 transition-transform group-hover/btn:translate-x-1" />
                          </button>
                            )}
                        </div>
                      </div>
                    </div>
                    
                    {/* Hover Accent */}
                    <div className="absolute top-0 left-0 w-1 h-full bg-brand-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="glass p-20 rounded-[3rem] text-center space-y-8">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <Plane className="w-12 h-12 text-slate-200" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Chưa có chuyến bay nào</h3>
                  <p className="text-slate-400 font-medium max-w-md mx-auto">Lịch sử đặt vé của bạn đang trống. Hãy lên kế hoạch cho chuyến đi đầu tiên cùng AirPass!</p>
                </div>
                <button 
                  onClick={() => navigate('/search')}
                  className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all"
                >
                  TÌM CHUYẾN BAY NGAY
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Cancellation Modal */}
      <AnimatePresence>
        {cancellingBookingId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setCancellingBookingId(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[3rem] p-10 max-w-lg w-full space-y-8 shadow-2xl"
            >
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center">
                  <AlertCircle className="w-6 h-6 text-red-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Huỷ vé máy bay</h2>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Vui lòng chọn lý do huỷ vé</p>
                </div>
              </div>

              <div className="space-y-3">
                {cancellationReasons.map((reason, i) => (
                  <button
                    key={reason}
                    onClick={() => setCancellationReason(reason)}
                    className={cn(
                      "w-full p-4 rounded-2xl text-left text-xs font-bold transition-all border-2",
                      cancellationReason === reason 
                        ? "border-brand-600 bg-brand-50 text-brand-700" 
                        : "border-slate-50 bg-slate-50 text-slate-500 hover:border-slate-200"
                    )}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              {cancellationReason === 'Khác (tự viết lý do)' && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-2"
                >
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Lý do cụ thể</label>
                  <textarea 
                    className="w-full bg-slate-50 border-none rounded-2xl p-4 text-xs font-bold focus:ring-2 focus:ring-brand-500 transition-all min-h-[100px]"
                    placeholder="Nhập lý do của bạn tại đây..."
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                  />
                </motion.div>
              )}

              <div className="pt-4 flex space-x-4">
                <button 
                  onClick={() => setCancellingBookingId(null)}
                  className="flex-1 py-5 rounded-2xl font-black text-xs uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
                >ĐÓNG</button>
                <button 
                  onClick={handleCancelBooking}
                  className="flex-1 bg-red-500 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-red-600 transition-all active:scale-95 shadow-xl shadow-red-100"
                >XÁC NHẬN HUỶ</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Success Modal */}
      <AnimatePresence>
        {showCancelSuccess && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setShowCancelSuccess(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[3rem] p-12 max-w-lg w-full text-center space-y-8 shadow-2xl"
            >
              <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-12 h-12 text-red-500" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Đã huỷ vé thành công</h2>
                <p className="text-slate-500 font-medium leading-relaxed">
                  Yêu cầu huỷ vé của bạn đã được hệ thống ghi nhận. Vui lòng đợi 7-10 ngày làm việc để nhận lại tiền hoàn vào tài khoản của bạn.
                </p>
              </div>
              <button 
                onClick={() => setShowCancelSuccess(false)}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
              >
                ĐÓNG THÔNG BÁO
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Rating Modal */}
      <AnimatePresence>
        {ratingBookingId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setRatingBookingId(null)}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-[3rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 space-y-8">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-brand-50 rounded-2xl flex items-center justify-center">
                      <Star className="w-5 h-5 text-brand-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">Đánh giá hành trình</h3>
                      <p className="text-xs font-medium text-slate-500">Chia sẻ trải nghiệm của bạn</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setRatingBookingId(null)}
                    className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-slate-400" />
                  </button>
                </div>

                <div className="space-y-6">
                  {/* Flight Rating */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Chất lượng chuyến bay</label>
                    <div className="flex items-center space-x-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setFlightRating(star)}
                          className="focus:outline-none"
                        >
                          <Star 
                            className={cn(
                              "w-8 h-8 transition-all",
                              star <= flightRating ? "fill-brand-500 text-brand-500 scale-110" : "text-slate-200 hover:text-slate-300"
                            )} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Airline Rating */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Dịch vụ hãng hàng không</label>
                    <div className="flex items-center space-x-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => setAirlineRating(star)}
                          className="focus:outline-none"
                        >
                          <Star 
                            className={cn(
                              "w-8 h-8 transition-all",
                              star <= airlineRating ? "fill-brand-500 text-brand-500 scale-110" : "text-slate-200 hover:text-slate-300"
                            )} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Review Text */}
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Nhận xét của bạn</label>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Viết cảm nhận của bạn về chuyến bay..."
                      className="w-full h-32 p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl text-sm font-medium text-slate-700 focus:border-brand-500 focus:ring-0 transition-all resize-none"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setRatingBookingId(null)}
                    className="flex-1 py-4 text-xs font-black text-slate-500 uppercase tracking-widest hover:text-slate-900 transition-colors"
                  >
                    Bỏ qua
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await fetchApi('/api/reviews', {
                          method: 'POST',
                          body: JSON.stringify({
                            bookingId: ratingBookingId,
                            rating: flightRating, // Using flight rating as the main rating
                            comment: reviewText
                          })
                        });
                        toast.success('Cảm ơn bạn đã đánh giá!');
                        setRatingBookingId(null);
                        setReviewText('');
                        // Refresh bookings to update UI if needed
                        const data = await fetchApi('/api/bookings');
                        setBookings(data);
                      } catch (error: any) {
                        toast.error(error.message || 'Gửi đánh giá thất bại');
                      }
                    }}
                    className="flex-[2] py-4 bg-brand-600 text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-brand-700 transition-all shadow-lg shadow-brand-200 active:scale-95"
                  >
                    Gửi đánh giá
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Ticket Modal */}
      <AnimatePresence>
        {selectedBookingForTicket && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
              onClick={() => setSelectedBookingForTicket(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="relative w-full max-w-3xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden print:shadow-none print:rounded-none"
            >
              {/* Ticket Header */}
              <div className="bg-slate-900 p-6 flex justify-between items-center print:bg-white print:text-slate-900 print:border-b print:border-slate-200">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
                    <Plane className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tight print:text-slate-900 font-serif italic">AirPass</h3>
                    <p className="text-[8px] font-bold text-slate-400 uppercase tracking-widest print:text-slate-500">Boarding Pass / Vé Lên Máy Bay</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 print:hidden">
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center space-x-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-[9px] font-black uppercase tracking-widest transition-all group relative"
                  >
                    <Upload className="w-3.5 h-3.5 rotate-180" />
                    <span>Lưu vé (PDF)</span>
                    <div className="absolute top-full right-0 mt-2 w-48 p-2 bg-slate-800 text-white text-[8px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                      Chọn "Lưu dưới dạng PDF" trong cửa sổ in để tải vé về máy.
                    </div>
                  </button>
                  <button 
                    onClick={() => setSelectedBookingForTicket(null)}
                    className="p-1.5 hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>

              {/* Ticket Body */}
              <div className="relative p-8">
                {/* Perforated Divider Decoration */}
                <div className="absolute left-[66.666%] top-0 bottom-0 w-px border-l-2 border-dashed border-slate-100 hidden md:block">
                  <div className="absolute -top-3 -left-[13px] w-6 h-6 bg-slate-950/80 rounded-full backdrop-blur-md print:bg-white print:border print:border-slate-100" />
                  <div className="absolute -bottom-3 -left-[13px] w-6 h-6 bg-slate-950/80 rounded-full backdrop-blur-md print:bg-white print:border print:border-slate-100" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                  {/* Background Watermark */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none overflow-hidden">
                    <Plane className="w-[30rem] h-[30rem] -rotate-12" />
                  </div>

                  {/* Left Section: Passenger & Flight */}
                  <div className="md:col-span-2 space-y-8 relative z-10">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <User className="w-2.5 h-2.5" />
                          <span>Hành khách / Passenger</span>
                        </span>
                        <div className="text-xl font-black text-slate-900 uppercase tracking-tight font-serif italic">{selectedBookingForTicket.passenger_name}</div>
                      </div>
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                          <Shield className="w-2.5 h-2.5" />
                          <span>Số hộ chiếu / ID Number</span>
                        </span>
                        <div className="text-lg font-black text-slate-900 uppercase tracking-tight font-mono">{selectedBookingForTicket.passenger_id}</div>
                      </div>
                    </div>

                    <div className="p-8 bg-gradient-to-br from-slate-50 to-white rounded-[2.5rem] border border-slate-100 relative overflow-hidden shadow-sm">
                      <div className="absolute top-0 right-0 w-48 h-48 bg-brand-500/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
                      <div className="absolute bottom-0 left-0 w-32 h-32 bg-brand-600/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
                      
                      <div className="relative z-10 space-y-8">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-md border border-slate-50">
                              <Plane className="w-6 h-6 text-brand-600" />
                            </div>
                            <div>
                              <div className="text-base font-black text-slate-900 uppercase tracking-tight">{selectedBookingForTicket.airline_name}</div>
                              <div className="flex items-center space-x-2">
                                <span className="text-[9px] font-black text-brand-600 uppercase tracking-widest px-1.5 py-0.5 bg-brand-50 rounded-md">{selectedBookingForTicket.flight_number}</span>
                                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Flight No.</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Ngày bay / Date</div>
                            <div className="text-base font-black text-slate-900">
  {safeFormat(selectedBookingForTicket.departure_time, 'dd MMM yyyy', { locale: vi })}
</div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center px-2">
                          <div className="text-center space-y-1">
                            <div className="text-4xl font-black text-slate-900 tracking-tighter font-mono">{format(new Date(selectedBookingForTicket.departure_time), 'HH:mm')}</div>
                            <div className="space-y-0">
                              <div className="text-lg font-black text-slate-900 uppercase tracking-tight">{selectedBookingForTicket.origin_code}</div>
                              <div className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Departure</div>
                            </div>
                          </div>
                          
                          <div className="flex-1 px-8 flex flex-col items-center space-y-3">
                            <div className="relative w-full h-px">
                              <div className="absolute inset-0 bg-dashed-line text-slate-200" />
                              <motion.div 
                                initial={{ left: "0%" }}
                                animate={{ left: "100%" }}
                                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                                className="absolute -top-2.5 -translate-x-1/2 print:hidden"
                              >
                                <Plane className="w-5 h-5 text-brand-500 rotate-90 fill-brand-500/10" />
                              </motion.div>
                              <Plane className="absolute -top-2.5 left-1/2 -translate-x-1/2 w-5 h-5 text-slate-200 rotate-90 hidden print:block" />
                            </div>
                            <div className="px-3 py-0.5 bg-slate-100 rounded-full text-[7px] font-black text-slate-500 uppercase tracking-[0.2em]">Non-stop</div>
                          </div>

                          <div className="text-center space-y-1">
                            <div className="text-4xl font-black text-slate-900 tracking-tighter font-mono">{format(new Date(selectedBookingForTicket.arrival_time), 'HH:mm')}</div>
                            <div className="space-y-0">
                              <div className="text-lg font-black text-slate-900 uppercase tracking-tight">{selectedBookingForTicket.destination_code}</div>
                              <div className="text-[7px] font-bold text-slate-400 uppercase tracking-widest">Arrival</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center space-y-1 group hover:bg-white hover:shadow-lg transition-all">
                        <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest block">Hạng vé / Class</span>
                        <div className="text-sm font-black text-slate-900 uppercase tracking-tight">{selectedBookingForTicket.ticket_class === 'business' ? 'Business' : 'Economy'}</div>
                      </div>
                      <div className="p-4 bg-slate-900 rounded-2xl text-center space-y-1 shadow-xl shadow-slate-900/10">
                        <span className="text-[8px] font-black text-brand-400 uppercase tracking-widest block">Cửa / Gate</span>
                        <div className="text-sm font-black text-white uppercase tracking-tight">GATE 12</div>
                      </div>
                      <div className="p-4 bg-brand-600 rounded-2xl text-center space-y-1 shadow-xl shadow-brand-600/10">
                        <span className="text-[8px] font-black text-white/60 uppercase tracking-widest block">Ghế / Seat</span>
                        <div className="text-sm font-black text-white uppercase tracking-tight">{selectedBookingForTicket.seat_number}</div>
                      </div>
                    </div>
                  </div>

                  {/* Right Section: Stub (QR & Barcode) */}
                  <div className="flex flex-col items-center justify-between pl-8 space-y-8 relative z-10">
                    <div className="w-full space-y-6">
                      <div className="space-y-3 text-center">
                        <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mã đặt chỗ / PNR</div>
                        <div className="text-3xl font-black text-slate-900 font-mono tracking-tighter bg-slate-50 py-2 rounded-xl border border-slate-100">#{selectedBookingForTicket._id}</div>
                      </div>

                      <div className="flex flex-col items-center space-y-4">
                        <div className="p-4 bg-white rounded-[2rem] shadow-2xl border border-slate-100 relative group">
                          <div className="absolute inset-0 bg-brand-600/5 rounded-[2rem]" />
                          <div className="relative z-10">
                            <div className="w-32 h-32 bg-white rounded-xl flex items-center justify-center overflow-hidden">
                               <QRCodeSVG 
                                 value={`AIRPASS-TICKET-${selectedBookingForTicket._id}`} 
                                 size={120}
                                 level="H"
                                 includeMargin={false}
                               />
                            </div>
                          </div>
                        </div>
                        <div className="text-[8px] font-black text-slate-900 uppercase tracking-[0.3em] opacity-50">Scan for Boarding</div>
                      </div>
                    </div>

                    <div className="space-y-4 text-center w-full">
                      <div className="h-12 w-full bg-[repeating-linear-gradient(90deg,black,black_2px,transparent_2px,transparent_4px)] opacity-80 rounded-sm" />
                      <div className="text-[8px] font-black text-slate-400 uppercase tracking-[0.4em]">AIRPASS-PASS-#{selectedBookingForTicket._id}</div>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                      <div className="text-[8px] font-bold text-amber-700 leading-relaxed text-center italic">
                        * Vui lòng có mặt tại cửa khởi hành <br /> ít nhất 40 phút trước giờ bay.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ticket Footer */}
              <div className="bg-slate-50 p-6 border-t border-slate-100 flex justify-center print:hidden">
                <div className="flex items-center space-x-3 text-slate-400">
                  <ShieldCheck className="w-4 h-4 text-brand-500" />
                  <span className="text-[9px] font-bold uppercase tracking-widest">Vé máy bay hợp lệ được xác thực bởi AirPass Vietnam</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
