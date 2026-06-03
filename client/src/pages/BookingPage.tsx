import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useSocket } from '../context/SocketContext';
import { Plane, User, CreditCard, Check, ArrowRight, ChevronRight, ShieldCheck, Users, MapPin, Calendar, Clock, Info, Star, Briefcase, Armchair, TrendingUp, Sofa, LayoutGrid, MessageSquare, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useCart } from '../context/CartContext';
import { fetchApi } from '../utils/api';
import type { Flight } from '../types';
import { formatCurrency, cn } from '../lib/utils';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { toast } from 'sonner';
import { ADDITIONAL_SERVICES, SERVICE_ICONS } from '../constants';

export const BookingPage = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { lastMessage } = useSocket();
  const navigate = useNavigate();
  const { addToCart, applyPromo } = useCart();
  const [flight, setFlight] = useState<Flight | null>(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [passengers, setPassengers] = useState([{ name: '', passport: '', age: '' }]);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [ticketClass, setTicketClass] = useState<'economy' | 'business'>('economy');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState(location.state?.promoCode || '');
  const [discount, setDiscount] = useState(0);
  const getDuration = (departure: string, arrival: string) => {
  const start = new Date(departure).getTime();
  const end = new Date(arrival).getTime();

  const diffMs = end - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
};

  const handleApplyPromo = async () => {
    const code = promoCode.toUpperCase();
    if (!code) {
      toast.error('Vui lòng nhập mã giảm giá');
      return;
    }

    try {
      const data = await fetchApi('/api/promotions/apply', {
        method: 'POST',
        body: JSON.stringify({ code })
      });
      
      if (data.valid) {
        setDiscount(data.discount);
        setPromoCode(data.code);
        toast.success(`Đã áp dụng mã ${data.code}!`);
      }
    } catch (error: any) {
      toast.error(error.message || 'Mã giảm giá không hợp lệ hoặc đã được sử dụng');
      setDiscount(0);
    }
  };

  useEffect(() => {
    if (location.state?.promoCode) {
      handleApplyPromo();
    }
  }, [location.state]);

  useEffect(() => {
     if (!id) return;

    const loadFlight = async () => {
      setLoading(true);
      try {
        const data = await fetchApi(`/api/flights/${id}`);
        setFlight(data);
      } catch (error) {
        console.error('Failed to load flight:', error);
        toast.error('Không tìm thấy chuyến bay');
      } finally {
        setLoading(false);
      }
    };
    loadFlight();
  }, [id]);

useEffect(() => {
  if (!id || !lastMessage) return;

  // realtime update ghế
  if (
    lastMessage.type === 'SEATS_UPDATED' &&
    lastMessage.flightId === id
  ) {
    setFlight(prev => {
      if (!prev) return prev;

      return {
        ...prev,
        booked_seats: lastMessage.booked_seats || [],
        holding_seats: lastMessage.holding_seats || []
      };
    });

    return;
  }

  // refresh các event khác
  const relevantTypes = [
    'BOOKING_CREATED',
    'BOOKING_CANCELLED',
    'FLIGHT_UPDATED',
    'FLIGHT_COMPLETED'
  ];

  if (relevantTypes.includes(lastMessage.type)) {
    const refresh = async () => {
      try {
        const data = await fetchApi(`/api/flights/${id}`);
        setFlight(data);
      } catch (error) {
        console.error('Failed to refresh flight:', error);
      }
    };

    refresh();
  }

}, [lastMessage, id]);

  const handleAddPassenger = () => {
    setPassengers([...passengers, { name: '', passport: '', age: '' }]);
  };

  const handleRemovePassenger = (index: number) => {
    setPassengers(passengers.filter((_, i) => i !== index));
    setSelectedSeats(selectedSeats.filter((_, i) => i !== index));
  };

const handleSeatClick = (seatId: string) => {
  const row = parseInt(seatId);
  const isBusinessSeat = row <= 3;

  if (ticketClass === 'business' && !isBusinessSeat) {
    toast.error('Vui lòng chọn ghế trong khoang Thương gia (Hàng 1-3)');
    return;
  }

  if (ticketClass === 'economy' && isBusinessSeat) {
    toast.error('Vui lòng chọn ghế trong khoang Phổ thông (Hàng 4-10)');
    return;
  }

  // booked
  if (flight?.booked_seats?.includes(seatId)) {
    toast.error('Ghế này đã được đặt');
    return;
  }

  // holding realtime
  const isHolding =
    flight?.holding_seats?.includes(seatId);

  // nếu ghế đang bị user khác giữ
  if (
    isHolding &&
    !selectedSeats.includes(seatId)
  ) {
    toast.error('Ghế này đang được người khác giữ');
    return;
  }

  // toggle select
  if (selectedSeats.includes(seatId)) {
    setSelectedSeats(
      selectedSeats.filter(s => s !== seatId)
    );
  } else if (selectedSeats.length < passengers.length) {
    setSelectedSeats([...selectedSeats, seatId]);
  } else {
    toast.error(
      `Bạn chỉ có thể chọn tối đa ${passengers.length} ghế`
    );
  }
};

const handleAddToCart = async () => {
  try {
    if (!flight) return;

    if (selectedSeats.length !== passengers.length) {
      toast.error('Chọn đủ ghế cho tất cả hành khách');
      return;
    }

    const basePrice = ticketClass === 'economy' 
      ? flight.price_economy 
      : flight.price_business;

    const servicesPrice = selectedServices.reduce(
      (sum, id) => sum + (ADDITIONAL_SERVICES.find(s => s.id === id)?.price || 0),
      0
    );

    const itemTotalPrice = (basePrice * passengers.length) + servicesPrice;

    const newItem = {
      flightId: flight._id,
      flight,
      passengers,
      selectedSeats,
      ticketClass,
      selectedServices: ADDITIONAL_SERVICES.filter(s => selectedServices.includes(s.id)),
      totalPrice: itemTotalPrice
    };

    if (discount > 0) {
      applyPromo(promoCode, discount);
    }

    addToCart(newItem);
    toast.success('Đã thêm vào giỏ hàng');
    navigate('/cart');

  } catch (error: any) {
    toast.error(error.message || 'Có lỗi xảy ra khi thêm vào giỏ hàng');
  }
};

  const Seat = ({ seatId, isSelected, isBooked, isRowDisabled, passengerIndex }: { 
    seatId: string, 
    isSelected: boolean, 
    isBooked: boolean | undefined, 
    isRowDisabled: boolean,
    passengerIndex: number
  }) => {
    return (
      <motion.button 
        whileHover={!isBooked && !isRowDisabled ? { scale: 1.05, y: -2 } : {}}
        whileTap={!isBooked && !isRowDisabled ? { scale: 0.95 } : {}}
        disabled={isBooked || isRowDisabled}
        onClick={() => handleSeatClick(seatId)}
        className={cn(
          "relative aspect-square rounded-xl transition-all flex flex-col items-center justify-center overflow-hidden border-b-[6px] group",
          isSelected ? "bg-brand-600 border-brand-800 text-white shadow-lg shadow-brand-200" : 
          isBooked ? "bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed" :
          isRowDisabled ? "bg-slate-50 border-slate-100 text-slate-200 cursor-not-allowed" :
          "bg-white border-slate-200 text-slate-400 hover:border-brand-400 hover:text-brand-600 shadow-sm"
        )}
      >
        {/* Armrests */}
        <div className={cn(
          "absolute left-0 top-1/4 bottom-1/4 w-1 rounded-r-full transition-colors",
          isSelected ? "bg-brand-400" : "bg-slate-100 group-hover:bg-brand-200"
        )} />
        <div className={cn(
          "absolute right-0 top-1/4 bottom-1/4 w-1 rounded-l-full transition-colors",
          isSelected ? "bg-brand-400" : "bg-slate-100 group-hover:bg-brand-200"
        )} />
        
        {/* Headrest */}
        <div className={cn(
          "absolute top-1 w-1/2 h-1/4 rounded-md transition-colors",
          isSelected ? "bg-brand-500" : "bg-slate-50 group-hover:bg-brand-50"
        )} />

        <span className="relative z-10 text-[9px] font-black mt-2">{seatId}</span>
        
        {isSelected && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-1 right-1 w-4 h-4 bg-white rounded-full flex items-center justify-center shadow-sm"
          >
            <span className="text-[8px] font-black text-brand-600">P{passengerIndex + 1}</span>
          </motion.div>
        )}

        {isSelected && (
          <motion.div 
            layoutId={`glow-${seatId}`}
            className="absolute inset-0 bg-brand-400/20 animate-pulse"
          />
        )}
      </motion.button>
    );
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Đang tải thông tin...</span>
      </div>
    </div>
  );

  if (!flight) return null;

  const steps = [
    { id: 1, name: 'Hành khách', icon: Users },
    { id: 2, name: 'Chọn ghế', icon: Plane },
    { id: 3, name: 'Xác nhận', icon: Check },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        {/* Step Progress */}
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center relative">
            <div className="absolute top-1/2 left-0 w-full h-[2px] bg-slate-200 -translate-y-1/2 z-0" />
            {steps.map((s) => (
              <div key={s.id} className="relative z-10 flex flex-col items-center space-y-3">
                <div className={cn(
                  "w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 border-4",
                  step >= s.id ? "bg-brand-600 border-brand-100 text-white shadow-xl shadow-brand-100" : "bg-white border-slate-50 text-slate-300"
                )}>
                  <s.icon className="w-6 h-6" />
                </div>
                <span className={cn(
                  "text-[10px] font-black uppercase tracking-widest",
                  step >= s.id ? "text-brand-600" : "text-slate-400"
                )}>{s.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Main Content */}
          <div className="lg:col-span-8 space-y-8">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass p-10 rounded-[3rem] shadow-xl space-y-10"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Thông tin hành khách</h2>
                    <button 
                      onClick={handleAddPassenger}
                      className="text-brand-600 font-black text-xs uppercase tracking-widest hover:text-brand-700"
                    >+ Thêm hành khách</button>
                  </div>

                  <div className="space-y-8">
                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-6">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Chọn hạng vé</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <button 
                          onClick={() => setTicketClass('economy')}
                          className={cn(
                            "p-6 rounded-2xl border-2 transition-all text-left space-y-2",
                            ticketClass === 'economy' ? "border-blue-600 bg-blue-50/50" : "border-slate-100 hover:border-blue-200"
                          )}
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-black uppercase tracking-tight">Phổ thông</span>
                            <span className="text-lg font-black text-blue-600">{formatCurrency(flight.price_economy)}</span>
                          </div>
                          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Hàng ghế 4 - 10</p>
                        </button>
                        <button 
                          onClick={() => setTicketClass('business')}
                          className={cn(
                            "p-6 rounded-2xl border-2 transition-all text-left space-y-2",
                            ticketClass === 'business' ? "border-brand-600 bg-brand-50/50" : "border-slate-100 hover:border-brand-200"
                          )}
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-black uppercase tracking-tight">Thương gia</span>
                            <span className="text-lg font-black text-brand-600">{formatCurrency(flight.price_business)}</span>
                          </div>
                          <p className="text-[10px] font-medium text-slate-400 uppercase tracking-widest">Hàng ghế 1 - 3</p>
                        </button>
                      </div>
                    </div>

                    {passengers.map((p, i) => (
                      <div key={i} className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-6 relative group">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Hành khách #{i + 1}</span>
                          {passengers.length > 1 && (
                            <button 
                              onClick={() => handleRemovePassenger(i)}
                              className="text-red-400 hover:text-red-500 transition-colors"
                            >
                              <span className="text-[10px] font-black uppercase tracking-widest">Xóa</span>
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Họ và tên</label>
                            <input 
                              type="text" 
                              placeholder="NGUYEN VAN A"
                              className="w-full bg-white border-none rounded-xl px-6 py-4 text-sm font-bold focus:ring-2 focus:ring-brand-500 transition-all shadow-sm"
                              value={p.name}
                              onChange={(e) => {
                                const newP = [...passengers];
                                newP[i].name = e.target.value.toUpperCase();
                                setPassengers(newP);
                              }}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Số hộ chiếu / CCCD</label>
                            <input 
                              type="text" 
                              placeholder="0123456789"
                              className="w-full bg-white border-none rounded-xl px-6 py-4 text-sm font-bold focus:ring-2 focus:ring-brand-500 transition-all shadow-sm"
                              value={p.passport}
                              onChange={(e) => {
                                const newP = [...passengers];
                                newP[i].passport = e.target.value;
                                setPassengers(newP);
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-10 border-t border-slate-100 flex justify-between items-center">
                    <div className="flex items-center space-x-3 text-slate-400">
                      <ShieldCheck className="w-5 h-5 text-brand-500" />
                      <span className="text-[10px] font-bold uppercase tracking-widest">Thông tin được bảo mật mã hóa</span>
                    </div>
                    <button 
                      onClick={() => {
                        const invalid = passengers.some(p => !p.name.trim() || !p.passport.trim());
                        if (invalid) {
                          toast.error('Vui lòng điền đầy đủ thông tin tất cả hành khách');
                          return;
                        }
                        setStep(2);
                      }}
                      className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
                    >
                      TIẾP TỤC CHỌN GHẾ
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass p-10 rounded-[3rem] shadow-xl space-y-10"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Sơ đồ chỗ ngồi</h2>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        Vui lòng chọn {passengers.length} ghế cho hành trình của bạn
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      {[
                        { label: 'Trống', color: 'bg-white border-slate-200' },
                        { label: 'Đang chọn', color: 'bg-brand-600 border-brand-800 shadow-[0_0_12px_rgba(var(--brand-600-rgb),0.3)]' },
                        { label: 'Đã đặt', color: 'bg-slate-200 border-slate-300' },
                        { label: 'Không khả dụng', color: 'bg-slate-50 border-slate-100 opacity-50' }
                      ].map((item) => (
                        <div key={item.label} className="flex items-center space-x-2 bg-white/50 backdrop-blur-sm px-3 py-2 rounded-xl border border-slate-100 shadow-sm transition-all hover:bg-white">
                          <div className={cn("w-3 h-3 rounded-sm border", item.color)} />
                          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">{item.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Seat Map - Immersive Cabin Design */}
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5, ease: "easeOut" }}
                    className="relative bg-slate-100 rounded-[3rem] p-8 md:p-16 overflow-hidden border border-slate-200 shadow-inner"
                  >
                    {/* Cabin Background Elements */}
                    <div className="absolute inset-0 opacity-10 pointer-events-none">
                      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-from)_0%,_transparent_100%)] from-slate-400" />
                    </div>

                    <div className="max-w-md mx-auto relative z-10">
                      {/* Window Light Effects */}
                      <div className="absolute -left-20 top-0 bottom-0 w-40 pointer-events-none overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-transparent blur-3xl opacity-30" />
                      </div>
                      <div className="absolute -right-20 top-0 bottom-0 w-40 pointer-events-none overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-l from-blue-400/20 to-transparent blur-3xl opacity-30" />
                      </div>

                      {/* Cockpit / Nose of the plane */}
                      <div className="flex justify-center mb-16">
                        <div className="w-56 h-24 bg-slate-200 rounded-t-[120px] relative border-t-4 border-x-4 border-slate-300 shadow-2xl">
                          <div className="absolute inset-x-6 top-6 h-10 bg-slate-900 rounded-t-[80px] opacity-90 flex items-center justify-around px-4">
                            <div className="w-1/3 h-[2px] bg-blue-500/40 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                            <div className="w-1/3 h-[2px] bg-blue-500/40 animate-pulse shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                          </div>
                          <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap">
                            <div className="flex flex-col items-center">
                              <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.6em]">Flight Deck</span>
                              <div className="w-1 h-4 bg-slate-300 mt-1" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Main Cabin Body */}
                      <div className="bg-white/80 backdrop-blur-sm rounded-[2rem] p-8 shadow-2xl border border-white/50 relative">
                        {/* Window Indicators */}
                        <div className="absolute -left-6 top-20 bottom-20 flex flex-col justify-around opacity-20">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="w-3 h-8 bg-slate-400 rounded-full" />
                          ))}
                        </div>
                        <div className="absolute -right-6 top-20 bottom-20 flex flex-col justify-around opacity-20">
                          {Array.from({ length: 8 }).map((_, i) => (
                            <div key={i} className="w-3 h-8 bg-slate-400 rounded-full" />
                          ))}
                        </div>

                        <div className="grid grid-cols-7 gap-y-3 gap-x-2">
                          {/* Column Headers */}
                          {['A', 'B', 'C', '', 'D', 'E', 'F'].map((col, i) => (
                            <div key={i} className="text-center text-[10px] font-black text-slate-300 uppercase py-2">{col}</div>
                          ))}
                          
                          {Array.from({ length: 10 }).map((_, row) => {
                            const rowNum = row + 1;
                            const isBusinessRow = rowNum <= 3;
                            const isRowDisabled = (ticketClass === 'business' && !isBusinessRow) || (ticketClass === 'economy' && isBusinessRow);
                            
                            return (
                              <React.Fragment key={row}>
                                {/* Cabin Dividers */}
                                {rowNum === 1 && (
                                  <div className="col-span-7 py-4 flex items-center space-x-4">
                                    <div className="h-[1px] flex-1 bg-brand-100" />
                                    <div className="px-3 py-1 bg-brand-50 rounded-full border border-brand-100">
                                      <span className="text-[8px] font-black text-brand-600 uppercase tracking-[0.2em]">Business Class</span>
                                    </div>
                                    <div className="h-[1px] flex-1 bg-brand-100" />
                                  </div>
                                )}
                                {rowNum === 6 && (
                                  <div className="col-span-7 py-2 flex justify-between px-2">
                                    <div className="flex items-center space-x-1">
                                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                      <span className="text-[7px] font-black text-red-500 uppercase tracking-tighter">Exit</span>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                      <span className="text-[7px] font-black text-red-500 uppercase tracking-tighter">Exit</span>
                                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                                    </div>
                                  </div>
                                )}
                                {rowNum === 4 && (
                                  <div className="col-span-7 py-6 flex items-center space-x-4">
                                    <div className="h-[1px] flex-1 bg-blue-100" />
                                    <div className="px-3 py-1 bg-blue-50 rounded-full border border-blue-100">
                                      <span className="text-[8px] font-black text-blue-600 uppercase tracking-[0.2em]">Economy Class</span>
                                    </div>
                                    <div className="h-[1px] flex-1 bg-blue-100" />
                                  </div>
                                )}

                                {/* Seats A-C */}
                                {['A', 'B', 'C'].map(col => {
                                  const seatId = `${rowNum}${col}`;
                                  const isSelected = selectedSeats.includes(seatId);
                                  const isBooked =
  flight.booked_seats?.includes(seatId) ||
  flight.holding_seats?.includes(seatId);
                                  const passengerIndex = selectedSeats.indexOf(seatId);
                                  return (
                                    <Seat 
                                      key={seatId}
                                      seatId={seatId}
                                      isSelected={isSelected}
                                      isBooked={isBooked}
                                      isRowDisabled={isRowDisabled}
                                      passengerIndex={passengerIndex}
                                    />
                                  );
                                })}

                                {/* Aisle */}
                                <div className="flex items-center justify-center">
                                  <div className="w-8 h-full flex flex-col items-center justify-center">
                                    <div className="w-[1px] h-full bg-slate-100 relative">
                                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-1 py-0.5 rounded border border-slate-100">
                                        <span className="text-[8px] font-black text-slate-300">{rowNum}</span>
                                      </div>
                                    </div>
                                  </div>
                                </div>

                                {/* Seats D-F */}
                                {['D', 'E', 'F'].map(col => {
                                  const seatId = `${rowNum}${col}`;
                                  const isSelected = selectedSeats.includes(seatId);
                                  const isBooked =
  flight.booked_seats?.includes(seatId) ||
  flight.holding_seats?.includes(seatId);
                                  const passengerIndex = selectedSeats.indexOf(seatId);
                                  return (
                                    <Seat 
                                      key={seatId}
                                      seatId={seatId}
                                      isSelected={isSelected}
                                      isBooked={isBooked}
                                      isRowDisabled={isRowDisabled}
                                      passengerIndex={passengerIndex}
                                    />
                                  );
                                })}
                              </React.Fragment>
                            );
                          })}
                        </div>

                        {/* Rear Galley / Crew Area */}
                        <div className="mt-12 pt-8 border-t border-slate-100 flex justify-center">
                          <div className="w-full max-w-[200px] h-16 bg-slate-50 rounded-b-3xl border-x border-b border-slate-200 flex items-center justify-around px-4">
                            <div className="flex flex-col items-center space-y-1">
                              <div className="w-6 h-6 rounded-full bg-slate-200" />
                              <span className="text-[7px] font-black text-slate-300 uppercase">Galley</span>
                            </div>
                            <div className="w-[1px] h-8 bg-slate-200" />
                            <div className="flex flex-col items-center space-y-1">
                              <div className="w-6 h-6 rounded-full bg-slate-200" />
                              <span className="text-[7px] font-black text-slate-300 uppercase">Lavatory</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>

                  {/* Selected Seats Summary Bar */}
                  <AnimatePresence>
                    {selectedSeats.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        className="bg-slate-900 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center">
                            <Plane className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ghế đã chọn</div>
                            <div className="flex gap-2 mt-1">
                              {selectedSeats.map((s, idx) => (
                                <span key={s} className="px-3 py-1 bg-white/10 rounded-lg text-white font-black text-sm uppercase tracking-tight border border-white/10">
                                  {s}
                                </span>
                              ))}
                              {Array.from({ length: passengers.length - selectedSeats.length }).map((_, i) => (
                                <span key={i} className="px-3 py-1 bg-white/5 rounded-lg text-white/30 font-black text-sm uppercase tracking-tight border border-white/5 border-dashed">
                                  ?
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                        <div className="text-center md:text-right">
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tạm tính</div>
                          <div className="text-2xl font-black text-white tracking-tight">
                            {formatCurrency((ticketClass === 'economy' ? flight.price_economy : flight.price_business) * selectedSeats.length)}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  <div className="pt-10 border-t border-slate-100 flex justify-between items-center">
                    <button 
                      onClick={() => setStep(1)}
                      className="text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-600 flex items-center gap-2"
                    >
                      <ChevronRight className="w-4 h-4 rotate-180" />
                      QUAY LẠI
                    </button>
                    <button 
                      onClick={() => setStep(3)}
                      disabled={selectedSeats.length < passengers.length}
                      className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200 disabled:opacity-50 disabled:cursor-not-allowed group flex items-center gap-3"
                    >
                      XÁC NHẬN THÔNG TIN
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="glass p-10 rounded-[3rem] shadow-xl space-y-10"
                >
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Xác nhận đặt vé</h2>
                  
                  <div className="space-y-8">
                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-6">
                      <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Danh sách hành khách & Ghế</h3>
                      <div className="space-y-4">
                        {passengers.map((p, i) => (
                          <div key={i} className="flex justify-between items-center py-4 border-b border-slate-200 last:border-0">
                            <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                <User className="w-5 h-5 text-brand-600" />
                              </div>
                              <div>
                                <div className="font-black text-slate-900 uppercase tracking-tight">{p.name}</div>
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hộ chiếu: {p.passport}</div>
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Ghế</div>
                              <div className="text-xl font-black text-brand-600">{selectedSeats[i]}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6">
                      <div className="flex items-center space-x-4">
                        <div className={cn(
                          "w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm transition-colors",
                          ticketClass === 'economy' ? "bg-blue-600 text-white" : "bg-brand-600 text-white"
                        )}>
                          <Star className="w-6 h-6" />
                        </div>
                        <div>
                          <div className="text-xs font-black text-slate-400 uppercase tracking-widest">Hạng vé đã chọn</div>
                          <div className={cn(
                            "text-xl font-black uppercase tracking-tight",
                            ticketClass === 'economy' ? "text-blue-600" : "text-brand-600"
                          )}>
                            {ticketClass === 'economy' ? 'Phổ thông' : 'Thương gia'}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Đơn giá</div>
                        <div className="text-2xl font-black text-slate-900">
                          {formatCurrency(ticketClass === 'economy' ? flight.price_economy : flight.price_business)}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-10 border-t border-slate-100 flex justify-between items-center">
                    <button 
                      onClick={() => setStep(2)}
                      className="text-slate-400 font-black text-xs uppercase tracking-widest hover:text-slate-600"
                    >QUAY LẠI</button>
                    <button 
                      onClick={handleAddToCart}
                      className="bg-brand-600 text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-700 transition-all active:scale-95 shadow-xl shadow-brand-100"
                    >
                      THÊM VÀO GIỎ HÀNG
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Summary */}
          <aside className="lg:col-span-4 space-y-8 sticky top-32">
            <div className="glass p-8 rounded-[3rem] shadow-xl space-y-8">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Chi tiết chuyến bay</h3>
              
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                    <Plane className="w-6 h-6 text-brand-600" />
                  </div>
                  <div>
                    <div className="text-lg font-black text-slate-900 tracking-tight uppercase">{flight.airline_name}</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{flight.flight_number}</div>
                  </div>
                </div>

                <div className="flex justify-between items-center px-4">
                  <div className="text-center">
                    <div className="text-2xl font-black text-slate-900">{format(new Date(flight.departure_time), 'HH:mm')}</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{flight.origin_code}</div>
                  </div>
                  <div className="flex-1 px-4 flex flex-col items-center">
                    <div className="w-full h-[1px] bg-dashed-line text-slate-200 relative mb-2" />
                    <Plane className="w-4 h-4 text-slate-200" />
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-black text-slate-900">{format(new Date(flight.arrival_time), 'HH:mm')}</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{flight.destination_code}</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Ngày đi</div>
                    <div className="text-xs font-bold text-slate-700">{format(new Date(flight.departure_time), 'dd/MM/yyyy')}</div>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl space-y-1">
                    <div className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Thời gian</div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
  {getDuration(flight.departure_time, flight.arrival_time)}
</span>
                  </div>
                </div>
              </div>

              <div className="pt-8 border-t border-slate-100 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500">Giá vé ({passengers.length}x)</span>
                  <span className="text-sm font-black text-slate-900">
                    {formatCurrency((ticketClass === 'economy' ? flight.price_economy : flight.price_business) * passengers.length)}
                  </span>
                </div>
                {selectedServices.length > 0 && (
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500">Dịch vụ bổ trợ</span>
                    <span className="text-sm font-black text-brand-600">
                      + {formatCurrency(selectedServices.reduce((sum, id) => sum + (ADDITIONAL_SERVICES.find(s => s.id === id)?.price || 0), 0))}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500">Thuế & Phí</span>
                  <span className="text-sm font-black text-slate-900">Miễn phí</span>
                </div>
                <div className="pt-4 flex justify-between items-center">
                  <span className="text-sm font-black text-slate-900 uppercase tracking-widest">Tổng cộng</span>
                  <span className="text-3xl font-black text-brand-600 tracking-tighter">
                    {(() => {
                      const base = (((ticketClass === 'economy' ? flight.price_economy : flight.price_business) || 0) * passengers.length) + 
                        selectedServices.reduce((sum, id) => sum + (ADDITIONAL_SERVICES.find(s => s.id === id)?.price || 0), 0);
                      
                      let final = base;
                      if (discount > 0 && discount < 1) {
                        final = base * (1 - discount);
                      } else if (discount >= 1) {
                        final = Math.max(0, base - discount);
                      }
                      return formatCurrency(final);
                    })()}
                  </span>
                </div>
              </div>
            </div>

            {/* Promo Code Input */}
            <div className="glass p-8 rounded-[3rem] shadow-xl space-y-6">
              <div className="flex items-center space-x-3">
                <Tag className="w-5 h-5 text-brand-600" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Mã giảm giá</h4>
              </div>
              <div className="flex gap-3">
                <input 
                  type="text" 
                  placeholder="Nhập mã..."
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1 bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold focus:ring-2 focus:ring-brand-500 transition-all"
                />
                <button 
                  onClick={handleApplyPromo}
                  className="bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-600 transition-all"
                >
                  Áp dụng
                </button>
              </div>
              {discount > 0 && (
                <div className="flex items-center justify-between px-4 py-2 bg-green-50 rounded-xl border border-green-100">
                  <span className="text-[10px] font-black text-green-600 uppercase">Đã giảm:</span>
                  <span className="text-xs font-black text-green-600">
                    {discount < 1 ? `-${discount * 100}%` : `-${formatCurrency(discount)}`}
                  </span>
                </div>
              )}
            </div>

            <div className="glass p-8 rounded-[3rem] border-2 border-brand-100 space-y-6">
              <div className="flex items-center space-x-3">
                <Info className="w-5 h-5 text-brand-600" />
                <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Chính sách hoàn hủy</h4>
              </div>
              <p className="text-[10px] font-medium text-slate-500 leading-relaxed">
                Vé hạng {ticketClass === 'economy' ? 'Phổ thông' : 'Thương gia'} có thể thay đổi ngày giờ bay trước 24h khởi hành (có phí). Hoàn vé áp dụng theo quy định của hãng.
              </p>
            </div>

            {/* Additional Services - Recipe 1: Technical Dashboard */}
            <div className="glass p-8 rounded-[3rem] shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="w-5 h-5 text-brand-600" />
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest">Dịch vụ bổ trợ</h4>
                </div>
                <span className="text-[10px] font-black text-brand-600 bg-brand-50 px-2 py-1 rounded-full uppercase">
                  {selectedServices.length} đã chọn
                </span>
              </div>
              
              <div className="space-y-4">
                {ADDITIONAL_SERVICES.map((service) => {
                  const isSelected = selectedServices.includes(service.id);
                  return (
                    <button 
                      key={service.id}
                      onClick={() => {
                        if (isSelected) {
                          setSelectedServices(selectedServices.filter(id => id !== service.id));
                          toast.info(`Đã bỏ chọn ${service.label}`);
                        } else {
                          setSelectedServices([...selectedServices, service.id]);
                          toast.success(`Đã thêm ${service.label}`);
                        }
                      }}
                      className={cn(
                        "w-full flex items-center justify-between group p-3 rounded-2xl transition-all border-2",
                        isSelected 
                          ? "bg-brand-50 border-brand-200 shadow-sm" 
                          : "bg-white border-transparent hover:bg-slate-50 hover:border-slate-100"
                      )}
                    >
                      <div className="flex items-center space-x-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                          isSelected ? "bg-white text-brand-600" : "bg-slate-50 text-slate-400 group-hover:bg-brand-50 group-hover:text-brand-600"
                        )}>
                          {(() => {
                            const Icon = SERVICE_ICONS[service.iconName];
                            return Icon ? <Icon className="w-5 h-5" /> : null;
                          })()}
                        </div>
                        <div className="text-left">
                          <div className={cn(
                            "text-xs font-black uppercase tracking-tight",
                            isSelected ? "text-brand-900" : "text-slate-600 group-hover:text-slate-900"
                          )}>
                            {service.label}
                          </div>
                          <div className="text-[10px] font-bold text-slate-400">
                            + {formatCurrency(service.price)}
                          </div>
                        </div>
                      </div>
                      <div className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                        isSelected ? "bg-brand-600 text-white scale-110" : "bg-slate-100 text-transparent group-hover:bg-slate-200"
                      )}>
                        <Check className="w-3 h-3" />
                      </div>
                    </button>
                  );
                })}
                
                <button className="w-full flex items-center justify-center space-x-2 p-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-brand-600 transition-colors">
                  <LayoutGrid className="w-4 h-4" />
                  <span>Tất cả các dịch vụ bổ trợ</span>
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
