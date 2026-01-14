
import React, { useState, useEffect } from 'react';
import { HealthCertificate } from '../types';
import { getAllCertificates, fetchLatestData, getSheetUrl, setSheetUrl } from '../services/mockExcelService';

interface AdminDashboardProps {
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [certs, setCerts] = useState<HealthCertificate[]>(getAllCertificates());
  const [url, setUrl] = useState(getSheetUrl());
  const [isSavingUrl, setIsSavingUrl] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(new Date());
  const [copyStatus, setCopyStatus] = useState(false);

  const appsScriptCode = `function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheets()[0];
  var data = sheet.getDataRange().getValues();
  var csv = "";
  for (var i = 0; i < data.length; i++) {
    var row = data[i].map(function(cell) {
      if (cell instanceof Date) {
        return '"' + Utilities.formatDate(cell, ss.getSpreadsheetTimeZone(), "yyyy-MM-dd") + '"';
      }
      return '"' + cell.toString().replace(/"/g, '""') + '"';
    });
    csv += row.join(",") + "\\n";
  }
  return ContentService.createTextOutput(csv).setMimeType(ContentService.MimeType.TEXT);
}`;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    setSyncError(null);
    try {
      const data = await fetchLatestData();
      setCerts(data);
      setLastUpdated(new Date());
    } catch (err: any) {
      setSyncError(err.message);
    } finally {
      if (!silent) setIsRefreshing(false);
    }
  };

  const handleSaveUrl = async () => {
    setIsSavingUrl(true);
    setSheetUrl(url);
    await loadData();
    setIsSavingUrl(false);
  };

  return (
    <div className="min-h-screen bg-[#070b14] text-white p-8 md:p-16" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row justify-between items-end gap-6">
          <div className="space-y-2">
             <h2 className="text-4xl font-black gold-text">لوحة التحكم <span className="text-white">السيادية</span></h2>
             <p className="text-slate-500 font-light tracking-[0.2em] uppercase text-xs">مركز التحكم الإداري • وصول متميز</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => loadData()}
              className="px-8 py-3 glass-premium border-[#d4af37]/20 text-[#d4af37] rounded-2xl font-black hover:bg-[#d4af37]/10 transition-all flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              تحديث قاعدة البيانات
            </button>
            <button onClick={onLogout} className="px-8 py-3 bg-red-950/20 text-red-500 border border-red-500/20 rounded-2xl font-black hover:bg-red-500/10 transition-all">خروج آمن</button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="glass-premium rounded-[3rem] p-10 border-white/5 shadow-2xl space-y-8">
               <div className="flex items-center gap-4 border-b border-white/5 pb-6">
                 <div className="w-12 h-12 gold-gradient rounded-xl flex items-center justify-center text-[#0f172a]">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                   </svg>
                 </div>
                 <h3 className="text-2xl font-black">إعدادات المزامنة السحابية</h3>
               </div>

               <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-slate-500 text-xs font-black uppercase tracking-widest mr-2">رابط تطبيق جوجل ويب (Apps Script URL)</label>
                    <input 
                      type="url" 
                      placeholder="https://script.google.com/macros/s/..."
                      className="w-full h-16 px-6 rounded-2xl input-luxury text-white font-mono text-sm outline-none"
                      dir="ltr"
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                    />
                  </div>
                  <button 
                    onClick={handleSaveUrl}
                    disabled={isSavingUrl}
                    className="w-full h-16 gold-gradient text-[#0f172a] font-black rounded-2xl shadow-xl shadow-amber-900/20 hover:brightness-110 transition-all disabled:opacity-50"
                  >
                    {isSavingUrl ? 'جاري التحقق من الاتصال...' : 'حفظ وتفعيل التزامن السحابي'}
                  </button>
                  {syncError && <p className="text-red-400 text-sm font-bold bg-red-500/10 p-4 rounded-xl border border-red-500/20">⚠️ {syncError}</p>}
               </div>
            </div>

            <div className="glass-premium rounded-[3rem] overflow-hidden border-white/5 shadow-2xl">
              <div className="p-8 border-b border-white/5 bg-white/5">
                <h3 className="text-xl font-black">السجلات النشطة حالياً <span className="text-[#d4af37] ml-2">({certs.length})</span></h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right">
                  <thead>
                    <tr className="bg-white/5 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                      <th className="p-6">الاسم الكامل</th>
                      <th className="p-6">الرقم القومي</th>
                      <th className="p-6 text-center">حالة الصلاحية</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {certs.map((cert, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                        <td className="p-6 font-bold">{cert.fullName}</td>
                        <td className="p-6 font-mono text-[#d4af37] font-bold">{cert.nationalId}</td>
                        <td className="p-6 text-center">
                          <span className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase ${new Date(cert.expiryDate) > new Date() ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
                            {new Date(cert.expiryDate) > new Date() ? 'نشط' : 'منتهي'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="space-y-8">
             <div className="glass-premium rounded-[2.5rem] p-8 border-white/5 space-y-6">
               <h4 className="text-[#d4af37] font-black uppercase tracking-widest text-xs">تعليمات ربط النظام</h4>
               <ul className="text-sm text-slate-400 space-y-6 leading-relaxed">
                 <li className="flex gap-4">
                   <span className="w-6 h-6 rounded-lg gold-gradient flex items-center justify-center text-[#0f172a] font-black text-[10px] shrink-0">١</span>
                   <span>قم بنسخ الكود البرمجي الموضح بالأسفل.</span>
                 </li>
                 <li className="flex gap-4">
                   <span className="w-6 h-6 rounded-lg gold-gradient flex items-center justify-center text-[#0f172a] font-black text-[10px] shrink-0">٢</span>
                   <span>في "جوجل شيت"، اذهب إلى App Script وقم بلصق الكود.</span>
                 </li>
                 <li className="flex gap-4">
                   <span className="w-6 h-6 rounded-lg gold-gradient flex items-center justify-center text-[#0f172a] font-black text-[10px] shrink-0">٣</span>
                   <span>اختر "Deploy" ثم "Web App" واضبط الوصول لـ "Anyone".</span>
                 </li>
               </ul>
             </div>

             <div className="glass-premium rounded-[2.5rem] p-8 border-white/5 space-y-4">
               <div className="flex justify-between items-center">
                 <h4 className="text-slate-400 font-black text-xs">كود الربط (Source)</h4>
                 <button 
                  onClick={() => { navigator.clipboard.writeText(appsScriptCode); setCopyStatus(true); setTimeout(()=>setCopyStatus(false), 2000); }}
                  className={`text-[10px] font-black px-4 py-1.5 rounded-lg transition-all ${copyStatus ? 'bg-green-500 text-white' : 'bg-white/10 text-[#d4af37] border border-[#d4af37]/30'}`}
                 >
                   {copyStatus ? 'تم النسخ' : 'نسخ الكود'}
                 </button>
               </div>
               <pre className="bg-black/40 p-4 rounded-2xl text-[10px] font-mono text-slate-500 overflow-x-auto max-h-48 border border-white/5">
                 {appsScriptCode}
               </pre>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
