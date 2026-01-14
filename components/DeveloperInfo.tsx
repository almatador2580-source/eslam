
import React, { useState, useEffect } from 'react';

export const DeveloperInfo: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsAnimating(true);
    } else if (shouldRender) {
      setIsAnimating(false);
      const timer = setTimeout(() => setShouldRender(false), 200); // Match animation duration
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const handleClose = () => setIsOpen(false);

  return (
    <div className="shrink-0">
      {/* Button placed inside the header flow */}
      <button
        onClick={() => setIsOpen(true)}
        className="px-4 h-11 glass-premium rounded-xl flex items-center gap-2 text-[#d4af37] border border-[#d4af37]/20 hover:bg-[#d4af37]/10 transition-all group shadow-lg"
        title="معلومات المطور"
      >
        <span className="text-xs font-black mb-0.5">معلومات</span>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      {/* Modal - Remains fixed to the viewport when open */}
      {shouldRender && (
        <div 
          className={`fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/70 backdrop-blur-md ${isAnimating ? 'animate-backdrop-in' : 'animate-backdrop-out'}`}
          onClick={handleClose}
        >
          <div 
            className={`glass-premium w-full max-w-sm rounded-[2.5rem] p-8 border-white/10 shadow-2xl relative text-center ${isAnimating ? 'animate-modal-in' : 'animate-modal-out'}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={handleClose}
              className="absolute top-6 left-6 text-slate-500 hover:text-white transition-colors p-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="w-20 h-20 gold-gradient rounded-3xl flex items-center justify-center mx-auto mb-6 text-[#0f172a] shadow-lg shadow-amber-900/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>

            <h3 className="text-xl font-black gold-text mb-4">معلومات المطور والمنفذ</h3>
            
            <div className="space-y-4 text-slate-200">
              <p className="text-lg leading-relaxed font-bold">
                تم تصميم البوابة الرقمية والنظام بواسطة <span className="text-white">إسلام أشرف</span>
              </p>
              <p className="text-sm text-slate-400">
                مفتش أغذية بإدارة فايد الصحية
              </p>
              
              <div className="pt-6 border-t border-white/5">
                <p className="text-xs text-slate-500 font-black uppercase tracking-widest mb-2">للتواصل المباشر عبر واتساب اضغط هنا</p>
                <a 
                  href="https://wa.me/201098569259?text=can%20you%20help%20me%20eslam%20ashraf" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-2xl font-black text-[#d4af37] font-mono tracking-wider hover:text-white transition-colors flex items-center justify-center gap-2"
                  dir="ltr"
                >
                  01098569259
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                </a>
              </div>
            </div>

            <div className="mt-8 flex justify-center gap-2">
               <div className="w-1.5 h-1.5 rounded-full bg-[#d4af37]/40"></div>
               <div className="w-1.5 h-1.5 rounded-full bg-[#d4af37]"></div>
               <div className="w-1.5 h-1.5 rounded-full bg-[#d4af37]/40"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
