import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Trash2, ArrowRight, Plane, User, MapPin, Calendar, ShieldCheck, Info, CreditCard, ChevronRight, QrCode, CheckCircle2, Loader2, X, Copy, ExternalLink, Tag } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';
import { useCart } from '../context/CartContext';
import { fetchApi } from '../utils/api';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { QRCodeSVG } from 'qrcode.react';
import { SERVICE_ICONS } from '../constants';

export const CartPage = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart: contextRemoveFromCart, clearCart, promoCode, discountPercent, applyPromo, removePromo } = useCart();
  const [paymentMethod, setPaymentMethod] = useState<'qr' | 'card'>('qr');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [createdBookings, setCreatedBookings] = useState<any[]>([]);
  const getDuration = (departure: string, arrival: string) => {
  const start = new Date(departure).getTime();
  const end = new Date(arrival).getTime();

  const diffMs = end - start;

  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

  return `${hours}h ${minutes}m`;
};

  const removeFromCart = (index: number) => {
    contextRemoveFromCart(index);
    toast.success('Đã xóa khỏi giỏ hàng');
  };

  const subtotal = cartItems.reduce((sum, item) => sum + item.totalPrice, 0);
  const discountAmount = subtotal * discountPercent;
  const totalPrice = subtotal - discountAmount;

 const handleApplyPromo = async () => {
  if (!promoInput.trim()) {
    toast.error('Vui lòng nhập mã giảm giá');
    return;
  }

  setIsApplyingPromo(true);

  try {
    const res = await fetchApi('/api/promotions/apply', {
      method: 'POST',
      body: JSON.stringify({
        code: promoInput.trim(),
        totalPrice: subtotal, // 👈 BẮT BUỘC
      }),
    });

    const discount = res.discountPercent / 100;

    applyPromo(res.code, discount);

    toast.success(
      `Áp dụng mã ${res.code} - giảm ${res.discountPercent}%`
    );

    setPromoInput('');
  } catch (error: any) {
    toast.error(error.message || 'Mã giảm giá không hợp lệ');
  } finally {
    setIsApplyingPromo(false);
  }
};

