import React from 'react';
import { Plane, Mail, Phone, MapPin } from 'lucide-react';
import { FaFacebookF, FaTwitter, FaInstagram } from 'react-icons/fa';
import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="bg-blue-600 p-2 rounded-xl group-hover:rotate-12 transition-transform duration-300">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-black tracking-tighter text-white">AirPass</span>
            </Link>
            <p className="text-gray-400 font-medium leading-relaxed">
              Trải nghiệm đặt vé máy bay nhanh chóng, an toàn và tiết kiệm nhất cùng AirPass. Chúng tôi cam kết mang lại dịch vụ tốt nhất cho hành trình của bạn.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-colors">
                <FaFacebookF className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-colors">
                <FaTwitter className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 bg-gray-800 rounded-xl flex items-center justify-center hover:bg-blue-600 transition-colors">
                <FaInstagram className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-blue-400 uppercase tracking-widest">Liên kết nhanh</h4>
            <ul className="space-y-4 font-bold text-gray-400">
              <li><Link to="/search" className="hover:text-white transition-colors">Tìm chuyến bay</Link></li>
              <li><Link to="/promotions" className="hover:text-white transition-colors">Khuyến mãi</Link></li>
              <li><Link to="/about" className="hover:text-white transition-colors">Về chúng tôi</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Liên hệ</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-blue-400 uppercase tracking-widest">Hỗ trợ khách hàng</h4>
            <ul className="space-y-4 font-bold text-gray-400">
              <li><Link to="/faq" className="hover:text-white transition-colors">Câu hỏi thường gặp</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Điều khoản dịch vụ</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition-colors">Chính sách bảo mật</Link></li>
              <li><Link to="/refund" className="hover:text-white transition-colors">Chính sách hoàn tiền</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6 text-blue-400 uppercase tracking-widest">Liên hệ</h4>
            <ul className="space-y-4 font-bold text-gray-400">
              <li className="flex items-start space-x-3">
                <MapPin className="w-5 h-5 text-blue-600 shrink-0" />
                <span>Hai Bà Trưng, Hà Nội</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-5 h-5 text-blue-600 shrink-0" />
                <span>+84 973 039 645</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-blue-600 shrink-0" />
                <span>support@airpass.vn</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-10 border-t border-gray-800 text-center">
          <p className="text-gray-500 font-bold text-sm">
            © {new Date().getFullYear()} AirPass. All rights reserved. Designed with Do Quang Huy for travelers.
          </p>
        </div>
      </div>
    </footer>
  );
};