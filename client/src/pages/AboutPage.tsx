import React from 'react';
import { motion } from 'motion/react';
import { Plane, ShieldCheck, Clock, Users, Award, MapPin, Heart, Zap } from 'lucide-react';

export const AboutPage = () => {
  const stats = [
    { label: 'Hành khách hài lòng', value: '1.2M+', icon: Users },
    { label: 'Chuyến bay mỗi ngày', value: '500+', icon: Plane },
    { label: 'Điểm đến nội địa', value: '50+', icon: MapPin },
    { label: 'Giải thưởng dịch vụ', value: '25+', icon: Award },
  ];

  const values = [
    {
      title: 'Khách hàng là trọng tâm',
      desc: 'Mọi quyết định của chúng tôi đều bắt đầu từ lợi ích và sự hài lòng của khách hàng.',
      icon: Heart,
      color: 'bg-rose-500'
    },
    {
      title: 'Công nghệ tiên tiến',
      desc: 'Áp dụng những giải pháp công nghệ mới nhất để mang lại trải nghiệm đặt vé mượt mà.',
      icon: Zap,
      color: 'bg-amber-500'
    },
    {
      title: 'Minh bạch & Tin cậy',
      desc: 'Cam kết giá vé thật, không phí ẩn, bảo mật thông tin tuyệt đối cho người dùng.',
      icon: ShieldCheck,
      color: 'bg-brand-600'
    }
  ];

  return (
    <div className="pt-32 pb-20 bg-white">
      <div className="max-w-7xl mx-auto px-4">
        {/* Hero Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-40">
          <div className="space-y-10">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-brand-600 font-black text-xs uppercase tracking-[0.3em]"
            >
              Về chúng tôi
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-6xl md:text-8xl font-serif italic text-slate-900 tracking-tight leading-none"
            >
              Kết nối <br />
              <span className="not-italic font-sans font-black">MỌI HÀNH TRÌNH</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-slate-500 text-xl font-medium leading-relaxed"
            >
              AirPass không chỉ là một nền tảng đặt vé máy bay. Chúng tôi là người bạn đồng hành tin cậy, giúp bạn khám phá Việt Nam một cách dễ dàng, an toàn và tiết kiệm nhất.
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center space-x-6"
            >
              <button className="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-600 transition-all active:scale-95">
                KHÁM PHÁ NGAY
              </button>
              <div className="flex -space-x-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="w-12 h-12 rounded-full border-4 border-white overflow-hidden">
                    <img src={`https://i.pravatar.cc/150?u=${i}`} alt="User" referrerPolicy="no-referrer" />
                  </div>
                ))}
                <div className="w-12 h-12 rounded-full border-4 border-white bg-brand-100 flex items-center justify-center text-[10px] font-black text-brand-600">
                  +1.2M
                </div>
              </div>
            </motion.div>
          </div>
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-[4rem] overflow-hidden shadow-2xl">
              <img 
                src="https://picsum.photos/seed/travel/1200/1500" 
                alt="Travel" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-10 -left-10 glass p-10 rounded-[3rem] shadow-2xl border border-white/20 max-w-xs space-y-4">
              <div className="w-12 h-12 bg-brand-600 rounded-2xl flex items-center justify-center text-white">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Dịch vụ xuất sắc 2025</h3>
              <p className="text-slate-500 text-sm font-medium">Bình chọn bởi Hiệp hội Du lịch Việt Nam cho nền tảng đặt vé tốt nhất.</p>
            </div>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-40">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-slate-50 p-10 rounded-[2.5rem] border border-slate-100 space-y-4"
            >
              <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                <stat.icon className="w-6 h-6 text-brand-600" />
              </div>
              <div className="space-y-1">
                <div className="text-4xl font-black text-slate-900 tracking-tight">{stat.value}</div>
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Our Story */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center mb-40">
          <motion.div 
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="order-2 lg:order-1"
          >
            <div className="aspect-square rounded-[4rem] overflow-hidden shadow-2xl">
              <img 
                src="https://picsum.photos/seed/office/1000/1000" 
                alt="Our Team" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
          </motion.div>
          <div className="space-y-10 order-1 lg:order-2">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-serif italic text-slate-900 leading-tight">
                Câu chuyện <br />
                <span className="not-italic font-sans font-black">CỦA CHÚNG TÔI</span>
              </h2>
              <div className="w-20 h-2 bg-brand-600 rounded-full" />
            </div>
            <div className="space-y-6 text-slate-500 font-medium leading-relaxed text-lg">
              <p>
                Bắt đầu từ năm 2020 với một đội ngũ nhỏ đam mê du lịch và công nghệ, AirPass ra đời với sứ mệnh đơn giản hóa việc đặt vé máy bay cho người Việt.
              </p>
              <p>
                Chúng tôi nhận thấy rằng việc tìm kiếm và so sánh giá vé thường mất nhiều thời gian và gây bối rối. AirPass được xây dựng để giải quyết vấn đề đó bằng cách cung cấp một giao diện trực quan, minh bạch và thông minh.
              </p>
              <p>
                Đến nay, AirPass đã trở thành một trong những nền tảng hàng đầu, phục vụ hàng triệu hành khách mỗi năm và không ngừng đổi mới để mang lại giá trị tốt nhất.
              </p>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="text-center space-y-20">
          <div className="space-y-6">
            <h2 className="text-4xl md:text-5xl font-serif italic text-slate-900 leading-tight">
              Giá trị <br />
              <span className="not-italic font-sans font-black">CỐT LÕI</span>
            </h2>
            <p className="text-slate-500 max-w-2xl mx-auto font-medium">
              Những nguyên tắc định hướng cho mọi hành động và dịch vụ của chúng tôi tại AirPass.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {values.map((value, i) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-slate-50 p-12 rounded-[3rem] border border-slate-100 space-y-8 text-left group hover:bg-white hover:shadow-2xl transition-all"
              >
                <div className={cn("w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform", value.color)}>
                  <value.icon className="w-8 h-8" />
                </div>
                <div className="space-y-4">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">{value.title}</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{value.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');
