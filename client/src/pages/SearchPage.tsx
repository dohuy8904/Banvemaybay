import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { Search, Filter, Plane, Clock, ArrowRight, ChevronDown, Star, ShieldCheck, Zap, Info, MapPin, Calendar, Users } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchApi } from '../utils/api';
import type { Flight } from '../types'; // ✅ Sửa lại ở đây
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';

export const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { lastMessage } = useSocket();
  const navigate = useNavigate();
  const [flights, setFlights] = useState<Flight[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    airline: 'all',
    priceRange: [0, 10000000],
    sortBy: 'price_asc'
  });

  const origin = searchParams.get('origin') || '';
  const destination = searchParams.get('destination') || '';
  const date = searchParams.get('date') || '';
  const getDuration = (departure: string, arrival: string) => {
  const start = new Date(departure).getTime();
  const end = new Date(arrival).getTime();

  const diffMs = end - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
};

  useEffect(() => {
    const loadFlights = async () => {
      setLoading(true);
      try {
        const data = await fetchApi(`/api/flights?origin=${origin}&destination=${destination}`);
        setFlights(data);
      } catch (error) {
        console.error('Failed to load flights:', error);
      } finally {
        setLoading(false);
      }
    };
    loadFlights();
  }, [origin, destination]);

  useEffect(() => {
    if (lastMessage) {
      const relevantTypes = [
        'BOOKING_CREATED', 
        'BOOKING_CANCELLED', 
        'FLIGHT_CREATED', 
        'FLIGHT_UPDATED', 
        'FLIGHT_DELETED', 
        'FLIGHT_COMPLETED'
      ];
      if (relevantTypes.includes(lastMessage.type)) {
        const refresh = async () => {
          try {
            const data = await fetchApi(`/api/flights?origin=${origin}&destination=${destination}`);
            setFlights(data);
          } catch (error) {
            console.error('Failed to refresh flights:', error);
          }
        };
        refresh();
      }
    }
  }, [lastMessage, origin, destination]);

  const filteredFlights = flights
    .filter(f => filters.airline === 'all' || f.airline_name === filters.airline)
    .sort((a, b) => {
      if (filters.sortBy === 'price_asc') return a.price_economy - b.price_economy;
      if (filters.sortBy === 'price_desc') return b.price_economy - a.price_economy;
      if (filters.sortBy === 'time_asc') return new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime();
      return 0;
    });

  const airlines = Array.from(new Set(flights.map(f => f.airline_name)));

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        {/* Search Header - Recipe 8: Clean Utility */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="flex items-center space-x-8">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Điểm đi</span>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-brand-500" />
                <span className="text-xl font-black text-slate-900">{origin || 'Tất cả'}</span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
              <ArrowRight className="w-5 h-5 text-slate-400" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Điểm đến</span>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-brand-500" />
                <span className="text-xl font-black text-slate-900">{destination || 'Tất cả'}</span>
              </div>
            </div>
            <div className="hidden lg:block w-[1px] h-10 bg-slate-200 mx-4" />
            <div className="hidden lg:flex flex-col">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Ngày đi</span>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-brand-500" />
                <span className="text-lg font-bold text-slate-700">
                  {date ? format(new Date(date), 'dd MMMM, yyyy', { locale: vi }) : 'Chọn ngày'}
                </span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => navigate('/')}
            className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-lg shadow-slate-200"
          >
            THAY ĐỔI TÌM KIẾM
          </button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1 space-y-8 sticky top-32">
            <div className="glass p-8 rounded-[2rem] shadow-sm space-y-10">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Bộ lọc</h3>
                <Filter className="w-4 h-4 text-slate-400" />
              </div>

              <div className="space-y-6">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sắp xếp theo</label>
                <select 
                  className="w-full bg-slate-50 border-none rounded-xl px-4 py-3 text-sm font-bold text-slate-700 focus:ring-2 focus:ring-brand-500 transition-all"
                  value={filters.sortBy}
                  onChange={(e) => setFilters({...filters, sortBy: e.target.value})}
                >
                  <option value="price_asc">Giá thấp nhất</option>
                  <option value="price_desc">Giá cao nhất</option>
                  <option value="time_asc">Giờ khởi hành sớm nhất</option>
                </select>
              </div>

              <div className="space-y-6">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hãng hàng không</label>
                <div className="space-y-3">
                  <button 
                    onClick={() => setFilters({...filters, airline: 'all'})}
                    className={cn(
                      "w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all border",
                      filters.airline === 'all' ? "bg-brand-50 border-brand-200 text-brand-700" : "bg-transparent border-transparent text-slate-500 hover:bg-slate-50"
                    )}
                  >Tất cả các hãng</button>
                  {airlines.map(airline => (
                    <button 
                      key={airline}
                      onClick={() => setFilters({...filters, airline})}
                      className={cn(
                        "w-full text-left px-4 py-3 rounded-xl text-xs font-bold transition-all border",
                        filters.airline === airline ? "bg-brand-50 border-brand-200 text-brand-700" : "bg-transparent border-transparent text-slate-500 hover:bg-slate-50"
                      )}
                    >{airline}</button>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center space-x-3 text-slate-400">
                  <ShieldCheck className="w-5 h-5 text-brand-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Bảo mật giao dịch 100%</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 rounded-[2rem] p-8 text-white space-y-6 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <Zap className="w-8 h-8 text-brand-400" />
                <h4 className="text-xl font-black tracking-tight leading-tight uppercase">Ưu đãi độc quyền cho thành viên</h4>
                <p className="text-slate-400 text-xs font-medium leading-relaxed">Đăng nhập để nhận thêm 10% giảm giá cho mọi chuyến bay nội địa.</p>
                <button className="w-full bg-white text-slate-900 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-400 hover:text-white transition-all">ĐĂNG NHẬP NGAY</button>
              </div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-500/20 rounded-full blur-3xl" />
            </div>
          </aside>

          {/* Flight Results */}
          <main className="lg:col-span-3 space-y-6">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-black text-slate-900 uppercase tracking-widest">
                {loading ? 'Đang tìm kiếm...' : `${filteredFlights.length} chuyến bay được tìm thấy`}
              </h2>
              <div className="flex items-center space-x-2 text-slate-400">
                <Info className="w-4 h-4" />
                <span className="text-[10px] font-bold uppercase tracking-widest">Giá đã bao gồm thuế & phí</span>
              </div>
            </div>

            {loading ? (
              <div className="space-y-6">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-48 bg-white rounded-[2rem] animate-pulse" />
                ))}
              </div>
            ) : filteredFlights.length > 0 ? (
              <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {filteredFlights.map((flight, i) => (
                    <motion.div 
                      key={flight._id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      className="group bg-white rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl hover:shadow-slate-200 transition-all border border-slate-100 relative overflow-hidden"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                        {/* Airline Info */}
                        <div className="md:col-span-3 flex flex-col items-center md:items-start space-y-4">
                          <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100 group-hover:bg-brand-50 group-hover:border-brand-100 transition-colors">
                            <Plane className="w-8 h-8 text-brand-600" />
                          </div>
                          <div className="text-center md:text-left">
                            <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">{flight.airline_name}</h3>
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{flight.flight_number}</span>
                          </div>
                        </div>

                        {/* Flight Time */}
                        <div className="md:col-span-6 flex items-center justify-between px-4">
                          <div className="text-center space-y-1">
                            <div className="text-2xl font-black text-slate-900">{format(new Date(flight.departure_time), 'HH:mm')}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{flight.origin_code}</div>
                          </div>
                          
                          <div className="flex-1 px-8 flex flex-col items-center space-y-2">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
  {getDuration(flight.departure_time, flight.arrival_time)}
</span>
                            <div className="w-full h-[2px] bg-slate-100 relative">
                              <div className="absolute top-1/2 left-0 w-2 h-2 bg-slate-200 rounded-full -translate-y-1/2" />
                              <div className="absolute top-1/2 right-0 w-2 h-2 bg-slate-200 rounded-full -translate-y-1/2" />
                              <motion.div 
                                initial={{ width: 0 }}
                                whileInView={{ width: '100%' }}
                                className="absolute top-0 left-0 h-full bg-brand-500" 
                              />
                              <Plane className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-brand-500 bg-white px-1" />
                            </div>
                            <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">Bay thẳng</span>
                          </div>

                          <div className="text-center space-y-1">
                            <div className="text-2xl font-black text-slate-900">{format(new Date(flight.arrival_time), 'HH:mm')}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{flight.destination_code}</div>
                          </div>
                        </div>

                        {/* Price & Action */}
                        <div className="md:col-span-3 flex flex-col items-center md:items-end space-y-4 md:border-l md:border-slate-100 md:pl-8">
                          <div className="text-right">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Giá chỉ từ</span>
                            <div className="text-3xl font-black text-brand-600 tracking-tighter">{formatCurrency(flight.price_economy)}</div>
                          </div>
                          <button 
                            onClick={() => navigate(`/booking/${flight._id}`)}
                            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-lg shadow-slate-100"
                          >
                            CHỌN CHUYẾN
                          </button>
                        </div>
                      </div>

                      {/* Hover Accent */}
                      <div className="absolute top-0 left-0 w-1 h-full bg-brand-500 scale-y-0 group-hover:scale-y-100 transition-transform origin-top" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            ) : (
              <div className="glass p-20 rounded-[3rem] text-center space-y-8">
                <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
                  <Search className="w-12 h-12 text-slate-200" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Không tìm thấy chuyến bay</h3>
                  <p className="text-slate-400 font-medium max-w-md mx-auto">Rất tiếc, chúng tôi không tìm thấy chuyến bay nào phù hợp với yêu cầu của bạn. Vui lòng thử lại với các tiêu chí khác.</p>
                </div>
                <button 
                  onClick={() => navigate('/')}
                  className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all"
                >
                  QUAY LẠI TRANG CHỦ
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
