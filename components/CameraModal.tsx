
import React, { useRef, useState, useEffect } from 'react';
import { extractIdFromImage } from '../services/ocrService';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDetected: (value: string) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onDetected }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      startCamera();
      setCapturedImage(null);
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen]);

  const startCamera = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError('تعذر الوصول إلى الكاميرا. يرجى التأكد من منح الإذن وتفعيل الكاميرا.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const captureAndAnalyze = async () => {
    if (!videoRef.current || !canvasRef.current || isAnalyzing) return;

    setIsAnalyzing(true);
    setError(null);

    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    // Capture at natural video dimensions for best quality
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCapturedImage(dataUrl);
    const base64Image = dataUrl.split(',')[1];

    const result = await extractIdFromImage(base64Image);
    
    if (result.id) {
      stopCamera();
      onDetected(result.id);
      onClose();
    } else {
      setCapturedImage(null);
      setError(result.error || 'فشل التعرف على الرقم القومي. حاول تقريب الكاميرا أو تحسين الإضاءة.');
    }
    setIsAnalyzing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#070b14]/95 backdrop-blur-xl" dir="rtl">
      <div className="glass-premium w-full max-w-xl rounded-[2.5rem] overflow-hidden shadow-2xl border-white/10 animate-in zoom-in duration-300">
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/5">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 gold-gradient rounded-lg flex items-center justify-center text-[#0f172a]">
               <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812-1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
               </svg>
            </div>
            <h3 className="text-xl font-black text-white">الماسح الضوئي المتقدم</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-all text-slate-400 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="relative aspect-[4/3] bg-black overflow-hidden group">
          {capturedImage ? (
            <img src={capturedImage} className="w-full h-full object-cover" alt="Captured" />
          ) : (
            <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          )}
          
          <canvas ref={canvasRef} className="hidden" />
          
          {/* Overlay Guide - The Bounding Box */}
          {!isAnalyzing && !capturedImage && (
            <div className="absolute inset-0 flex items-center justify-center">
              {/* Semi-transparent surroundings */}
              <div className="absolute inset-0 bg-black/50"></div>
              
              {/* The "Hole" in the middle */}
              <div className="relative w-[85%] h-[55%] bg-transparent rounded-2xl shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] border-2 border-white/20">
                
                {/* Corner Accents */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#d4af37] rounded-tl-xl"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#d4af37] rounded-tr-xl"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#d4af37] rounded-bl-xl"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#d4af37] rounded-br-xl"></div>

                {/* Animated Scan Line - Constrained to box */}
                <div className="absolute inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#d4af37] to-transparent shadow-[0_0_15px_#d4af37] animate-[scan_2.5s_ease-in-out_infinite]"></div>
                
                {/* ID Card Shadow Placeholder */}
                <div className="absolute inset-4 border border-white/5 rounded-lg flex items-center justify-center opacity-20">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={0.5} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                   </svg>
                </div>
              </div>
            </div>
          )}

          {isAnalyzing && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-white gap-6 backdrop-blur-sm">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-[#d4af37]/30 rounded-full"></div>
                <div className="absolute inset-0 w-20 h-20 border-4 border-[#d4af37] border-t-transparent rounded-full animate-spin"></div>
              </div>
              <div className="text-center">
                <p className="font-black text-xl gold-text mb-1">جاري استخراج البيانات</p>
                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">تحليل الذكاء الاصطناعي...</p>
              </div>
            </div>
          )}
        </div>

        <div className="p-8 space-y-6 bg-black/20">
          {error && (
            <div className="flex items-center gap-3 p-4 bg-red-500/10 text-red-400 rounded-2xl text-xs font-bold border border-red-500/20 animate-in slide-in-from-top-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}
          
          <div className="flex flex-col gap-4">
            <button 
              onClick={captureAndAnalyze}
              disabled={isAnalyzing || !!capturedImage}
              className="w-full py-5 gold-gradient text-[#0f172a] rounded-[1.25rem] font-black text-lg shadow-xl shadow-amber-900/20 active:scale-[0.98] transition-all disabled:opacity-30 disabled:grayscale"
            >
              {isAnalyzing ? 'جاري الاستخراج...' : 'التقاط الصورة الآن'}
            </button>
            <button
              onClick={onClose}
              className="w-full py-3 text-slate-500 font-bold hover:text-white transition-all text-sm"
            >
              إلغاء العملية
            </button>
          </div>
          
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-1">
               <div className="w-1 h-1 rounded-full bg-[#d4af37]"></div>
               <div className="w-4 h-1 rounded-full bg-[#d4af37]"></div>
               <div className="w-1 h-1 rounded-full bg-[#d4af37]"></div>
            </div>
            <p className="text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest leading-relaxed">
              ضع البطاقة الشخصية داخل الإطار الذهبي<br/>تأكد من وضوح الأرقام ووجود إضاءة كافية
            </p>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes scan {
          0%, 100% { top: 10%; opacity: 0.2; }
          50% { top: 90%; opacity: 1; }
        }
      `}</style>
    </div>
  );
};
