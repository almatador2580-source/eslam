
import React from 'react';

interface SyncBadgeProps {
  lastSync: Date | null;
  isSyncing: boolean;
  error?: string | null;
}

export const SyncBadge: React.FC<SyncBadgeProps> = ({ lastSync, isSyncing, error }) => {
  return (
    <div className={`flex items-center gap-3 px-5 py-2.5 rounded-2xl border transition-all duration-500 ${error ? 'border-red-500/30 bg-red-500/5' : 'border-white/10 glass-premium shadow-lg'}`}>
      <div className="relative">
        <div className={`w-2.5 h-2.5 rounded-full ${isSyncing ? 'bg-[#d4af37] animate-ping' : error ? 'bg-red-500' : 'bg-green-500'}`}></div>
        {isSyncing && <div className="absolute inset-0 w-2.5 h-2.5 rounded-full bg-[#d4af37]"></div>}
      </div>
      <div className="flex flex-col text-right">
        <span className={`text-[10px] font-black uppercase tracking-widest ${error ? 'text-red-400' : 'text-[#d4af37]'}`}>
          {isSyncing ? 'جاري المزامنة' : error ? 'فشل التحديث' : 'بيانات مباشرة'}
        </span>
        <span className="text-[11px] text-slate-400 font-bold">
          {error ? 'يرجى مراجعة الربط' : lastSync ? `آخر تحديث: ${lastSync.toLocaleTimeString('ar-EG')}` : 'جاري الاتصال...'}
        </span>
      </div>
    </div>
  );
};
