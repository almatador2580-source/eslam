
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SyncBadge } from './components/SyncBadge';
import { ResultView } from './components/ResultView';
import { CameraModal } from './components/CameraModal';
import { AdminLogin } from './components/AdminLogin';
import { AdminDashboard } from './components/AdminDashboard';
import { fetchLatestData, searchCertificate } from './services/mockExcelService';
import { extractIdFromImage } from './services/ocrService';
import { HealthCertificate } from './types';

const App: React.FC = () => {
  const [data, setData] = useState<HealthCertificate[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [result, setResult] = useState<HealthCertificate | undefined>(undefined);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const syncData = useCallback(async () => {
    setIsSyncing(true);
    try {
      const latestData = await fetchLatestData();
      setData(latestData);
      setLastSync(new Date());
      setSyncError(null);
    } catch (error: any) {
      setSyncError(error.message);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    syncData();
    const interval = setInterval(syncData, 30000);
    return () => clearInterval(interval);
  }, [syncData]);

  const performSearch = useCallback((query: string) => {
    const queryToUse = query.trim().replace(/\D/g, '');
    if (queryToUse.length !== 14) return;
    
    // منع تكرار البحث لنفس الرقم إذا كان معروضاً بالفعل
    if (queryToUse === lastQuery && hasSearched) return;

    const found = searchCertificate(data, queryToUse);
    setResult(found);
    setHasSearched(true);
    setLastQuery(queryToUse);
  }, [data, lastQuery, hasSearched]);

  // مراقب ذكي: يبحث تلقائياً عند 14 رقماً، ويمسح النتائج عند أي تغيير آخر
  useEffect(() => {
    if (searchQuery.length === 14) {
      performSearch(searchQuery);
    } else if (hasSearched) {
      // مسح النتائج فوراً إذا أصبح الرقم أقل من 14
      setResult(undefined);
      setHasSearched(false);
      setLastQuery('');
    }
  }, [searchQuery, performSearch, hasSearched]);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    performSearch(searchQuery);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOcrLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result?.toString().split(',')[1];
      if (base64) {
        const ocrResult = await extractIdFromImage(base64);
        if (ocrResult.id) {
          setSearchQuery(ocrResult.id);
          performSearch(ocrResult.id);
        } else {
          alert(ocrResult.error || 'تعذر استخراج الرقم من الصورة');
        }
      }
      setIsOcrLoading(false);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  if (isAdminMode) {
    return <AdminDashboard onLogout={() => setIsAdminMode(false)} />;
  }

  return (
    <div className="min-h-screen bg-[#070b14] flex flex-col font-['Cairo'] pb-20 overflow-x-hidden">
      {isOcrLoading && (
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-6">
          <div className="w-16 h-16 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black gold-text">جاري تحليل الصورة</h3>
            <p className="text-slate-400 font-bold">استخراج الرقم القومي عبر الذكاء الاصطناعي...</p>
          </div>
        </div>
      )}

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-[100] w-full pt-4 pb-4 px-6 bg-[#070b14]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="flex items-center gap-3 md:gap-4 flex-grow md:flex-grow-0">
              <div className="w-12 h-12 md:w-14 md:h-14 gold-gradient rounded-xl flex items-center justify-center text-[#0f172a] shadow-lg shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 md:h-8 md:w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="text-right">
                <h1 className="text-sm md:text-lg font-black text-white leading-tight">
                  البوابة الرقمية <span className="gold-text">للشهادات الصحية للعاملين بتداول الأغذية</span>
                </h1>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
            <SyncBadge lastSync={lastSync} isSyncing={isSyncing} error={syncError} />
            <button 
              onClick={() => setShowLogin(true)}
              className="w-11 h-11 glass-premium rounded-xl flex items-center justify-center text-[#d4af37] hover:bg-[#d4af37]/10 transition-all border border-[#d4af37]/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 mt-16 w-full flex-grow text-center relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-blue-600/10 blur-[120px] rounded-full pointer-events-none"></div>
        
        <div className="relative z-10 space-y-12">
          <div className="space-y-4">
            <h2 className="text-4xl md:text-6xl font-black text-white leading-tight">التحقق من <span className="gold-text">موثوقية</span> البيانات</h2>
            <p className="text-slate-400 max-w-xl mx-auto text-lg font-light leading-relaxed">
              يرجى إدخال الرقم القومي المكون من 14 رقماً أو استخدام الكاميرا / رفع صورة الشهادة للاستعلام.
            </p>
          </div>

          <div className="max-w-3xl mx-auto">
            <div className="glass-premium p-6 rounded-[2.5rem] shadow-2xl border-white/5">
              <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow group">
                  <input
                    type="text"
                    inputMode="numeric"
                    dir="ltr"
                    maxLength={14}
                    placeholder="أدخل الـ 14 رقماً..."
                    className="w-full h-16 px-4 md:px-28 rounded-2xl input-luxury text-white outline-none text-2xl font-black text-center font-mono tracking-[0.1em] transition-all placeholder:text-lg placeholder:font-sans placeholder:tracking-normal placeholder:opacity-30"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value.replace(/\D/g, ''))}
                  />
                  
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="رفع صورة"
                      className="w-10 h-10 flex items-center justify-center bg-white/5 text-slate-400 rounded-xl hover:bg-white/10 hover:text-[#d4af37] transition-all border border-white/10"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                      </svg>
                    </button>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleFileChange} 
                    />
                    <button
                      type="button"
                      onClick={() => setIsCameraOpen(true)}
                      title="كاميرا"
                      className="w-10 h-10 flex items-center justify-center bg-[#d4af37]/10 text-[#d4af37] rounded-xl hover:bg-[#d4af37]/20 transition-all border border-[#d4af37]/20"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812-1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <div className="flex gap-2 shrink-0">
                  <button
                    type="submit"
                    disabled={searchQuery.length !== 14}
                    className="flex-grow md:flex-grow-0 px-8 h-16 gold-gradient text-[#0f172a] font-black rounded-2xl shadow-xl shadow-amber-900/20 active:scale-95 transition-all disabled:opacity-30 disabled:grayscale whitespace-nowrap"
                  >
                    استعلام
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    title="تفريغ الحقل"
                    className="px-6 h-16 glass-premium border-white/10 text-slate-400 rounded-2xl font-bold hover:text-red-400 hover:bg-red-500/5 transition-all active:scale-95"
                  >
                    تفريغ
                  </button>
                </div>
              </form>
            </div>
          </div>

          <ResultView certificate={result} searched={hasSearched} query={lastQuery} />
        </div>
      </main>

      {/* Modern Footer */}
      <footer className="mt-20 py-12 px-6 border-t border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-6">
          <div className="space-y-2">
            <h3 className="text-xl font-black gold-text">معلومات عن البوابة الرقمية</h3>
            <p className="text-slate-300 font-bold leading-relaxed max-w-lg">
              تصميم وتنفيذ النظام بواسطة <span className="text-white">إسلام أشرف</span> - مفتش أغذية بإدارة فايد الصحية
            </p>
          </div>
          
          <div className="flex flex-col items-center gap-3">
            <span className="text-xs text-slate-500 font-black uppercase tracking-[0.2em]">للتواصل والاستفسار اضغط هنا</span>
            <a 
              href="https://wa.me/201098569259?text=can%20you%20help%20me%20eslam%20ashraf" 
              target="_blank"
              rel="noopener noreferrer"
              className="text-2xl font-black text-[#d4af37] font-mono tracking-wider hover:text-white transition-all transform hover:scale-105 flex items-center gap-2"
              dir="ltr"
            >
              01098569259
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
            </a>
          </div>

          <div className="pt-6 border-t border-white/5 w-full max-w-xs flex flex-col items-center gap-2">
            <div className="flex gap-2">
               <div className="w-1 h-1 rounded-full bg-[#d4af37]/30"></div>
               <div className="w-1 h-1 rounded-full bg-[#d4af37]"></div>
               <div className="w-1 h-1 rounded-full bg-[#d4af37]/30"></div>
            </div>
            <p className="text-slate-600 text-[9px] font-black uppercase tracking-[0.2em]">
               جميع الحقوق محفوظة © ٢٠٢٥ • نظام التوثيق الرقمي
            </p>
          </div>
        </div>
      </footer>

      <CameraModal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} onDetected={(val) => { setSearchQuery(val); performSearch(val); }} />
      {showLogin && <AdminLogin onLogin={() => { setShowLogin(false); setIsAdminMode(true); }} onCancel={() => setShowLogin(false)} />}
    </div>
  );
};

export default App;
