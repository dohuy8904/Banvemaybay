import React from 'react';
import { Wrench, LogIn } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MaintenancePage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 text-white p-4">
      <div className="max-w-md w-full text-center space-y-8">
        <div className="flex justify-center">
          <div className="p-6 bg-blue-600/20 rounded-full animate-pulse">
            <Wrench className="w-16 h-16 text-blue-500" />
          </div>
        </div>
        
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">Hệ thống đang bảo trì</h1>
          <p className="text-slate-400 text-lg">
            Chúng tôi đang nâng cấp hệ thống để mang lại trải nghiệm tốt hơn. 
            Vui lòng quay lại sau ít phút.
          </p>
        </div>
        
        <div className="pt-8 border-t border-slate-800 flex flex-col items-center gap-4">
          <p className="text-slate-500 text-sm">
            Cảm ơn bạn đã kiên nhẫn.
          </p>
          
          <Link 
            to="/login" 
            className="flex items-center gap-2 text-slate-600 hover:text-blue-400 text-xs transition-colors"
          >
            <LogIn className="w-3 h-3" />
            Quản trị viên đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
};
