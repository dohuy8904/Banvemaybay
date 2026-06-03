import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, Calendar, Users, Plane, Shield, Clock, Heart, ArrowRight, Star, TrendingUp, Globe, ChevronRight, ShieldCheck, Tag, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import { fetchApi } from '../utils/api';

export const HomePage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    date: '',
    passengers: '1'
  });

 const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();

  if (!searchParams.origin.trim() || !searchParams.destination.trim()) {
    alert('Vui lòng nhập điểm đi và điểm đến');
    return;
  }

  const params = new URLSearchParams({
    origin: searchParams.origin.trim(),
    destination: searchParams.destination.trim(),
    date: searchParams.date,
    passengers: searchParams.passengers
  });

  navigate(`/search?${params.toString()}`);
};

  const [reviews, setReviews] = useState<any[]>([]);

  useEffect(() => {
  const loadReviews = async () => {
    try {
      const data = await fetchApi('/api/reviews');

      if (Array.isArray(data) && data.length > 0) {
        setReviews(data);
      } else {
        setFallback();
      }
    } catch (error) {
      console.error('Failed to load reviews:', error);
      setFallback();
    }
  };

  const setFallback = () => {
    setReviews([
      {
        user_name: 'Hoàng Anh',
        user_avatar: 'https://picsum.photos/seed/user1/100/100',
        comment: 'Dịch vụ rất tốt',
        rating: 5
      },
      {
        user_name: 'Minh Thư',
        user_avatar: 'https://picsum.photos/seed/user2/100/100',
        comment: 'Giao diện đẹp',
        rating: 5
      },
      {
        user_name: 'Quốc Bảo',
        user_avatar: 'https://picsum.photos/seed/user3/100/100',
        comment: 'Giá hợp lý',
        rating: 5
      }
    ]);
  };

  loadReviews();
}, []);

  const popularDestinations = [
    { name: 'Hà Nội', image: 'https://picsum.photos/seed/hanoi/800/1000', price: '1.200.000₫', rating: 4.9, desc: 'Thủ đô ngàn năm văn hiến' },
    { name: 'Đà Nẵng', image: 'https://picsum.photos/seed/danang/800/1000', price: '850.000₫', rating: 4.8, desc: 'Thành phố của những cây cầu' },
    { name: 'Phú Quốc', image: 'https://picsum.photos/seed/phuquoc/800/1000', price: '1.500.000₫', rating: 4.9, desc: 'Đảo ngọc thiên đường' },
    { name: 'Đà Lạt', image: 'https://picsum.photos/seed/dalat/800/1000', price: '950.000₫', rating: 4.7, desc: 'Thành phố ngàn hoa' },
  ];

  return (
    <div className="space-y-0 pb-0">
      {/* Hero Section - Recipe 4: Dark Luxury */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-slate-950">
        <div className="absolute inset-0 z-0">
          <motion.img 
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            transition={{ duration: 10, repeat: Infinity, repeatType: 'reverse' }}
            src="https://picsum.photos/seed/luxury-travel/1920/1080" 
            alt="Hero" 
            className="w-full h-full object-cover opacity-40"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-transparent to-slate-950" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center space-y-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
            className="space-y-8"
          >
            <span className="inline-block px-6 py-2 glass-dark rounded-full text-brand-400 font-bold text-xs uppercase tracking-[0.3em]">
              Premium Domestic Travel Experience
            </span>
            <h1 className="text-6xl md:text-9xl font-serif italic text-white tracking-tighter leading-[0.85] text-balance">
              Hành trình <br />
              <span className="not-italic font-sans font-black text-transparent bg-clip-text bg-gradient-to-r from-brand-400 to-cyan-300">NỘI ĐỊA</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto font-light leading-relaxed tracking-wide">
              Khám phá vẻ đẹp Việt Nam với sự sang trọng và tiện nghi bậc nhất. AirPass mang đến cho bạn những chuyến bay nội địa đẳng cấp và trải nghiệm tuyệt vời.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
              <button 
                onClick={() => navigate('/search')}
                className="w-full sm:w-auto bg-brand-500 text-white px-12 py-6 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-brand-600 transition-all active:scale-95 shadow-2xl shadow-brand-900/40 flex items-center justify-center space-x-3"
              >
                <span>Bắt đầu hành trình</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button 
                onClick={() => navigate('/promotions')}
                className="w-full sm:w-auto glass-dark text-white px-12 py-6 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-white hover:text-slate-950 transition-all active:scale-95 flex items-center justify-center space-x-3"
              >
                <Zap className="w-4 h-4 text-brand-400" />
                <span>Săn vé giá rẻ</span>
              </button>
            </div>
          </motion.div>

          {/* Search Bar - Recipe 8: Clean Utility */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="glass p-2 rounded-[2.5rem] shadow-2xl max-w-5xl mx-auto"
          >
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-2 bg-white rounded-[2.2rem] p-4">
              <div className="group relative px-6 py-4 rounded-2xl hover:bg-slate-50 transition-colors">
                <label className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  <MapPin className="w-3 h-3 text-brand-500" />
                  <span>Điểm đi</span>
                </label>
                <input 
                  type="text" 
                  placeholder="Hà Nội (HAN)"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 font-bold text-slate-900 placeholder:text-slate-300"
                  value={searchParams.origin}
                  onChange={(e) => setSearchParams({...searchParams, origin: e.target.value})}
                />
                <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-brand-500 scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left" />
              </div>

              <div className="group relative px-6 py-4 rounded-2xl hover:bg-slate-50 transition-colors border-l border-slate-100">
                <label className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  <MapPin className="w-3 h-3 text-brand-500" />
                  <span>Điểm đến</span>
                </label>
                <input 
                  type="text" 
                  placeholder="Sài Gòn (SGN)"
                  className="w-full bg-transparent border-none p-0 focus:ring-0 font-bold text-slate-900 placeholder:text-slate-300"
                  value={searchParams.destination}
                  onChange={(e) => setSearchParams({...searchParams, destination: e.target.value})}
                />
                <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-brand-500 scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left" />
              </div>

              <div className="group relative px-6 py-4 rounded-2xl hover:bg-slate-50 transition-colors border-l border-slate-100">
                <label className="flex items-center space-x-2 text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                  <Calendar className="w-3 h-3 text-brand-500" />
                  <span>Ngày đi</span>
                </label>
                <input 
                  type="date" 
                  className="w-full bg-transparent border-none p-0 focus:ring-0 font-bold text-slate-900"
                  value={searchParams.date}
                  onChange={(e) => setSearchParams({...searchParams, date: e.target.value})}
                />
                <div className="absolute bottom-0 left-6 right-6 h-[2px] bg-brand-500 scale-x-0 group-focus-within:scale-x-100 transition-transform origin-left" />
              </div>

              <div className="flex items-center pl-2">
                <button 
                  type="submit"
                  className="w-full h-full bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-brand-600 transition-all active:scale-95 flex items-center justify-center space-x-3 shadow-lg shadow-slate-200"
                >
                  <Search className="w-4 h-4" />
                  <span className="tracking-widest">TÌM CHUYẾN BAY</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-2"
        >
          <span className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Scroll</span>
          <div className="w-[1px] h-12 bg-gradient-to-b from-white/40 to-transparent" />
        </motion.div>
      </section>

      {/* Popular Destinations - Recipe 6: Warm Organic / Cultural */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 space-y-20">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8">
            <div className="space-y-6 max-w-2xl">
              <span className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]">Điểm đến hàng đầu</span>
              <h2 className="text-5xl md:text-7xl font-serif italic text-slate-900 tracking-tight leading-none">
                Những hành trình <br />
                <span className="not-italic font-sans font-black">ĐÁNG NHỚ NHẤT</span>
              </h2>
            </div>
            <Link to="/search" className="group flex items-center space-x-4 text-slate-900 font-bold">
              <span className="text-sm uppercase tracking-widest">Khám phá tất cả</span>
              <div className="w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center group-hover:bg-slate-900 group-hover:text-white transition-all">
                <ArrowRight className="w-5 h-5" />
              </div>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {popularDestinations.map((dest, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                onClick={() => navigate(`/search?destination=${encodeURIComponent(dest.name)}`)}
                className="group relative h-[550px] rounded-[2.5rem] overflow-hidden shadow-2xl cursor-pointer"
              >
                <img 
                  src={dest.image} 
                  alt={dest.name} 
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80" />
                
                <div className="absolute top-8 right-8">
                  <div className="glass-dark px-3 py-1 rounded-full flex items-center space-x-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                    <span className="text-white text-[10px] font-bold">{dest.rating}</span>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 w-full p-10 space-y-6">
                  <div className="space-y-2">
                    <h3 className="text-4xl font-serif italic text-white tracking-tight">{dest.name}</h3>
                    <p className="text-slate-300 text-sm font-medium">{dest.desc}</p>
                  </div>
                  <div className="flex justify-between items-center pt-6 border-t border-white/10">
                    <div className="flex flex-col">
                      <span className="text-white/40 text-[10px] font-black uppercase tracking-widest">Giá từ</span>
                      <span className="text-2xl font-black text-brand-400">{dest.price}</span>
                    </div>
                    <div className="bg-white text-slate-900 w-12 h-12 rounded-2xl flex items-center justify-center group-hover:bg-brand-500 group-hover:text-white transition-all active:scale-95">
                      <ChevronRight className="w-6 h-6" />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Promotions Section */}
      <section id="promotions" className="py-32 bg-brand-600 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-brand-700/50 skew-x-12 translate-x-32" />
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="space-y-10">
              <div className="space-y-6">
                <span className="text-white font-black text-xs uppercase tracking-[0.3em]">Ưu đãi giới hạn</span>
                <h2 className="text-5xl md:text-7xl font-serif italic text-white tracking-tight leading-none">
                  Săn vé ngay <br />
                  <span className="not-italic font-sans font-black">GIẢM ĐẾN 25%</span>
                </h2>
                <p className="text-brand-100 font-medium text-lg leading-relaxed max-w-lg">
                  Đừng bỏ lỡ cơ hội khám phá những vùng đất mới với mức giá ưu đãi chưa từng có. Chỉ áp dụng cho các chuyến bay trong tháng này.
                </p>
              </div>
              <div className="flex flex-wrap gap-4">
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl space-y-2">
                  <div className="text-3xl font-black text-white">AIR25</div>
                  <div className="text-[10px] font-black text-brand-200 uppercase tracking-widest">Mã giảm giá 25%</div>
                </div>
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-3xl space-y-2">
                  <div className="text-3xl font-black text-white">FLYFREE</div>
                  <div className="text-[10px] font-black text-brand-200 uppercase tracking-widest">Miễn phí hành lý</div>
                </div>
              </div>
              <Link 
                to="/promotions"
                className="inline-flex items-center space-x-4 bg-white text-brand-600 px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all active:scale-95 shadow-2xl shadow-brand-900/20"
              >
                <span>XEM TẤT CẢ ƯU ĐÃI</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="relative">
              <motion.div 
                animate={{ y: [0, -20, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="relative z-10 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white/10"
              >
                <img 
                  src="https://picsum.photos/seed/promo/800/1000" 
                  alt="Promotion" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
              <div className="absolute -top-10 -right-10 w-64 h-64 bg-brand-400/20 rounded-full blur-3xl" />
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about" className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative order-2 lg:order-1"
            >
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-6 pt-12">
                  <div className="aspect-[3/4] rounded-[3rem] overflow-hidden shadow-2xl">
                    <img src="https://picsum.photos/seed/about1/600/800" alt="About 1" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
                    <img src="https://picsum.photos/seed/about2/600/600" alt="About 2" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                </div>
                <div className="space-y-6">
                  <div className="aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
                    <img src="https://picsum.photos/seed/about3/600/600" alt="About 3" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="aspect-[3/4] rounded-[3rem] overflow-hidden shadow-2xl">
                    <img src="https://picsum.photos/seed/about4/600/800" alt="About 4" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                </div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-brand-600 rounded-full flex items-center justify-center text-white shadow-2xl border-8 border-white">
                <Plane className="w-12 h-12" />
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-10 order-1 lg:order-2"
            >
              <div className="space-y-6">
                <span className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]">Về chúng tôi</span>
                <h2 className="text-5xl md:text-6xl font-serif italic text-slate-900 leading-tight">
                  Hành trình của bạn <br />
                  <span className="not-italic font-sans font-black">BẮT ĐẦU TỪ ĐÂY</span>
                </h2>
                <p className="text-slate-500 text-xl font-medium leading-relaxed">
                  AirPass là nền tảng đặt vé máy bay hàng đầu, cam kết mang lại trải nghiệm du lịch mượt mà, an toàn và tiết kiệm nhất cho mọi hành khách.
                </p>
              </div>

              <div className="space-y-8">
                <div className="flex items-start space-x-6">
                  <div className="w-14 h-14 bg-brand-50 rounded-2xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-7 h-7 text-brand-600" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Tin cậy & Bảo mật</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">Chúng tôi bảo vệ thông tin và giao dịch của bạn với công nghệ mã hóa tiên tiến nhất.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-6">
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                    <MapPin className="w-7 h-7 text-blue-600" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight">Mạng lưới nội địa rộng khắp</h3>
                    <p className="text-slate-500 font-medium leading-relaxed">Kết nối mọi miền Tổ quốc với các hãng hàng không hàng đầu Việt Nam.</p>
                  </div>
                </div>
              </div>

              <Link 
                to="/about"
                className="inline-flex items-center space-x-4 bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95 group"
              >
                <span>Tìm hiểu thêm</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials - Recipe 12: Luxury / Prestige */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4 space-y-20">
          <div className="text-center space-y-6">
            <span className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]">Cảm nhận khách hàng</span>
            <h2 className="text-5xl md:text-7xl font-serif italic text-slate-900 tracking-tight">
              Những lời <br />
              <span className="not-italic font-sans font-black">CHIA SẺ TỪ TÂM</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {reviews.map((t, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass p-12 rounded-[3rem] space-y-8 border border-slate-100 hover:shadow-2xl hover:shadow-slate-200 transition-all"
              >
                <div className="flex items-center space-x-4">
                  <img src={t.user_avatar || 'https://picsum.photos/seed/user/100/100'} alt={t.user_name} className="w-16 h-16 rounded-2xl object-cover border-2 border-brand-100" />
                  <div>
                    <div className="text-lg font-black text-slate-900 tracking-tight">{t.user_name}</div>
                    <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t.role || 'Hành khách'}</div>
                  </div>
                </div>
                <p className="text-slate-500 font-medium italic leading-relaxed">"{t.comment || t.text}"</p>
                <div className="flex space-x-1">
                  {Array.from({ length: t.rating || 5 }).map((_, j) => (
                    <Star key={j} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partners - Recipe 1: Technical Dashboard feel for grid */}
      <section className="py-20 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap justify-center items-center gap-16 md:gap-32 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
            {['Vietnam Airlines', 'Vietjet Air', 'Bamboo Airways', 'Vietravel Airlines'].map((p, i) => (
              <span 
                key={i} 
                onClick={() => navigate(`/search?airline=${encodeURIComponent(p)}`)}
                className="text-xl font-black text-slate-900 uppercase tracking-tighter cursor-pointer hover:text-brand-600 transition-colors"
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features - Recipe 3: Hardware / Specialist Tool feel for icons */}
      <section className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              { icon: Shield, title: 'An toàn tuyệt đối', desc: 'Hệ thống bảo mật đa tầng, đảm bảo mọi giao dịch và thông tin cá nhân của bạn luôn được bảo vệ an toàn nhất.' },
              { icon: Clock, title: 'Hỗ trợ 24/7', desc: 'Đội ngũ chuyên gia luôn sẵn sàng đồng hành cùng bạn trên mọi hành trình, giải quyết mọi vấn đề ngay lập tức.' },
              { icon: Heart, title: 'Trải nghiệm cá nhân', desc: 'Chúng tôi thấu hiểu nhu cầu của từng khách hàng để mang đến những gợi ý và dịch vụ phù hợp nhất.' }
            ].map((feature, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                onClick={() => navigate('/about')}
                className="space-y-8 text-center md:text-left cursor-pointer group/feature"
              >
                <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto md:mx-0 border border-slate-100 relative group">
                  <div className="absolute inset-0 bg-brand-500 rounded-3xl scale-0 group-hover:scale-100 transition-transform duration-500" />
                  <feature.icon className="w-10 h-10 text-brand-600 relative z-10 group-hover:text-white transition-colors duration-500" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase group-hover/feature:text-brand-600 transition-colors">{feature.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{feature.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats - Recipe 1: Technical Dashboard */}
      <section className="py-32 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div className="grid grid-cols-12 h-full">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="border-r border-white h-full" />
            ))}
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-16">
            {[
              { label: 'Khách hàng tin dùng', value: '1.2M+', icon: Users },
              { label: 'Chuyến bay mỗi năm', value: '85K+', icon: Plane },
              { label: 'Điểm đến nội địa', value: '50+', icon: MapPin },
              { label: 'Tỉ lệ hài lòng', value: '99.8%', icon: Star }
            ].map((stat, i) => (
              <div key={i} className="space-y-6 text-center">
                <div className="text-brand-400 font-mono text-xs uppercase tracking-[0.4em] mb-4">{stat.label}</div>
                <div className="text-6xl font-black text-white tracking-tighter tabular-nums">{stat.value}</div>
                <div className="w-12 h-[1px] bg-brand-500 mx-auto" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter - Recipe 11: Split Layout */}
      <section className="max-w-7xl mx-auto px-4 py-32">
        <div className="bg-slate-950 rounded-[4rem] overflow-hidden flex flex-col lg:flex-row">
          <div className="lg:w-1/2 p-16 md:p-24 space-y-10">
            <div className="space-y-6">
              <span className="text-brand-400 font-black text-xs uppercase tracking-[0.3em]">Bản tin đặc quyền</span>
              <h2 className="text-5xl md:text-7xl font-serif italic text-white tracking-tight leading-none">
                Nhận những <br />
                <span className="not-italic font-sans font-black">ƯU ĐÃI RIÊNG BIỆT</span>
              </h2>
              <p className="text-slate-400 font-medium text-lg leading-relaxed">
                Đăng ký để trở thành thành viên ưu tú và nhận thông tin về các chuyến bay giá tốt nhất cùng những đặc quyền chỉ dành riêng cho bạn.
              </p>
            </div>

            <form 
              className="flex flex-col sm:flex-row gap-4"
              onSubmit={(e) => {
                e.preventDefault();
                import('sonner').then(({ toast }) => {
                  toast.success('Đăng ký bản tin thành công! Cảm ơn bạn.');
                });
              }}
            >
              <input 
                type="email" 
                required
                placeholder="Địa chỉ email của bạn"
                className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:ring-2 focus:ring-brand-500 transition-all font-bold placeholder:text-slate-600"
              />
              <button 
                type="submit"
                className="bg-brand-500 text-white px-10 py-5 rounded-2xl font-black hover:bg-brand-600 transition-all active:scale-95 shadow-xl shadow-brand-900/20"
              >
                ĐĂNG KÝ
              </button>
            </form>
          </div>
          <div className="lg:w-1/2 relative h-[400px] lg:h-auto">
            <img 
              src="https://picsum.photos/seed/newsletter/1000/1000" 
              alt="Newsletter" 
              className="absolute inset-0 w-full h-full object-cover grayscale opacity-60"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 to-transparent" />
          </div>
        </div>
      </section>
    </div>
  );
};
