import { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, Users, Plane, Calendar, Settings, 
  TrendingUp, Activity, Shield, LogOut, Search, 
  Filter, MoreVertical, Plus, Download, ChevronRight,
  ArrowUpRight, ArrowDownRight, Clock, MapPin, Star, User, XCircle, Tag
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchApi } from '../utils/api';
import { formatCurrency, cn } from '../lib/utils';
import { vi } from 'date-fns/locale';
import { format, isValid } from "date-fns";
import { toast } from 'sonner';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';

export const AdminPage = () => {
  const [ready, setReady] = useState(false);
  const { user, logout } = useAuth();
  const { lastMessage } = useSocket();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);

  const [chartData, setChartData] = useState<any[]>([]);
  const [classDistribution, setClassDistribution] = useState<any[]>([]);

  const [bookings, setBookings] = useState<any[]>([]);
  const [flights, setFlights] = useState<any[]>([]);
  const [adminBookings, setAdminBookings] = useState<any[]>([]);

  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  const [adminLogs, setAdminLogs] = useState<any[]>([]);
  const [adminPromotions, setAdminPromotions] = useState<any[]>([]);
  const [adminSettings, setAdminSettings] = useState<any>({});
  const [recentBookings, setRecentBookings] = useState<any[]>([]);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [isEditPromoModalOpen, setIsEditPromoModalOpen] = useState(false);

  const [editingFlight, setEditingFlight] = useState<any>(null);
  const [editingPromo, setEditingPromo] = useState<any>(null);

  const [newFlight, setNewFlight] = useState({
    origin: '',
    destination: '',
    origin_code: '',
    destination_code: '',
    departure_time: '',
    arrival_time: '',
    price_economy: 0,
    price_business: 0,
    airline_name: '',
    flight_number: '',
    available_seats: 180
  });

  const [newPromo, setNewPromo] = useState({
    code: '',
    discount_percent: 10,
    expiry_date: '',
    active: true
  });

  // =========================
  // SYSTEM STATS
  // =========================
  const [systemStats, setSystemStats] = useState({
    cpu: 0,
    memory: 0,
    disk: 0,
    latency: 0,
  });

  // =========================
  // BUSINESS STATS
  // =========================
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalUsers: 0,
    totalBookings: 0,
    activeFlights: 0,
  });

  // =========================
  // FLIGHT STATS (SAFE + OPTIMIZED)
  // =========================
  const flightsWithStats = useMemo(() => {
    return flights.map((flight) => {
      const relatedBookings = adminBookings.filter(
        (b) =>
          b.flight?._id === flight._id &&
          b.status !== 'cancelled'
      );

      const totalRevenue = relatedBookings.reduce(
        (sum, b) => sum + Number(b.price || 0),
        0
      );

      return {
        ...flight,
        booked_count: relatedBookings.length,
        total_revenue: totalRevenue,
      };
    });
  }, [flights, adminBookings]);

  // =========================
  // FETCH SYSTEM STATS
  // =========================
  useEffect(() => {
    const fetchSystem = async () => {
      try {
        const res = await fetch("http://localhost:3000/api/system/stats");
        const data = await res.json();

        setSystemStats({
          cpu: data?.cpu ?? 0,
          memory: data?.memory ?? 0,
          disk: data?.disk ?? 0,
          latency: data?.latency ?? 0,
        });
      } catch (err) {
        console.error("System stats error:", err);
      }
    };

    fetchSystem();
    const interval = setInterval(fetchSystem, 2000);

    return () => clearInterval(interval);
  }, []);

  // =========================
  // FETCH ADMIN STATS
  // =========================
  useEffect(() => {
    const fetchAdmin = async () => {
  try {
    const token = localStorage.getItem("token"); // hoặc auth context

    const res = await fetch("http://localhost:3000/api/admin/stats", {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      throw new Error(await res.text());
    }

    const data = await res.json();
    setStats(data);
  } catch (err) {
    console.error("Admin stats error:", err);
  }
};

    fetchAdmin();
  }, []);
const handleUpdateSettings = async (
  e: React.FormEvent
) => {
  e.preventDefault();

  try {
    const payload = {
      ...adminSettings,

      // đảm bảo boolean
      maintenance_mode: Boolean(
        adminSettings.maintenance_mode
      ),

      // đảm bảo number
      service_fee: Number(
        adminSettings.service_fee
      ),
    };

    const res = await fetch(
      'http://localhost:3000/api/settings',
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      throw new Error(
        data?.message || 'Update failed'
      );
    }

    // update lại state
    setAdminSettings(data);

    alert('✅ Đã cập nhật cấu hình');
  } catch (err: any) {
    console.error(
      'Update settings error:',
      err
    );

    alert(
      `❌ Cập nhật thất bại: ${
        err.message || 'Server error'
      }`
    );
  }
};

const handleExportCSV = () => {
  if (!recentBookings || recentBookings.length === 0) {
    toast.error('Không có dữ liệu để xuất');
    return;
  }

  const headers = [
    'ID',
    'Khách hàng',
    'Chuyến bay',
    'Số tiền',
    'Trạng thái',
    'Thời gian'
  ];

  const rows = recentBookings.map((booking) => [
    booking.id || booking._id,
    booking.user_name,
    booking.flight_number,
    booking.price,
    booking.status,
    format(new Date(booking.createdAt), 'dd/MM/yyyy HH:mm')
  ]);

  const csvContent =
    [headers, ...rows]
      .map((e) => e.join(','))
      .join('\n');

  const blob = new Blob([csvContent], {
    type: 'text/csv;charset=utf-8;',
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;

  link.setAttribute(
    'download',
    `recent_bookings_${Date.now()}.csv`
  );

  document.body.appendChild(link);

  link.click();

  document.body.removeChild(link);

  toast.success('Xuất CSV thành công');
};

useEffect(() => {
  const t = setTimeout(() => setReady(true), 0);
  return () => clearTimeout(t);
}, []);
 useEffect(() => {
  const loadStats = async () => {
    setLoading(true);
    try {
      const [statsData, recentData, revenueRes, bookingsRes] = await Promise.all([
        fetchApi('/api/admin/stats'),
        fetchApi('/api/admin/recent-bookings'),
        fetchApi('/api/admin/revenue-chart'),
        fetchApi('/api/admin/bookings')
      ]);

      // stats
      setStats(statsData || {});

      // recent bookings
      setRecentBookings(Array.isArray(recentData) ? recentData : []);

      // ✅ FIX chartData (API trả về array luôn)
      setChartData(
  Array.isArray(revenueRes)
    ? revenueRes.map((item: any) => ({
        name: item.name,
        revenue: item.revenue,
        bookings: Math.floor(item.revenue / 100),
      }))
    : []
);

      // ✅ FIX classDistribution (tính từ bookings)
      if (Array.isArray(bookingsRes)) {
        const economy = bookingsRes.filter(b => b.ticket_class === 'economy').length;
        const business = bookingsRes.filter(b => b.ticket_class === 'business').length;

        setClassDistribution([
          { name: 'Economy', value: economy },
          { name: 'Business', value: business }
        ]);
      } else {
        setClassDistribution([]);
      }

    } catch (error) {
      console.error('Failed to load dashboard data:', error);
      setChartData([]);
      setClassDistribution([]);
      setRecentBookings([]);
    } finally {
      setLoading(false);
    }
  };

  loadStats();
}, []);
  useEffect(() => {
  if (lastMessage) {
    const refreshDashboard = async () => {
      try {
        const [statsData, recentData, revenueRes, bookingsRes] = await Promise.all([
          fetchApi('/api/admin/stats'),
          fetchApi('/api/admin/recent-bookings'),
          fetchApi('/api/admin/revenue-chart'),
          fetchApi('/api/admin/bookings')
        ]);

        setStats(statsData || {});
        setRecentBookings(Array.isArray(recentData) ? recentData : []);
        setChartData(
  Array.isArray(revenueRes)
    ? revenueRes.map((item: any) => ({
        name: item.name,
        revenue: item.revenue,
        bookings: Math.floor(item.revenue / 100),
      }))
    : []
);

        if (Array.isArray(bookingsRes)) {
          const economy = bookingsRes.filter(b => b.ticket_class === 'economy').length;
          const business = bookingsRes.filter(b => b.ticket_class === 'business').length;

          setClassDistribution([
            { name: 'Economy', value: economy },
            { name: 'Business', value: business }
          ]);
        } else {
          setClassDistribution([]);
        }

      } catch (error) {
        console.error('Failed to refresh dashboard data:', error);
      }
    };

    if ([
      'BOOKING_CREATED',
      'BOOKING_CANCELLED',
      'BOOKING_CONFIRMED',
      'BOOKING_COMPLETED',
      'FLIGHT_CREATED',
      'FLIGHT_UPDATED',
      'FLIGHT_DELETED',
      'FLIGHT_COMPLETED',
      'USER_DELETED',
      'USER_STATUS_UPDATED'
    ].includes(lastMessage.type)) {
      refreshDashboard();
    }
  }
}, [lastMessage]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (activeTab === 'flights') {
      loadFlights();
    } else if (activeTab === 'bookings') {
      loadAdminBookings();
    } else if (activeTab === 'users') {
      loadAdminUsers();
    } else if (activeTab === 'logs') {
      loadAdminLogs();
    } else if (activeTab === 'promotions') {
      loadAdminPromotions();
    } else if (activeTab === 'settings') {
      loadAdminSettings();
    }
  }, [activeTab]);

  const loadAdminPromotions = async () => {
    try {
      const data = await fetchApi('/api/admin/promotions');
      setAdminPromotions(data);
    } catch (error) {
      console.error('Failed to load promotions:', error);
    }
  };

  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchApi('/api/admin/promotions', {
        method: 'POST',
        body: JSON.stringify(newPromo)
      });
      setIsPromoModalOpen(false);
      loadAdminPromotions();
      toast.success('Thêm mã giảm giá thành công!');
      setNewPromo({ code: '', discount_percent: 10, expiry_date: '', active: true });
    } catch (error: any) {
      toast.error(error.message || 'Không thể thêm mã giảm giá');
    }
  };

  const handleEditPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchApi(`/api/admin/promotions/${editingPromo._id}`, {
        method: 'PUT',
        body: JSON.stringify(editingPromo)
      });
      setIsEditPromoModalOpen(false);
      setEditingPromo(null);
      loadAdminPromotions();
      toast.success('Cập nhật mã giảm giá thành công!');
    } catch (error: any) {
      toast.error(error.message || 'Không thể cập nhật mã giảm giá');
    }
  };

  const handleDeletePromo = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa mã giảm giá này?')) return;
    try {
      await fetchApi(`/api/admin/promotions/${id}`, { method: 'DELETE' });
      loadAdminPromotions();
      toast.success('Xóa mã giảm giá thành công!');
    } catch (error) {
      toast.error('Không thể xóa mã giảm giá');
    }
  };

  const loadAdminUsers = async () => {
    try {
      const data = await fetchApi('/api/admin/users');
      setAdminUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
    }
  };

  const loadAdminLogs = async () => {
    try {
      const data = await fetchApi('/api/admin/logs');
      setAdminLogs(data);
    } catch (error) {
      console.error('Failed to load logs:', error);
    }
  };

  const loadAdminSettings = async () => {
    try {
      const data = await fetchApi('/api/admin/settings');
      setAdminSettings(data);
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };
  const loadFlights = async () => {
    try {
      const data = await fetchApi('/api/admin/flights');
      setFlights(data);
    } catch (error) {
      console.error('Failed to load flights:', error);
    }
  };

  const loadAdminBookings = async () => {
  try {
    const data = await fetchApi('/api/admin/bookings');

    const formattedBookings = data.map((booking: any) => ({
      id: booking._id,

      user_name: booking.user?.name || 'Unknown',
      user_email: booking.user?.email || 'No Email',

      airline_name: booking.flight?.airline_name || 'Unknown Airline',
flight_number: booking.flight?.flight_number || 'N/A',

origin: booking.flight?.origin || 'Unknown',
destination: booking.flight?.destination || 'Unknown',

      seat_number: booking.seat_number || 'N/A',
      ticket_class: booking.ticket_class || 'economy',

      additional_services: booking.additional_services || '[]',

      cancellation_reason: booking.cancellation_reason || '',

      price: booking.total_price || booking.price || 0,

      status: booking.status,

      createdAt: booking.createdAt
    }));

    setAdminBookings(formattedBookings);
  } catch (error) {
    console.error('Failed to load bookings:', error);
  }
};

  const handleCancelBookingAdmin = async (id: string) => {
    try {
      await fetchApi(`/api/bookings/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason: 'Huỷ bởi Admin' })
      });
      toast.success('Đã huỷ vé thành công');
      loadAdminBookings();
    } catch (error: any) {
      toast.error(error.message || 'Huỷ vé thất bại');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa người dùng này?')) return;
    try {
      await fetchApi(`/api/admin/users/${id}`, { method: 'DELETE' });
      loadAdminUsers();
      toast.success('Xóa người dùng thành công!');
    } catch (error) {
      console.error('Failed to delete user:', error);
      toast.error('Không thể xóa người dùng.');
    }
  };

  const handleToggleUserStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'blocked' : 'active';
    try {
      await fetchApi(`/api/admin/users/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      loadAdminUsers();
      toast.success(`Đã ${newStatus === 'active' ? 'mở khóa' : 'khóa'} người dùng!`);
    } catch (error) {
      console.error('Failed to update user status:', error);
      toast.error('Không thể cập nhật trạng thái người dùng.');
    }
  };

  const handleConfirmBookingAdmin = async (id: string) => {
    try {
      await fetchApi(`/api/bookings/${id}/confirm`, {
        method: 'POST'
      });
      toast.success('Đã xác nhận vé thành công');
      loadAdminBookings();
      // Also refresh dashboard data if on dashboard
      if (activeTab === 'dashboard') {
        const statsData = await fetchApi('/api/admin/stats');
        const recentData = await fetchApi('/api/admin/recent-bookings');
        setStats(statsData);
        setRecentBookings(recentData);
      }
    } catch (error: any) {
      toast.error(error.message || 'Xác nhận vé thất bại');
    }
  };

  const handleCompleteBookingAdmin = async (id: string) => {
    try {
      await fetchApi(`/api/bookings/${id}/complete`, {
        method: 'POST'
      });
      toast.success('Đã đánh dấu hoàn thành chuyến bay');
      loadAdminBookings();
      if (activeTab === 'dashboard') {
        const statsData = await fetchApi('/api/admin/stats');
        const recentData = await fetchApi('/api/admin/recent-bookings');
        setStats(statsData);
        setRecentBookings(recentData);
      }
    } catch (error: any) {
      toast.error(error.message || 'Thao tác thất bại');
    }
  };

  const handleAddFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchApi('/api/admin/flights', {
        method: 'POST',
        body: JSON.stringify(newFlight)
      });
      setIsAddModalOpen(false);
      loadFlights();
      toast.success('Thêm chuyến bay thành công!');
      // Reset form
      setNewFlight({
        origin: '',
        destination: '',
        origin_code: '',
        destination_code: '',
        departure_time: '',
        arrival_time: '',
        price_economy: 0,
        price_business: 0,
        airline_name: '',
        flight_number: '',
        available_seats: 180
      });
    } catch (error) {
      console.error('Failed to add flight:', error);
      toast.error('Không thể thêm chuyến bay. Vui lòng thử lại.');
    }
  };

  const handleEditFlight = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchApi(`/api/admin/flights/${editingFlight._id}`, {
        method: 'PUT',
        body: JSON.stringify(editingFlight)
      });
      setIsEditModalOpen(false);
      setEditingFlight(null);
      loadFlights();
      toast.success('Cập nhật chuyến bay thành công!');
    } catch (error) {
      console.error('Failed to update flight:', error);
      toast.error('Không thể cập nhật chuyến bay.');
    }
  };

  const handleDeleteFlight = async (id: number) => {
    try {
      await fetchApi(`/api/admin/flights/${id}`, { method: 'DELETE' });
      loadFlights();
      toast.success('Xóa chuyến bay thành công!');
    } catch (error) {
      console.error('Failed to delete flight:', error);
      toast.error('Không thể xóa chuyến bay.');
    }
  };

  const handleCompleteFlight = async (id: number) => {
    try {
      await fetchApi(`/api/admin/flights/${id}/complete`, {
        method: 'POST'
      });
      toast.success('Đã đánh dấu hoàn thành chuyến bay và tất cả vé liên quan');
      loadFlights();
      if (activeTab === 'bookings') loadAdminBookings();
    } catch (error: any) {
      toast.error(error.message || 'Thao tác thất bại');
    }
  };

  const menuItems = [
    { id: 'dashboard', name: 'Tổng quan', icon: LayoutDashboard },
    { id: 'users', name: 'Người dùng', icon: Users },
    { id: 'flights', name: 'Chuyến bay', icon: Plane },
    { id: 'bookings', name: 'Đặt vé', icon: Calendar },
    { id: 'promotions', name: 'Khuyến mãi', icon: Tag },
    { id: 'reports', name: 'Báo cáo', icon: TrendingUp },
    { id: 'logs', name: 'Nhật ký hệ thống', icon: Activity },
    { id: 'settings', name: 'Cài đặt', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-700 font-sans selection:bg-brand-500/10">
      {/* Sidebar - Tone sáng chuẩn in ấn */}
      <aside className="w-72 border-r border-slate-200 flex flex-col sticky top-0 h-screen bg-white z-20">
        <div className="p-8 flex items-center space-x-4">
          <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-md">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">AirPass Admin</h1>
            <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">v2.4.0 Stable</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={cn(
                "w-full flex items-center space-x-4 px-6 py-4 rounded-2xl transition-all group relative overflow-hidden",
                activeTab === item.id 
                  ? "text-white shadow-md" 
                  : "text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              )}
            >
              <item.icon className={cn("w-5 h-5 z-10", activeTab === item.id ? "text-white" : "text-slate-400 group-hover:text-brand-600")} />
              <span className="text-xs font-black uppercase tracking-widest z-10">{item.name}</span>
              {activeTab === item.id && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute inset-0 bg-brand-600"
                />
              )}
            </button>
          ))}
        </nav>

        <div className="p-8 border-t border-slate-200 space-y-6">
          <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-slate-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">{user?.name}</div>
              <div className="text-[10px] font-bold text-slate-400 truncate uppercase tracking-widest">Administrator</div>
            </div>
          </div>
          <button 
            onClick={() => { logout(); navigate('/'); }}
            className="w-full flex items-center justify-center space-x-3 px-6 py-4 rounded-2xl border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 transition-all font-black text-xs uppercase tracking-widest"
          >
            <LogOut className="w-4 h-4" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 overflow-y-auto">
        {/* Header */}
        <header className="h-24 border-b border-slate-200 flex items-center justify-between px-12 bg-white/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center space-x-8">
            <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">
              {menuItems.find(i => i.id === activeTab)?.name}
            </h2>
            <div className="hidden md:flex items-center bg-slate-50 rounded-xl px-4 py-2 border border-slate-200">
              <Search className="w-4 h-4 text-slate-400 mr-3" />
              <input 
                type="text" 
                placeholder="Tìm kiếm nhanh..." 
                className="bg-transparent border-none p-0 text-xs font-bold text-slate-800 focus:ring-0 w-64 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 px-3 py-1 bg-green-50 rounded-full border border-green-200">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
              <span className="text-[10px] font-black text-green-700 uppercase tracking-widest">System Online</span>
            </div>
            <button className="w-10 h-10 bg-white rounded-xl flex items-center justify-center border border-slate-200 hover:bg-slate-50 transition-all relative shadow-sm">
              <Activity className="w-5 h-5 text-slate-500" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-brand-500 rounded-full border-2 border-white" />
            </button>
          </div>
        </header>

        <div className="p-6 space-y-8">
          {activeTab === 'dashboard' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { label: 'Tổng doanh thu', value: formatCurrency(stats?.totalRevenue ?? 0), trend: '+12.5%', icon: TrendingUp, color: 'text-brand-600 bg-brand-50 border-brand-100' },
                  { label: 'Tổng người dùng', value: (stats?.totalUsers ?? 0).toLocaleString(), trend: '+5.2%', icon: Users, color: 'text-purple-600 bg-purple-50 border-purple-100' },
                  { label: 'Tổng vé đã đặt', value: (stats?.totalBookings ?? 0).toLocaleString(), trend: '+18.4%', icon: Calendar, color: 'text-green-600 bg-green-50 border-green-100' },
                  { label: 'Chuyến bay', value: (stats?.activeFlights ?? 0).toLocaleString(), trend: '-2.1%', icon: Plane, color: 'text-orange-600 bg-orange-50 border-orange-100' }
                ].map((stat, i) => (
                  <div key={i} className="bg-white p-8 rounded-[2rem] border border-slate-200 space-y-6 group hover:bg-slate-50 transition-all shadow-sm">
                    <div className="flex justify-between items-start">
                      <div className={cn("p-4 rounded-2xl border", stat.color)}>
                        <stat.icon className="w-6 h-6" />
                      </div>
                      <span className={cn(
                        "text-[10px] font-black px-2 py-1 rounded-md border",
                        stat.trend.startsWith('+') ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                      )}>{stat.trend}</span>
                    </div>
                    <div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</div>
                      <div className="text-3xl font-black text-slate-900 tracking-tighter font-mono">{stat.value}</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Chart Section */}
              <div className="w-full h-[300px] min-w-0 bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm">
                {ready && chartData && chartData.length > 0 && (
                  <ResponsiveContainer width="99%" height={300}>
                    <AreaChart data={chartData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0e91e9" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#0e91e9" stopOpacity={0}/>
                        </linearGradient>
                      </defs>

                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />

                      <XAxis 
                        dataKey="name" 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        fontWeight="bold"
                        axisLine={false}
                        tickLine={false}
                      />

                      <YAxis 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        fontWeight="bold"
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(value) => `${value / 1000000}M`}
                      />

                      <Tooltip 
                        contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                        itemStyle={{ color: '#0f172a', fontSize: '12px', fontWeight: 'bold' }}
                      />

                      <Area 
                        type="monotone" 
                        dataKey="revenue" 
                        stroke="#0e91e9" 
                        strokeWidth={4} 
                        fillOpacity={1} 
                        fill="url(#colorRev)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>

              {/* System Stats Section */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 space-y-6 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Trạng thái hệ thống</h3>
                <div className="space-y-8">
                  {[
                    { label: 'CPU Usage', value: systemStats.cpu, color: 'bg-brand-600' },
                    { label: 'Memory', value: systemStats.memory, color: 'bg-purple-600' },
                    { label: 'Disk Space', value: systemStats.disk, color: 'bg-green-600' },
                    { label: 'API Latency', value: systemStats.latency, color: 'bg-orange-600' }
                  ].map((item, i) => (
                    <div key={i} className="space-y-3">
                      <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                        <span className="text-slate-400">{item.label}</span>
                        <span className="text-slate-900">{item.value}%</span>
                      </div>
                      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${item.value}%` }}
                          className={cn("h-full rounded-full", item.color)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="pt-6 border-t border-slate-200">
                  <button className="w-full flex items-center justify-center space-x-3 text-[10px] font-black text-brand-600 uppercase tracking-widest hover:text-brand-700 transition-all">
                    <span>Xem báo cáo chi tiết</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Recent Transactions Table */}
              <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-6 flex items-center justify-between border-b border-slate-200">
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Giao dịch gần đây</h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cập nhật thời gian thực</p>
                  </div>
                  <button
                    onClick={handleExportCSV}
                    className="flex items-center space-x-2 px-6 py-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all text-slate-700"
                  >
                    <Download className="w-4 h-4" />
                    <span>Xuất CSV</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70">
                        <th className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID</th>
                        <th className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khách hàng</th>
                        <th className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chuyến bay</th>
                        <th className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số tiền</th>
                        <th className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-10 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                        <th className="px-10 py-4"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {recentBookings.map((booking) => (
                        <tr key={booking.id || booking._id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-10 py-6 font-mono text-xs text-brand-700 font-bold">#{booking.id}</td>
                          <td className="px-10 py-6">
                            <div className="text-xs font-bold text-slate-900 uppercase tracking-tight">{booking.user_name}</div>
                          </td>
                          <td className="px-10 py-6">
                            <div className="flex items-center space-x-2">
                              <Plane className="w-3 h-3 text-slate-400" />
                              <span className="text-xs font-bold text-slate-700">{booking.flight_number}</span>
                            </div>
                          </td>
                          <td className="px-10 py-6 font-mono text-xs text-slate-900 font-bold">{formatCurrency(booking.price)}</td>
                          <td className="px-10 py-6">
                            <span className={cn(
                              "px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border",
                              booking.status === 'confirmed' ? "bg-green-50 text-green-700 border-green-100" :
                              booking.status === 'pending' ? "bg-orange-50 text-orange-700 border-orange-100" :
                              booking.status === 'completed' ? "bg-blue-50 text-blue-700 border-blue-100" :
                              "bg-red-50 text-red-700 border-red-100"
                            )}>{
                              booking.status === 'confirmed' ? 'Đã xác nhận' : 
                              booking.status === 'pending' ? 'Chờ xác nhận' : 
                              booking.status === 'completed' ? 'Hoàn thành' : 'Đã huỷ'
                            }</span>
                          </td>
                          <td className="px-10 py-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            {format(new Date(booking.createdAt), 'dd/MM HH:mm')}
                          </td>
                          <td className="px-10 py-6 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              {booking.status === 'pending' && (
                                <button 
                                  onClick={() => handleConfirmBookingAdmin(booking._id)}
                                  className="px-3 py-1 bg-green-600 text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-green-700 transition-all shadow-sm"
                                >
                                  Xác nhận
                                </button>
                              )}
                              {booking.status === 'confirmed' && (
                                <button 
                                  onClick={() => handleCompleteBookingAdmin(booking.id)}
                                  className="px-3 py-1 bg-blue-600 text-white rounded-lg text-[8px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm"
                                >
                                  Hoàn thành
                                </button>
                              )}
                              <button className="p-2 hover:bg-slate-100 rounded-lg transition-all opacity-0 group-hover:opacity-100">
                                <MoreVertical className="w-4 h-4 text-slate-400 hover:text-slate-700" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-8 bg-slate-50/50 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hiển thị 5 trên 1,245 giao dịch</span>
                  <div className="flex space-x-2">
                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all disabled:opacity-40" disabled>Trước</button>
                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all">Sau</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

         {activeTab === 'flights' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Quản lý chuyến bay</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Danh sách tất cả các chuyến bay trong hệ thống</p>
                </div>
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="flex items-center space-x-3 px-8 py-4 bg-brand-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-700 transition-all shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm chuyến bay</span>
                </button>
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70">
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số hiệu</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hãng</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hành trình</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khởi hành</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá (Eco/Biz)</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Doanh thu</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-6 py-4"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {flightsWithStats.map((flight) => ( 
                        <tr key={flight._id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-6 py-4 font-mono text-xs text-brand-700 font-bold">{flight.flight_number}</td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-slate-900 uppercase tracking-tight">{flight.airline_name}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <div className="text-center">
                                <div className="text-xs font-black text-slate-900">{flight.origin_code}</div>
                                <div className="text-[8px] font-bold text-slate-400 uppercase">{flight.origin}</div>
                              </div>
                              <ArrowUpRight className="w-3 h-3 text-slate-300" />
                              <div className="text-center">
                                <div className="text-xs font-black text-slate-900">{flight.destination_code}</div>
                                <div className="text-[8px] font-bold text-slate-400 uppercase">{flight.destination}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-2">
                              <Clock className="w-3 h-3 text-slate-400" />
                              <span className="text-xs font-bold text-slate-600">
                                {format(new Date(flight.departure_time), 'dd/MM HH:mm')}
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col space-y-1">
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                Eco: <span className="text-slate-800">{formatCurrency(flight.price_economy)}</span>
                              </div>
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                Biz: <span className="text-brand-700">{formatCurrency(flight.price_business)}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-black text-brand-700">{formatCurrency(flight.revenue || 0)}</div>
                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{flight.total_bookings || 0} vé đã đặt</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border",
                              flight.status === 'completed' ? "bg-blue-50 text-blue-700 border-blue-100" : 
                              flight.status === 'in_flight' ? "bg-brand-50 text-brand-700 border-brand-100" :
                              "bg-green-50 text-green-700 border-green-100"
                            )}>{
                              flight.status === 'completed' ? 'Đã hạ cánh' : 
                              flight.status === 'in_flight' ? 'Đang bay' : 'Sắp khởi hành'
                            }</span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2 transition-all">
                              {flight.status !== 'completed' && (
                                <button 
                                  onClick={() => handleCompleteFlight(flight._id)}
                                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm"
                                >
                                  Xác nhận đã bay
                                </button>
                              )}
                              <button 
                                onClick={() => {
                                  setEditingFlight(flight);
                                  setIsEditModalOpen(true);
                                }}
                                className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-700 transition-all"
                              >
                                <Settings className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteFlight(flight._id)}
                                className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-all"
                              >
                                <LogOut className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'bookings' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Quản lý vé đã đặt</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Danh sách tất cả các đơn đặt vé trong hệ thống</p>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70">
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã đặt vé</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Khách hàng</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chuyến bay</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tổng tiền</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-4 py-3"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {adminBookings.map((booking) => (
                        <tr key={booking.id || booking._id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-4 py-3 font-mono text-xs text-brand-700 font-bold">#{booking.id}</td>
                          <td className="px-4 py-3">
                            <div className="text-xs font-bold text-slate-900 uppercase tracking-tight">{booking.user_name}</div>
                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{booking.user_email}</div>
                            <div className="mt-1 text-[8px] font-bold text-brand-700 uppercase tracking-widest">Ghế: {booking.seat_number} ({booking.ticket_class === 'business' ? 'Hạng Thương gia' : 'Hạng Phổ thông'})</div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs font-bold text-slate-700 uppercase tracking-tight">{booking.airline_name}</div>
                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{booking.origin} → {booking.destination}</div>
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-900 font-bold">{formatCurrency(booking.price)}</td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              "px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border",
                              booking.status === 'confirmed' ? "bg-green-50 text-green-700 border-green-100" : 
                              booking.status === 'pending' ? "bg-yellow-50 text-yellow-700 border-yellow-100" :
                              booking.status === 'completed' ? "bg-blue-50 text-blue-700 border-blue-100" :
                              "bg-red-50 text-red-700 border-red-100"
                            )}>{
                              booking.status === 'confirmed' ? 'Đã xác nhận' : 
                              booking.status === 'pending' ? 'Chờ xác nhận' : 
                              booking.status === 'completed' ? 'Hoàn thành' : 'Đã huỷ'
                            }</span>
                            
                            {booking.status === 'cancelled' && booking.cancellation_reason && (
                              <div className="mt-2 text-[8px] font-bold text-slate-400 uppercase tracking-widest italic">
                                Lý do: {booking.cancellation_reason}
                              </div>
                            )}
                            
                            {booking.additional_services && (
                              <div className="mt-2 flex flex-wrap gap-1">
                                {(() => {
                                  try {
                                    const services = JSON.parse(booking.additional_services);
                                    if (!Array.isArray(services)) return null;
                                    return services.map((s: any, idx: number) => (
                                      <span key={`${s.label}-${idx}`} className="px-2 py-0.5 bg-brand-50 text-brand-700 border border-brand-100 rounded text-[7px] font-black uppercase tracking-widest">
                                        {s.label}
                                      </span>
                                    ));
                                  } catch (e) { return null; }
                                })()}
                              </div>
                            )}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-2 transition-all">
                              {booking.status === 'pending' && (
                                <button 
                                  onClick={() => handleConfirmBookingAdmin(booking.id)}
                                  className="px-4 py-2 bg-green-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-green-700 transition-all shadow-sm"
                                >
                                  Xác nhận
                                </button>
                              )}
                              {booking.status === 'confirmed' && (
                                <button 
                                  onClick={() => handleCompleteBookingAdmin(booking.id)}
                                  className="px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-700 transition-all shadow-sm"
                                >
                                  Hoàn thành
                                </button>
                              )}
                              {booking.status !== 'cancelled' && booking.status !== 'completed' && (
                                <button 
                                  onClick={() => handleCancelBookingAdmin(booking.id)}
                                  className="px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all standard-transition"
                                >
                                  Huỷ vé
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'users' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Quản lý người dùng</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Danh sách tất cả thành viên trong hệ thống</p>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70">
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">ID</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Người dùng</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Email</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Số điện thoại</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Vai trò</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {adminUsers.map((u) => (
                        <tr key={u._id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-6 py-4 font-mono text-xs text-brand-700 font-bold">#{u.id}</td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-slate-900 uppercase tracking-tight">{u.name}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-slate-600">{u.email}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-slate-600">{u.phone || 'N/A'}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border",
                              u.role === 'admin' ? "bg-brand-5 text-brand-700 border-brand-100" : "bg-slate-50 text-slate-600 border-slate-200"
                            )}>{u.role}</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border",
                              u.status === 'active' ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                            )}>{u.status}</span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center space-x-3">
                              <button 
                                onClick={() => handleToggleUserStatus(u._id, u.status)}
                                className={cn(
                                  "p-2 rounded-lg border transition-all",
                                  u.status === 'active' 
                                    ? "bg-red-50 text-red-600 border-red-100 hover:bg-red-600 hover:text-white" 
                                    : "bg-green-50 text-green-600 border-green-100 hover:bg-green-600 hover:text-white"
                                )}
                                title={u.status === 'active' ? 'Khóa người dùng' : 'Mở khóa người dùng'}
                              >
                                <Shield className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteUser(u._id)}
                                className="p-2 bg-slate-50 text-slate-400 border border-slate-200 hover:text-red-600 hover:bg-red-50 hover:border-red-100 rounded-lg transition-all"
                                title="Xóa người dùng"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
         {activeTab === 'promotions' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Quản lý mã giảm giá</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Tạo và quản lý các chương trình khuyến mãi</p>
                </div>
                <button 
                  onClick={() => setIsPromoModalOpen(true)}
                  className="flex items-center space-x-3 bg-brand-600 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-md"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm mã mới</span>
                </button>
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70">
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Giảm giá</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày hết hạn</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Trạng thái</th>
                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {adminPromotions.map((promo) => (
                        <tr key={promo._id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-6 py-4">
                            <div className="text-xs font-black text-brand-700 uppercase tracking-tight">{promo.code}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-slate-900">{promo.discount_percent}%</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-slate-600">{format(new Date(promo.expiry_date), 'dd/MM/yyyy')}</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={cn(
                              "px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border",
                              promo.active ? "bg-green-50 text-green-700 border-green-100" : "bg-red-50 text-red-700 border-red-100"
                            )}>{promo.active ? 'Đang chạy' : 'Tạm dừng'}</span>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end space-x-3">
                              <button 
                                onClick={() => {
                                  setEditingPromo(promo);
                                  setIsEditPromoModalOpen(true);
                                }}
                                className="p-2 bg-slate-50 text-slate-400 border border-slate-200 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                              >
                                <Settings className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => handleDeletePromo(promo._id)}
                                className="p-2 bg-slate-50 text-slate-400 border border-slate-200 hover:text-red-600 hover:bg-red-50 hover:border-red-100 rounded-lg transition-all"
                              >
                                <XCircle className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
         {activeTab === 'reports' && chartData.length > 0 && (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="space-y-12"
  >

    {/* HEADER */}
    <div className="flex justify-between items-center">
      <div>
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">
          Báo cáo & Phân tích
        </h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          Dữ liệu thống kê chi tiết
        </p>
      </div>
    </div>

    {/* 2 CHART */}
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

      {/* BAR */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 min-w-0 overflow-hidden shadow-sm">
        <div className="w-full h-[300px] p-10">
          {chartData && chartData.length > 0 && (
            <ResponsiveContainer width="99%" height={300}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }} />
                <Bar dataKey="revenue" fill="#0e91e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* AREA */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 min-w-0 shadow-sm">
        <ResponsiveContainer width="99%" height={300}>
          <AreaChart data={chartData}>
            <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} />
            <YAxis stroke="#94a3b8" fontSize={11} fontWeight={600} tickLine={false} />
            <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }} />
            <Area
              type="monotone"
              dataKey="bookings"
              stroke="#8b5cf6"
              fill="#8b5cf615"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

    </div>

    {/* PIE + SYSTEM */}
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

      {/* PIE */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 min-w-0 overflow-hidden shadow-sm lg:col-span-2">
        <div className="w-full h-[300px] p-10">
          {classDistribution && classDistribution.length > 0 && (
            <ResponsiveContainer width="99%" height={300}>
              <PieChart>
                <Pie
                  data={classDistribution}
                  dataKey="value"
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  innerRadius={50}
                >
                  {classDistribution.map((_, i) => (
                    <Cell
                      key={`cell-${i}`}
                      fill={i === 0 ? '#0e91e9' : '#8b5cf6'}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* SYSTEM */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 p-10 min-w-0 shadow-sm space-y-6">
        <div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
            CPU
          </div>

          <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
            <div
              className="bg-blue-500 h-full rounded-full transition-all"
              style={{ width: `${systemStats.cpu}%` }}
            />
          </div>

          <div className="text-xs text-slate-800 mt-2 font-bold">
            {systemStats.cpu}%
          </div>
        </div>

        <div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
            MEMORY
          </div>

          <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
            <div
              className="bg-purple-500 h-full rounded-full transition-all"
              style={{ width: `${systemStats.memory}%` }}
            />
          </div>

          <div className="text-xs text-slate-800 mt-2 font-bold">
            {systemStats.memory}%
          </div>
        </div>

        <div>
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
            DISK
          </div>

          <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all"
              style={{ width: `${systemStats.disk}%` }}
            />
          </div>

          <div className="text-xs text-slate-800 mt-2 font-bold">
            {systemStats.disk}%
          </div>
        </div>

        <div className="pt-4 border-t border-slate-200">
          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            LATENCY
          </div>

          <div className="text-3xl font-black text-slate-900 mt-2">
            {systemStats.latency}ms
          </div>
        </div>
      </div>

    </div>

  </motion.div>
)}

          {activeTab === 'logs' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Nhật ký hệ thống</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Theo dõi mọi hoạt động của quản trị viên và hệ thống</p>
                </div>
              </div>

              <div className="bg-white rounded-[2.5rem] border border-slate-200 overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70">
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Người thực hiện</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Hành động</th>
                        <th className="px-4 py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest">Chi tiết</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {(adminLogs || []).map((log) => (
                        <tr key={log._id} className="hover:bg-slate-50/50 transition-all group">
                          <td className="px-4 py-3 text-[10px] font-bold text-slate-600 uppercase tracking-widest">
                            {(() => {
                              const date = new Date(log.created_at || log.createdAt);
                              return isValid(date)
                                ? format(date, 'dd/MM/yyyy HH:mm:ss')
                                : 'No date';
                            })()}
                          </td>
                          <td className="px-4 py-3">
                            <div className="text-xs font-bold text-slate-900 uppercase tracking-tight">{log.user_name}</div>
                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">{log.user_email}</div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="px-3 py-1 bg-brand-50 text-brand-700 border border-brand-100 rounded-md text-[10px] font-black uppercase tracking-widest">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-700 font-medium">
                            {log.details}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
          {activeTab === 'settings' && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-12"
            >
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Cài đặt hệ thống</h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Cấu hình các tham số vận hành của AirPass</p>
                </div>
              </div>

              <div className="max-w-2xl bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                <form onSubmit={handleUpdateSettings} className="space-y-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Tên ứng dụng</label>
                      <input 
                        type="text" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={adminSettings.app_name || 'AirPass'}
                        onChange={(e) => setAdminSettings({...adminSettings, app_name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Email liên hệ</label>
                      <input 
                        type="email" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={adminSettings.contact_email || 'support@airpass.vn'}
                        onChange={(e) => setAdminSettings({...adminSettings, contact_email: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Phí dịch vụ (%)</label>
                      <input 
                        type="number" 
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={adminSettings.service_fee || 5}
                        onChange={(e) => setAdminSettings({...adminSettings, service_fee: e.target.value})}
                      />
                    </div>
                    <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                      <div className="flex-1">
                        <div className="text-xs font-black text-slate-900 uppercase tracking-tight">
                          Chế độ bảo trì
                        </div>
                        <div className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">
                          Tạm dừng mọi hoạt động đặt vé
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setAdminSettings({
                            ...adminSettings,
                            maintenance_mode:
                              !adminSettings.maintenance_mode,
                          })
                        }
                        className={cn(
                          'w-12 h-6 rounded-full transition-all relative',
                          adminSettings.maintenance_mode
                            ? 'bg-brand-600'
                            : 'bg-slate-300'
                        )}
                      >
                        <div
                          className={cn(
                            'absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm',
                            adminSettings.maintenance_mode
                              ? 'left-7'
                              : 'left-1'
                          )}
                        />
                      </button>
                    </div>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-brand-600 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-xl shadow-brand-500/10"
                  >
                    LƯU CẤU HÌNH HỆ THỐNG
                  </button>
                </form>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Add Flight Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-12 space-y-10">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Thêm chuyến bay mới</h3>
                  <button onClick={() => setIsAddModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-all">
                    <Plus className="w-8 h-8 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleAddFlight} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hãng hàng không</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        placeholder="Vietnam Airlines"
                        value={newFlight.airline_name || ''}
                        onChange={(e) => setNewFlight({...newFlight, airline_name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số hiệu chuyến bay</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        placeholder="VN-123"
                        value={newFlight.flight_number || ''}
                        onChange={(e) => setNewFlight({...newFlight, flight_number: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm đi</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          placeholder="Hà Nội"
                          value={newFlight.origin || ''}
                          onChange={(e) => setNewFlight({...newFlight, origin: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã IATA</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          placeholder="HAN"
                          value={newFlight.origin_code || ''}
                          onChange={(e) => setNewFlight({...newFlight, origin_code: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm đến</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          placeholder="Sài Gòn"
                          value={newFlight.destination || ''}
                          onChange={(e) => setNewFlight({...newFlight, destination: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã IATA</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          placeholder="SGN"
                          value={newFlight.destination_code || ''}
                          onChange={(e) => setNewFlight({...newFlight, destination_code: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian khởi hành</label>
                      <input 
                        type="datetime-local" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={newFlight.departure_time || ''}
                        onChange={(e) => setNewFlight({...newFlight, departure_time: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian hạ cánh</label>
                      <input 
                        type="datetime-local" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={newFlight.arrival_time || ''}
                        onChange={(e) => setNewFlight({...newFlight, arrival_time: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá Phổ thông</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={newFlight.price_economy || 0}
                          onChange={(e) => setNewFlight({...newFlight, price_economy: Number(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá Thương gia</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={newFlight.price_business || 0}
                          onChange={(e) => setNewFlight({...newFlight, price_business: Number(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số ghế</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={newFlight.available_seats || 0}
                          onChange={(e) => setNewFlight({...newFlight, available_seats: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="pt-6">
                      <button 
                        type="submit"
                        className="w-full bg-brand-600 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-xl shadow-brand-500/10"
                      >
                        XÁC NHẬN THÊM CHUYẾN BAY
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Flight Modal */}
      <AnimatePresence>
        {isEditModalOpen && editingFlight && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-12 space-y-10">
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Chỉnh sửa chuyến bay</h3>
                  <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-all">
                    <Plus className="w-8 h-8 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleEditFlight} className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hãng hàng không</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={editingFlight.airline_name || ''}
                        onChange={(e) => setEditingFlight({...editingFlight, airline_name: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số hiệu chuyến bay</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={editingFlight.flight_number || ''}
                        onChange={(e) => setEditingFlight({...editingFlight, flight_number: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm đi</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.origin || ''}
                          onChange={(e) => setEditingFlight({...editingFlight, origin: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã IATA</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.origin_code || ''}
                          onChange={(e) => setEditingFlight({...editingFlight, origin_code: e.target.value})}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Điểm đến</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.destination || ''}
                          onChange={(e) => setEditingFlight({...editingFlight, destination: e.target.value})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã IATA</label>
                        <input 
                          type="text" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.destination_code || ''}
                          onChange={(e) => setEditingFlight({...editingFlight, destination_code: e.target.value})}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian khởi hành</label>
                      <input 
                        type="datetime-local" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={editingFlight.departure_time ? new Date(editingFlight.departure_time).toISOString().slice(0, 16) : ''}
                        onChange={(e) => setEditingFlight({...editingFlight, departure_time: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Thời gian hạ cánh</label>
                      <input 
                        type="datetime-local" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={editingFlight.arrival_time ? new Date(editingFlight.arrival_time).toISOString().slice(0, 16) : ''}
                        onChange={(e) => setEditingFlight({...editingFlight, arrival_time: e.target.value})}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá Phổ thông</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.price_economy || 0}
                          onChange={(e) => setEditingFlight({...editingFlight, price_economy: Number(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giá Thương gia</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.price_business || 0}
                          onChange={(e) => setEditingFlight({...editingFlight, price_business: Number(e.target.value)})}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Số ghế</label>
                        <input 
                          type="number" 
                          required
                          className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                          value={editingFlight.available_seats || 0}
                          onChange={(e) => setEditingFlight({...editingFlight, available_seats: Number(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="pt-6">
                      <button 
                        type="submit"
                        className="w-full bg-brand-600 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-xl shadow-brand-500/10"
                      >
                        CẬP NHẬT CHUYẾN BAY
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Promotion Modal */}
      <AnimatePresence>
        {isPromoModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsPromoModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-10 space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Thêm mã giảm giá</h3>
                  <button onClick={() => setIsPromoModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-all">
                    <Plus className="w-6 h-6 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleAddPromo} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã khuyến mãi</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold uppercase"
                      placeholder="SUMMER2024"
                      value={newPromo.code}
                      onChange={(e) => setNewPromo({...newPromo, code: e.target.value.toUpperCase()})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giảm giá (%)</label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        max="100"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={newPromo.discount_percent}
                        onChange={(e) => setNewPromo({...newPromo, discount_percent: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày hết hạn</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={newPromo.expiry_date}
                        onChange={(e) => setNewPromo({...newPromo, expiry_date: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <div className="flex-1">
                      <div className="text-xs font-black text-slate-900 uppercase tracking-tight">Kích hoạt</div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setNewPromo({...newPromo, active: !newPromo.active})}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        newPromo.active ? "bg-brand-600" : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        newPromo.active ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-brand-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-xl shadow-brand-500/10"
                  >
                    XÁC NHẬN THÊM MÃ
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Promotion Modal */}
      <AnimatePresence>
        {isEditPromoModalOpen && editingPromo && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditPromoModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[3rem] border border-slate-200 shadow-2xl overflow-hidden"
            >
              <div className="p-10 space-y-8">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Chỉnh sửa mã giảm giá</h3>
                  <button onClick={() => setIsEditPromoModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-all">
                    <Plus className="w-6 h-6 rotate-45" />
                  </button>
                </div>

                <form onSubmit={handleEditPromo} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã khuyến mãi</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold uppercase"
                      value={editingPromo.code}
                      onChange={(e) => setEditingPromo({...editingPromo, code: e.target.value.toUpperCase()})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Giảm giá (%)</label>
                      <input 
                        type="number" 
                        required
                        min="1"
                        max="100"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={editingPromo.discount_percent}
                        onChange={(e) => setEditingPromo({...editingPromo, discount_percent: Number(e.target.value)})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ngày hết hạn</label>
                      <input 
                        type="date" 
                        required
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-6 py-4 text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold"
                        value={editingPromo.expiry_date ? new Date(editingPromo.expiry_date).toISOString().split('T')[0] : ''}
                        onChange={(e) => setEditingPromo({...editingPromo, expiry_date: e.target.value})}
                      />
                    </div>
                  </div>
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                    <div className="flex-1">
                      <div className="text-xs font-black text-slate-900 uppercase tracking-tight">Kích hoạt</div>
                    </div>
                    <button 
                      type="button"
                      onClick={() => setEditingPromo({...editingPromo, active: !editingPromo.active})}
                      className={cn(
                        "w-12 h-6 rounded-full transition-all relative",
                        editingPromo.active ? "bg-brand-600" : "bg-slate-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all shadow-sm",
                        editingPromo.active ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-brand-600 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-xl shadow-brand-500/10"
                  >
                    CẬP NHẬT MÃ GIẢM GIÁ
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