const handleCheckout = async () => {
  if (isProcessing) return;

  if (paymentMethod === 'card') {
    toast.error('Phương thức thanh toán đang cập nhật');
    return;
  }

  if (paymentMethod === 'qr' && !showQRModal) {
    setShowQRModal(true);
    return;
  }

  setIsProcessing(true);

  try {
    const items = cartItems.flatMap(item =>
      item.passengers.map((p, i) => ({
        flightId: item.flight._id,
        passengerName: p.name,
        passengerId: p.passport,
        seatNumber: item.selectedSeats[i],
        ticketClass: item.ticketClass,
        additionalServices:
          item.selectedServices?.map(s => s.id) || []
      }))
    );

    const res = await fetchApi('/api/bookings/checkout', {
      method: 'POST',
      body: JSON.stringify({ items })
    });

   if (res.bookings) {

  // LƯU BOOKING VỪA TẠO
  setCreatedBookings(res.bookings);

  // nếu có mã giảm giá thì đánh dấu đã dùng
  if (promoCode) {
    try {
      await fetchApi('/api/promotions/mark-used', {
        method: 'POST',
        body: JSON.stringify({
          code: promoCode
        })
      });
    } catch (err) {
      console.error('Mark promo used failed:', err);
    }
  }

  clearCart();

  // xoá promo khỏi context
  removePromo();

  setShowQRModal(false);

  setShowSuccessModal(true);
}

  } catch (error) {
    toast.error(error.message || 'Thanh toán thất bại');
  } finally {
    setIsProcessing(false);
  }
};

  if (cartItems.length === 0 && !showSuccessModal) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-20 flex items-center justify-center">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-20 rounded-[3rem] text-center space-y-8 max-w-2xl mx-auto shadow-2xl shadow-slate-200/50"
        >
          <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto">
            <ShoppingCart className="w-12 h-12 text-slate-200" />
          </div>
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Giỏ hàng trống</h2>
            <p className="text-slate-400 font-medium text-lg leading-relaxed">Bạn chưa có chuyến bay nào trong giỏ hàng. Hãy bắt đầu tìm kiếm hành trình tiếp theo của bạn ngay bây giờ!</p>
          </div>
          <button 
            onClick={() => navigate('/search')}
            className="bg-slate-900 text-white px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
          >
            TÌM CHUYẾN BAY NGAY
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-32 pb-20">
      <div className="max-w-7xl mx-auto px-4 space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-8">
          <div className="space-y-4">
            <span className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]">Giỏ hàng của bạn</span>
            <h2 className="text-5xl font-serif italic text-slate-900 tracking-tight leading-none">
              Sẵn sàng cho <br />
              <span className="not-italic font-sans font-black">HÀNH TRÌNH MỚI</span>
            </h2>
          </div>
          <div className="flex items-center space-x-3 text-slate-400">
            <Info className="w-5 h-5 text-brand-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Giá đã bao gồm thuế & phí dịch vụ</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-6">
            <AnimatePresence mode="popLayout">
              {cartItems.map((item, index) => (
                <motion.div 
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="group bg-white rounded-[2.5rem] p-8 shadow-sm hover:shadow-2xl hover:shadow-slate-200 transition-all border border-slate-100 relative overflow-hidden"
                >
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    {/* Flight Details */}
                    <div className="md:col-span-8 space-y-8">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center border border-slate-100">
                            <Plane className="w-6 h-6 text-brand-600" />
                          </div>
                          <div>
                            <div className="text-lg font-black text-slate-900 tracking-tight uppercase">{item.flight.airline_name}</div>
                            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.flight.flight_number}</div>
                          </div>
                        </div>
                        <div className={cn(
                          "px-4 py-1 rounded-full border",
                          item.ticketClass === 'economy' ? "bg-blue-50 border-blue-100 text-blue-600" : "bg-brand-50 border-brand-100 text-brand-600"
                        )}>
                          <span className="text-[10px] font-black uppercase tracking-widest">
                            {item.ticketClass === 'economy' ? 'Phổ thông' : 'Thương gia'}
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center px-4">
                        <div className="text-center space-y-1">
                          <div className="text-2xl font-black text-slate-900">{format(new Date(item.flight.departure_time), 'HH:mm')}</div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.flight.origin_code}</div>
                        </div>
                        <div className="flex-1 px-8 flex flex-col items-center space-y-2">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
  {getDuration(
    item.flight.departure_time,
    item.flight.arrival_time
  )}
</span>
                          <div className="w-full h-[1px] bg-dashed-line text-slate-200 relative" />
                          <Plane className="w-4 h-4 text-slate-200" />
                        </div>
                        <div className="text-center space-y-1">
                          <div className="text-2xl font-black text-slate-900">{format(new Date(item.flight.arrival_time), 'HH:mm')}</div>
                          <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.flight.destination_code}</div>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-100 flex flex-wrap gap-4">
                        {item.passengers.map((p: any, i: number) => (
                          <div key={i} className="flex items-center space-x-3 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100">
                            <User className="w-3 h-3 text-slate-400" />
                            <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{p.name}</span>
                            <span className="w-[1px] h-3 bg-slate-200" />
                            <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">{item.selectedSeats[i]}</span>
                          </div>
                        ))}
                      </div>

                      {item.selectedServices && item.selectedServices.length > 0 && (
                        <div className="pt-4 flex flex-wrap gap-2">
                          {item.selectedServices.map((service: any, i: number) => {
                            const Icon = SERVICE_ICONS[service.iconName];
                            return (
                              <div key={i} className="flex items-center space-x-2 px-3 py-1.5 bg-brand-50 rounded-lg border border-brand-100">
                                {Icon && <Icon className="w-3 h-3 text-brand-600" />}
                                <span className="text-[9px] font-black text-brand-700 uppercase tracking-widest">{service.label}</span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Price & Action */}
                    <div className="md:col-span-4 flex flex-col justify-between items-center md:items-end md:border-l md:border-slate-100 md:pl-8">
                      <div className="text-right">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Thành tiền</span>
                        <div className="text-3xl font-black text-brand-600 tracking-tighter">{formatCurrency(item.totalPrice)}</div>
                      </div>
                      <button 
                        onClick={() => removeFromCart(index)}
                        className="flex items-center space-x-2 text-slate-400 hover:text-red-500 transition-colors py-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span className="text-[10px] font-black uppercase tracking-widest">Xóa khỏi giỏ</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Payment Methods */}
            <div className="glass p-10 rounded-[3rem] shadow-xl space-y-8">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Phương thức thanh toán</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <button 
                  onClick={() => setPaymentMethod('qr')}
                  className={cn(
                    "p-8 rounded-[2rem] border-2 transition-all text-left space-y-4",
                    paymentMethod === 'qr' ? "border-brand-600 bg-brand-50/50" : "border-slate-100 hover:border-brand-200"
                  )}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center",
                    paymentMethod === 'qr' ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    <QrCode className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-black text-slate-900 uppercase tracking-tight">Thanh toán QR</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chuyển khoản nhanh 24/7</div>
                  </div>
                </button>

                <button 
                  onClick={() => setPaymentMethod('card')}
                  className={cn(
                    "p-8 rounded-[2rem] border-2 transition-all text-left space-y-4 relative overflow-hidden",
                    paymentMethod === 'card' ? "border-brand-600 bg-brand-50/50" : "border-slate-100 hover:border-brand-200"
                  )}
                >
                  <div className="absolute top-4 right-4 px-3 py-1 bg-orange-500 text-white text-[8px] font-black uppercase tracking-widest rounded-full">Đang cập nhật</div>
                  <div className={cn(
                    "w-12 h-12 rounded-2xl flex items-center justify-center",
                    paymentMethod === 'card' ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-400"
                  )}>
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-black text-slate-900 uppercase tracking-tight">Thẻ Visa / Nội địa</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Thanh toán qua cổng Napas</div>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Checkout Summary */}
          <aside className="lg:col-span-4 space-y-8 sticky top-32">
            <div className="glass p-10 rounded-[3rem] shadow-2xl shadow-slate-200/50 space-y-10">
              <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Tổng kết đơn hàng</h3>
              
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500">Số lượng chuyến bay</span>
                  <span className="text-sm font-black text-slate-900">{cartItems.length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500">Tổng hành khách</span>
                  <span className="text-sm font-black text-slate-900">
                    {cartItems.reduce((sum, item) => sum + item.passengers.length, 0)}
                  </span>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-slate-500">Tạm tính</span>
                    <span className="text-sm font-black text-slate-900">{formatCurrency(subtotal)}</span>
                  </div>
                  
                  {promoCode ? (
                    <div className="flex justify-between items-center p-4 bg-brand-50 rounded-2xl border border-brand-100">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <Tag className="w-3 h-3 text-brand-600" />
                          <span className="text-[10px] font-black text-brand-600 uppercase tracking-widest">{promoCode}</span>
                        </div>
                        <div className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Giảm {discountPercent * 100}%</div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <span className="text-sm font-black text-brand-600">-{formatCurrency(discountAmount)}</span>
                        <button 
                          onClick={removePromo}
                          className="p-1 hover:bg-brand-100 rounded-full transition-colors"
                        >
                          <X className="w-3 h-3 text-brand-400" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-500">Mã giảm giá</span>
                      </div>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                          placeholder="Nhập mã..."
                          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all"
                        />
                        <button 
                          onClick={handleApplyPromo}
                          disabled={isApplyingPromo}
                          className="bg-slate-900 text-white px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 disabled:opacity-50"
                        >
                          {isApplyingPromo ? <Loader2 className="w-3 h-3 animate-spin" /> : 'ÁP DỤNG'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                <div className="pt-8 border-t border-slate-100">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-black text-slate-900 uppercase tracking-widest">Tổng thanh toán</span>
                    <span className="text-4xl font-black text-brand-600 tracking-tighter">{formatCurrency(totalPrice)}</span>
                  </div>
                  <p className="text-[10px] font-medium text-slate-400 text-right">Đã bao gồm VAT và các loại phí</p>
                </div>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="w-full bg-slate-900 text-white py-6 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200 flex items-center justify-center space-x-3"
                >
                  {isProcessing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      <span>THANH TOÁN NGAY</span>
                    </>
                  )}
                </button>
                <Link 
                  to="/search"
                  className="w-full flex items-center justify-center py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-brand-600 transition-all"
                >
                  TIẾP TỤC TÌM KIẾM
                </Link>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <div className="flex items-center space-x-3 text-slate-400">
                  <ShieldCheck className="w-5 h-5 text-brand-500" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Thanh toán an toàn bảo mật</span>
                </div>
              </div>
            </div>

            <div className="p-8 bg-slate-900 rounded-[3rem] text-white space-y-6 relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                  <Info className="w-6 h-6 text-brand-400" />
                </div>
                <h4 className="text-lg font-black tracking-tight leading-tight uppercase">Cần hỗ trợ?</h4>
                <p className="text-slate-400 text-[10px] font-medium leading-relaxed">Đội ngũ chăm sóc khách hàng của AirPass luôn sẵn sàng hỗ trợ bạn 24/7 qua hotline 1900 1234.</p>
              </div>
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-brand-500/10 rounded-full blur-3xl" />
            </div>
          </aside>
        </div>
      </div>

      {/* Success Modal */}
      <AnimatePresence>
        {showSuccessModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/profile');
              }}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[3rem] p-12 max-w-lg w-full text-center space-y-8 shadow-2xl"
            >
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <div className="space-y-4">
                <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tight">Đặt vé thành công!</h2>
                <p className="text-slate-500 font-medium leading-relaxed">
                  Cảm ơn bạn đã tin tưởng AirPass. Đơn hàng của bạn đã được tiếp nhận, vui lòng đợi Admin xác nhận trong giây lát.
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate('/profile');
                }}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200"
              >
                XEM LỊCH SỬ ĐẶT VÉ
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* QR Payment Modal */}
      <AnimatePresence>
        {showQRModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
              onClick={() => setShowQRModal(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white rounded-[3rem] p-10 max-w-2xl w-full shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setShowQRModal(false)}
                className="absolute top-8 right-8 p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-slate-400" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div className="space-y-2">
                    <span className="text-brand-600 font-black text-[10px] uppercase tracking-widest">Thanh toán an toàn</span>
                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight leading-none">Quét mã QR để <br />thanh toán</h3>
                  </div>

                  <div className="space-y-6">
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ngân hàng</span>
                        <span className="text-xs font-black text-slate-900 uppercase">Vietcombank</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Số tài khoản</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-black text-slate-900">1031385806</span>
                          <button onClick={() => { navigator.clipboard.writeText('1031385806'); toast.success('Đã sao chép STK'); }} className="text-brand-600">
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chủ tài khoản</span>
                        <span className="text-xs font-black text-slate-900 uppercase tracking-tight">AIRPASS VIETNAM</span>
                      </div>
                      <div className="pt-4 border-t border-slate-200 flex justify-between items-center">
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">Số tiền</span>
                        <span className="text-xl font-black text-brand-600 tracking-tighter">{formatCurrency(totalPrice)}</span>
                      </div>
                    </div>

                    <div className="p-4 bg-brand-50 rounded-xl border border-brand-100 flex items-start space-x-3">
                      <Info className="w-4 h-4 text-brand-600 mt-0.5" />
                      <div className="text-[10px] font-medium text-brand-900 leading-relaxed">
                        Vui lòng nhập đúng nội dung chuyển khoản: <span className="font-black uppercase tracking-tight">AIR {Math.random().toString(36).substring(7).toUpperCase()}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-center justify-center space-y-6">
                  <div className="p-6 bg-white rounded-[2rem] shadow-xl border border-slate-100 relative group">
                    <div className="absolute inset-0 bg-brand-600/5 rounded-[2rem] group-hover:bg-brand-600/10 transition-colors" />
                    <QRCodeSVG 
                      value={`00020101021138570010A00000072701270006970422011303899999990208QRIBFTTA520450005303704540${totalPrice}5802VN5917AIRPASS VIETNAM6005HANOI62110807AIRPAY16304`}
                      size={200}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                  <div className="text-center space-y-2">
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mã QR tự động tạo</div>
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Đang chờ thanh toán...</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={handleCheckout}
                    disabled={isProcessing}
                    className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-slate-200 flex items-center justify-center space-x-3"
                  >
                    {isProcessing ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>XÁC NHẬN ĐÃ CHUYỂN KHOẢN</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
