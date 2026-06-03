import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Clock,
  ArrowRight,
  Zap,
  Plane,
  MapPin,
  Ticket,
  Copy,
  CheckCircle2
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { fetchApi } from '../utils/api';
import { formatCurrency } from '../lib/utils';
import { toast } from 'sonner';

export const PromotionsPage = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);

  // PROMOTIONS FROM BACKEND
  const [promotions, setPromotions] = useState<any[]>([]);

  // HOT DEALS
  const [hotDeals, setHotDeals] = useState<any[]>([]);

  // USED PROMO IDS
  const [usedPromos, setUsedPromos] = useState<string[]>([]);

  // =========================
  // LOAD DATA
  // =========================
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [
          promotionsData,
          hotDealsData,
          usedPromoData
        ] = await Promise.all([
          fetchApi('/api/promotions'),
          fetchApi('/api/flights/hot-deals'),
          fetchApi('/api/promotions/my-used')
        ]);

        setPromotions(
          Array.isArray(promotionsData)
            ? promotionsData
            : []
        );

        setHotDeals(
          Array.isArray(hotDealsData)
            ? hotDealsData
            : []
        );

        setUsedPromos(
          Array.isArray(usedPromoData)
            ? usedPromoData
            : []
        );

      } catch (error) {
        console.error(error);
        toast.error('Không thể tải dữ liệu khuyến mãi');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // =========================
  // USE PROMO
  // =========================
  const handleUsePromo = async (promo: any) => {
    try {
      // CHECK USED
      if (usedPromos.includes(promo._id)) {
        toast.error('Bạn đã sử dụng mã này rồi');
        return;
      }

      // COPY CODE
      await navigator.clipboard.writeText(
        promo.code
      );

      toast.success(
        `Đã sao chép mã ${promo.code}`
      );

      navigate('/search', {
        state: {
          promoCode: promo.code
        }
      });

    } catch (error) {
      console.error(error);
      toast.error('Không thể sử dụng mã');
    }
  };

  return (
    <div className="pt-32 pb-20 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto px-4">

        {/* ========================= */}
        {/* HEADER */}
        {/* ========================= */}
        <div className="text-center space-y-6 mb-20">

          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]"
          >
            ƯU ĐÃI ĐẶC QUYỀN
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-7xl font-black text-slate-900 tracking-tight"
          >
            KHUYẾN MÃI
            <br />
            <span className="text-brand-600">
              HOT NHẤT
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 max-w-2xl mx-auto font-medium"
          >
            Khám phá các mã giảm giá và
            ưu đãi độc quyền dành cho
            khách hàng AirPass.
          </motion.p>
        </div>

        {/* ========================= */}
        {/* PROMOTIONS */}
        {/* ========================= */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[450px] rounded-[2rem] bg-white animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {promotions.map((promo, i) => {
              const used = usedPromos.includes(
                promo._id
              );

              return (
                <motion.div
                  key={promo._id}
                  initial={{
                    opacity: 0,
                    y: 20
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0
                  }}
                  viewport={{ once: true }}
                  transition={{
                    delay: i * 0.1
                  }}
                  className="group bg-white rounded-[2.5rem] overflow-hidden shadow-xl border border-slate-100 hover:shadow-2xl transition-all"
                >

                  {/* TOP */}
                  <div className="relative h-52 bg-gradient-to-br from-brand-500 to-brand-700 p-8 overflow-hidden">

                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full blur-3xl" />

                    <div className="relative z-10 flex justify-between items-start">

                      <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
                        <Ticket className="w-7 h-7 text-white" />
                      </div>

                      <div className="bg-white/10 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">
                        HOT DEAL
                      </div>
                    </div>

                    <div className="relative z-10 mt-10">
                      <div className="text-white/70 text-[10px] uppercase tracking-widest font-black mb-2">
                        Mã khuyến mãi
                      </div>

                      <div className="text-4xl font-black text-white tracking-tight">
                        {promo.code}
                      </div>
                    </div>
                  </div>

                  {/* BODY */}
                  <div className="p-8 space-y-6">

                    <div>
                      <h3 className="text-2xl font-black text-slate-900 leading-tight">
                        Giảm{' '}
                        {promo.discount_percent}%
                      </h3>

                      <p className="text-slate-500 mt-3 text-sm leading-relaxed">
                        Áp dụng cho các chuyến bay
                        nội địa và quốc tế tại
                        AirPass.
                      </p>
                    </div>

                    {/* INFO */}
                    <div className="space-y-4">

                      <div className="flex items-center justify-between">

                        <div className="flex items-center space-x-2 text-slate-500">
                          <Clock className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">
                            Hết hạn
                          </span>
                        </div>

                        <span className="text-sm font-black text-slate-900">
                          {new Date(
                            promo.expiry_date
                          ).toLocaleDateString('vi-VN')}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">

                        <div className="flex items-center space-x-2 text-slate-500">
                          <CheckCircle2 className="w-4 h-4" />

                          <span className="text-xs font-bold uppercase tracking-widest">
                            Trạng thái
                          </span>
                        </div>

                        <span
                          className={`text-xs font-black uppercase tracking-widest ${
                            used
                              ? 'text-red-500'
                              : 'text-green-500'
                          }`}
                        >
                          {used
                            ? 'Đã sử dụng'
                            : 'Có thể dùng'}
                        </span>
                      </div>
                    </div>

                    {/* BUTTON */}
                    <button
                      disabled={used}
                      onClick={() =>
                        handleUsePromo(promo)
                      }
                      className={`w-full py-5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all flex items-center justify-center space-x-3 ${
                        used
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'bg-slate-900 text-white hover:bg-brand-600 active:scale-95'
                      }`}
                    >
                      <Copy className="w-4 h-4" />

                      <span>
                        {used
                          ? 'Đã sử dụng'
                          : 'Sử dụng ngay'}
                      </span>

                      {!used && (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* ========================= */}
        {/* HOT DEALS */}
        {/* ========================= */}
        <div className="mt-32">

          <div className="flex items-center justify-between mb-12">

            <div>
              <div className="flex items-center space-x-3 text-brand-600 mb-3">
                <Zap className="w-5 h-5 fill-current" />

                <span className="text-xs font-black uppercase tracking-[0.3em]">
                  Vé giá rẻ
                </span>
              </div>

              <h2 className="text-4xl font-black text-slate-900 tracking-tight">
                CHUYẾN BAY HOT
              </h2>
            </div>

            <button
              onClick={() =>
                navigate('/search')
              }
              className="px-8 py-4 bg-white border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all"
            >
              Xem tất cả
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {hotDeals.map((flight, i) => (
              <motion.div
                key={flight._id}
                initial={{
                  opacity: 0,
                  y: 20
                }}
                whileInView={{
                  opacity: 1,
                  y: 0
                }}
                viewport={{ once: true }}
                transition={{
                  delay: i * 0.1
                }}
                onClick={() =>
                  navigate(`/booking/${flight._id}`)
                }
                className="group bg-white p-8 rounded-[2.5rem] shadow-xl hover:shadow-2xl transition-all border border-slate-100 cursor-pointer"
              >

                <div className="flex justify-between items-start mb-8">

                  <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center group-hover:bg-brand-600 transition-all">
                    <Plane className="w-7 h-7 text-brand-600 group-hover:text-white" />
                  </div>

                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-widest text-slate-400 font-black mb-1">
                      Giá từ
                    </div>

                    <div className="text-2xl font-black text-brand-600">
                      {formatCurrency(
                        flight.price_economy
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between">

                  <div>
                    <div className="text-2xl font-black text-slate-900">
                      {flight.origin_code}
                    </div>

                    <div className="text-xs text-slate-500 uppercase">
                      {flight.origin}
                    </div>
                  </div>

                  <ArrowRight className="w-5 h-5 text-slate-300" />

                  <div className="text-right">
                    <div className="text-2xl font-black text-slate-900">
                      {flight.destination_code}
                    </div>

                    <div className="text-xs text-slate-500 uppercase">
                      {flight.destination}
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">

                  <div className="flex items-center space-x-2 text-slate-500">
                    <MapPin className="w-4 h-4" />

                    <span className="text-xs font-bold uppercase tracking-widest">
                      {flight.airline_name}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-brand-600">
                    <span className="text-xs font-black uppercase tracking-widest">
                      Đặt ngay
                    </span>

                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const cn = (...classes: any[]) =>
  classes.filter(Boolean).join(' ');