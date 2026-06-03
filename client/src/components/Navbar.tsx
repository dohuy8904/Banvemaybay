import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Plane, User, LogOut, ShoppingCart, Menu, X, ShieldCheck, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Tìm chuyến bay', path: '/search' },
    { name: 'Khuyến mãi', path: '/promotions' },
    { name: 'Về chúng tôi', path: '/about' },
  ];

  const isDark = location.pathname === '/';

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500 px-4 py-4 md:px-8 md:py-6",
      isScrolled ? "py-2 md:py-3" : ""
    )}>
      <div className={cn(
        "max-w-7xl mx-auto rounded-[2rem] transition-all duration-500 px-6 md:px-10",
        isScrolled 
          ? "glass shadow-2xl shadow-slate-200/50 py-3 md:py-4" 
          : cn("py-4 md:py-6", isDark ? "bg-transparent" : "glass shadow-sm")
      )}>
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className={cn(
              "p-2 rounded-xl transition-all duration-500 group-hover:rotate-12",
              isScrolled || !isDark ? "bg-brand-600 shadow-lg shadow-brand-100" : "bg-white/10 backdrop-blur-md"
            )}>
              <Plane className={cn("w-6 h-6", isScrolled || !isDark ? "text-white" : "text-brand-400")} />
            </div>
            <span className={cn(
              "text-2xl font-black tracking-tighter transition-colors duration-500",
              isScrolled || !isDark ? "text-slate-900" : "text-white"
            )}>AirPass</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-10">
            <div className="flex items-center space-x-8">
              {navLinks.map((link) => (
                <Link 
                  key={link.path}
                  to={link.path} 
                  className={cn(
                    "text-xs font-black uppercase tracking-[0.2em] transition-all hover:text-brand-500 relative group",
                    isScrolled || !isDark ? "text-slate-500" : "text-white/70"
                  )}
                >
                  {link.name}
                  <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-brand-500 transition-all group-hover:w-full" />
                </Link>
              ))}
            </div>

            <div className={cn("w-[1px] h-6 mx-2", isScrolled || !isDark ? "bg-slate-200" : "bg-white/10")} />

            {user ? (
              <div className="flex items-center space-x-6">
                <Link to="/cart" className="relative group">
                  <ShoppingCart className={cn(
                    "w-5 h-5 transition-colors",
                    isScrolled || !isDark ? "text-slate-600 group-hover:text-brand-600" : "text-white group-hover:text-brand-400"
                  )} />
                  {cartCount > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2 w-4 h-4 bg-brand-600 text-white text-[8px] font-black flex items-center justify-center rounded-full shadow-lg shadow-brand-100"
                    >
                      {cartCount}
                    </motion.span>
                  )}
                </Link>

                <div className="group relative">
                  <button className={cn(
                    "flex items-center space-x-3 px-4 py-2 rounded-2xl transition-all border",
                    isScrolled || !isDark 
                      ? "bg-slate-50 border-slate-100 hover:border-brand-200" 
                      : "bg-white/5 border-white/10 hover:bg-white/10"
                  )}>
                    <div className="w-8 h-8 bg-brand-100 rounded-xl flex items-center justify-center overflow-hidden">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-4 h-4 text-brand-600" />
                      )}
                    </div>
                    <span className={cn(
                      "text-xs font-black uppercase tracking-widest",
                      isScrolled || !isDark ? "text-slate-900" : "text-white"
                    )}>{user.name.split(' ')[0]}</span>
                    <ChevronDown className={cn(
                      "w-3 h-3 transition-transform group-hover:rotate-180",
                      isScrolled || !isDark ? "text-slate-400" : "text-white/40"
                    )} />
                  </button>

                  {/* Dropdown */}
                  <div className="absolute top-full right-0 mt-2 w-48 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                    <div className="glass rounded-2xl shadow-2xl border border-slate-100 overflow-hidden p-2">
                      <Link to="/profile" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-brand-600 transition-all">
                        <User className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">Tài khoản</span>
                      </Link>
                      {user.role === 'admin' && (
                        <Link to="/admin" className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-slate-50 text-slate-600 hover:text-brand-600 transition-all">
                          <ShieldCheck className="w-4 h-4" />
                          <span className="text-xs font-bold uppercase tracking-widest">Quản trị</span>
                        </Link>
                      )}
                      <div className="h-[1px] bg-slate-100 my-1" />
                      <button 
                        onClick={handleLogout}
                        className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all"
                      >
                        <LogOut className="w-4 h-4" />
                        <span className="text-xs font-bold uppercase tracking-widest">Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link 
                  to="/login" 
                  className={cn(
                    "text-xs font-black uppercase tracking-[0.2em] transition-all hover:text-brand-500",
                    isScrolled || !isDark ? "text-slate-500" : "text-white/70"
                  )}
                >Đăng nhập</Link>
                <Link 
                  to="/register" 
                  className="bg-brand-600 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-brand-700 shadow-xl shadow-brand-100 transition-all active:scale-95"
                >Đăng ký</Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className={cn(
              "md:hidden p-2 rounded-xl transition-colors",
              isScrolled || !isDark ? "bg-slate-50 text-slate-600" : "bg-white/10 text-white"
            )} 
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            className="md:hidden mt-4"
          >
            <div className="glass rounded-[2.5rem] shadow-2xl p-8 space-y-6">
              <div className="space-y-4">
                {navLinks.map((link) => (
                  <Link 
                    key={link.path}
                    to={link.path} 
                    className="block text-lg font-black text-slate-900 uppercase tracking-widest"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>
              <div className="h-[1px] bg-slate-100" />
              {user ? (
                <div className="space-y-4">
                  <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-2xl">
                    <div className="w-12 h-12 bg-brand-100 rounded-xl flex items-center justify-center overflow-hidden">
                      {user.avatar_url ? (
                        <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <User className="w-6 h-6 text-brand-600" />
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-black text-slate-900 uppercase tracking-widest">{user.name}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Thành viên</div>
                    </div>
                  </div>
                  <Link to="/profile" className="block text-lg font-black text-slate-900 uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Tài khoản</Link>
                  <Link to="/cart" className="block text-lg font-black text-slate-900 uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Giỏ hàng</Link>
                  <button onClick={handleLogout} className="block w-full text-left text-lg font-black text-red-500 uppercase tracking-widest">Đăng xuất</button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-4">
                  <Link to="/login" className="flex items-center justify-center py-4 rounded-2xl bg-slate-50 text-slate-900 font-black uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Đăng nhập</Link>
                  <Link to="/register" className="flex items-center justify-center py-4 rounded-2xl bg-brand-600 text-white font-black uppercase tracking-widest" onClick={() => setIsMenuOpen(false)}>Đăng ký</Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};
