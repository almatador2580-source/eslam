
import React, { useState } from 'react';

interface AdminLoginProps {
  onLogin: (password: string) => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onCancel }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === '208573') {
      onLogin(password);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#070b14]/90 backdrop-blur-xl">
      <div className={`glass-premium w-full max-w-sm rounded-[3rem] p-10 shadow-[0_50px_100px_rgba(0,0,0,0.8)] border-white/5 transition-all ${error ? 'animate-bounce border-red-500/50' : ''}`}>
        <div className="text-center space-y-6 mb-10">
          <div className="w-20 h-20 gold-gradient rounded-3xl flex items-center justify-center mx-auto text-[#0f172a] shadow-[0_0_40px_rgba(212,175,55,0.2)]">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <div className="space-y-1">
            <h3 className="text-2xl font-black text-white">منطقة الإدارة</h3>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-[0.2em]">وصول للمصرح لهم فقط</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-2">
            <input
              type="password"
              autoFocus
              placeholder="••••••"
              className="w-full h-16 input-luxury rounded-2xl text-center text-3xl tracking-[0.6em] font-black text-white outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {error && <p className="text-red-500 text-[10px] text-center font-black uppercase tracking-widest mt-2">دخول مرفوض: مفتاح غير صحيح</p>}
          </div>
          
          <div className="flex flex-col gap-4">
            <button
              type="submit"
              className="w-full h-16 gold-gradient text-[#0f172a] rounded-2xl font-black text-lg shadow-xl shadow-amber-900/20 active:scale-95 transition-all"
            >
              تحقق ودخول
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="w-full h-12 text-slate-500 font-bold hover:text-white transition-colors"
            >
              العودة للرئيسية
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
