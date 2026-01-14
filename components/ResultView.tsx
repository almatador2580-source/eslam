
import React from 'react';
import { HealthCertificate } from '../types';

interface ResultViewProps {
  certificate?: HealthCertificate;
  searched: boolean;
  query: string;
}

export const ResultView: React.FC<ResultViewProps> = ({ certificate, searched, query }) => {
  if (!searched) return null;

  if (!certificate) {
    return (
      <div className="mt-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="glass-premium border-red-500/30 rounded-[3rem] p-12 text-center max-w-2xl mx-auto shadow-[0_0_60px_rgba(239,68,68,0.1)]">
          <div className="w-24 h-24 bg-red-500/10 rounded-full flex items-center justify-center text-red-500 mx-auto mb-6 border border-red-500/20">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-white mb-4">تنبيه: سجل غير مدرج بالنظام</h2>
          <div className="space-y-4">
            <p className="text-red-400 text-xl font-black leading-relaxed">
              الشهادة غير مسجلة في قواعد البيانات (قد تكون مزيفة)
            </p>
            <p className="text-slate-400 text-lg font-light max-w-md mx-auto">
              لم يتم العثور على بيانات للرقم القومي: <span className="text-white font-mono font-bold tracking-wider">{query}</span>
            </p>
          </div>
          <div className="mt-8 py-3 px-6 bg-red-500/10 text-red-500 inline-block rounded-xl border border-red-500/20 text-xs font-black uppercase tracking-widest">
            تحذير: هوية غير معتمدة
          </div>
        </div>
      </div>
    );
  }

  const isExpired = new Date(certificate.expiryDate) < new Date();

  return (
    <div className="mt-12 animate-in fade-in zoom-in duration-700 max-w-3xl mx-auto">
      <div className="bg-[#111827] border-[3px] border-[#d4af37]/30 rounded-[3rem] shadow-[0_40px_100px_rgba(0,0,0,0.6)] overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#d4af37]/5 blur-[80px] pointer-events-none"></div>
        
        <div className={`py-8 px-10 flex justify-between items-center border-b border-[#d4af37]/10 ${isExpired ? 'bg-amber-900/20' : 'bg-green-900/10'}`}>
          <div className="flex items-center gap-4">
             <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isExpired ? 'bg-amber-500/20 text-amber-500' : 'bg-green-500/20 text-green-500'}`}>
               <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
               </svg>
             </div>
             <h2 className="text-xl font-black text-white">شهادة صحية معتمدة وموثقة</h2>
          </div>
          <div className={`px-5 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${isExpired ? 'border-amber-500/50 text-amber-500' : 'border-green-500/50 text-green-500'}`}>
            {isExpired ? 'منتهية الصلاحية' : 'موثقة ونشطة'}
          </div>
        </div>
        
        <div className="p-12 text-right space-y-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-12 gap-x-16">
            <div className="space-y-2">
              <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">الاسم الكامل لصاحب الشهادة</p>
              <p className="text-2xl font-black text-white">{certificate.fullName}</p>
            </div>
            
            <div className="space-y-2">
              <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">رقم البطاقة الشخصية</p>
              <p className="text-2xl font-black text-[#d4af37] font-mono tracking-tighter">{certificate.nationalId}</p>
            </div>

            <div className="space-y-2">
              <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">رقم الملف / الشهادة</p>
              <p className="text-xl font-bold text-slate-300 font-mono">{certificate.certificateNumber}</p>
            </div>

            <div className="space-y-2">
              <p className="text-slate-500 text-[10px] uppercase font-black tracking-widest">حالة التسجيل بالنظام</p>
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full ${isExpired ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]'}`}></span>
                <span className="text-lg font-bold text-white">{isExpired ? 'تحتاج إلى تجديد فوراً' : 'سارية ومعتمدة'}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 pt-10 border-t border-white/5">
            <div className="p-6 glass-premium rounded-3xl border-white/5 space-y-1">
              <p className="text-slate-500 text-[9px] uppercase font-black tracking-widest">تاريخ الإصدار</p>
              <p className="text-lg font-bold text-white">{certificate.issueDate}</p>
            </div>
            <div className={`p-6 glass-premium rounded-3xl border-white/5 space-y-1 ${isExpired ? 'bg-red-500/5' : ''}`}>
              <p className="text-slate-500 text-[9px] uppercase font-black tracking-widest">تاريخ الانتهاء</p>
              <p className={`text-lg font-bold ${isExpired ? 'text-red-400' : 'text-white'}`}>{certificate.expiryDate}</p>
            </div>
          </div>
          
          <div className="flex justify-center pt-4">
            <div className="w-24 h-24 border border-[#d4af37]/20 rounded-2xl p-2 opacity-30 grayscale brightness-150">
               <div className="w-full h-full bg-gradient-to-br from-[#d4af37]/20 to-transparent rounded-lg flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-[#d4af37]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                 </svg>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
