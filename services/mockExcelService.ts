
import { HealthCertificate } from '../types';

// الرابط الافتراضي المقدم من المستخدم
const DEFAULT_URL = 'https://script.google.com/macros/s/AKfycbxJ5dDirq10f5w14W4iQl7pExXj2jLaI8L5lT6GMi1Ln1zbc3PwmSSrH0l-CVboz9HF/exec';

let currentSheetUrl = localStorage.getItem('health_sheet_url') || DEFAULT_URL;

let mockDatabase: HealthCertificate[] = [
  {
    certificateNumber: "HC-2024-001",
    fullName: "أحمد محمد علي",
    nationalId: "29001011234567",
    issueDate: "2023-05-15",
    expiryDate: "2024-05-15",
    status: 'active'
  }
];

const parseCsv = (csvText: string): HealthCertificate[] => {
  const cleanText = csvText.replace(/^\uFEFF/, '').replace(/\r/g, '');
  const lines = cleanText.split('\n');
  if (lines.length < 1) return [];

  const results: HealthCertificate[] = [];
  
  // نحاول معالجة كل الأسطر بما فيها الأول (في حال عدم وجود رأس)
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    // معالجة CSV يدوية بسيطة تدعم الاقتباسات
    const columns: string[] = [];
    let currentColumn = '';
    let inQuotes = false;

    for (let charIndex = 0; charIndex < line.length; charIndex++) {
      const char = line[charIndex];
      if (char === '"') inQuotes = !inQuotes;
      else if (char === ',' && !inQuotes) {
        columns.push(currentColumn.trim());
        currentColumn = '';
      } else currentColumn += char;
    }
    columns.push(currentColumn.trim());

    const cleanCols = columns.map(c => c.replace(/^"(.*)"$/, '$1').trim());

    // البحث الذكي عن الرقم القومي في أي عمود
    let foundId = '';
    let idColIndex = -1;

    for (let j = 0; j < cleanCols.length; j++) {
      const potentialId = cleanCols[j].replace(/[^0-9]/g, '');
      if (potentialId.length === 14) {
        foundId = potentialId;
        idColIndex = j;
        break;
      }
    }

    // إذا وجدنا رقماً قومياً، نحاول استخراج باقي البيانات بناءً على التخمين أو الترتيب
    if (foundId) {
      // نفترض أن الاسم هو أطول نص غير رقمي موجود
      let name = 'غير معروف';
      let longestText = 0;
      cleanCols.forEach((col, idx) => {
        if (idx !== idColIndex && col.length > longestText && !/\d{5,}/.test(col)) {
          name = col;
          longestText = col.length;
        }
      });

      // البحث عن التواريخ (أي خلية تحتوي على شرطات أو سلاش)
      const dates = cleanCols.filter(col => /[\/-]/.test(col) && col.length >= 8);

      results.push({
        certificateNumber: cleanCols[0].length < 15 ? cleanCols[0] : 'N/A',
        fullName: name,
        nationalId: foundId,
        issueDate: dates[0] || 'N/A',
        expiryDate: dates[1] || dates[0] || 'N/A',
        status: dates[1] && new Date(dates[1]) > new Date() ? 'active' : 'expired'
      });
    }
  }
  return results;
};

export const fetchLatestData = async (): Promise<HealthCertificate[]> => {
  if (!currentSheetUrl) return [...mockDatabase];

  try {
    // جلب البيانات مع إضافة طابع زمني لمنع التخزين المؤقت (Cache)
    const urlWithCacheBuster = currentSheetUrl + (currentSheetUrl.includes('?') ? '&' : '?') + 't=' + Date.now();
    const response = await fetch(urlWithCacheBuster);

    if (!response.ok) throw new Error(`خطأ في السيرفر: ${response.status}`);
    
    const text = await response.text();
    
    if (text.includes('<!DOCTYPE') || text.includes('<html')) {
      throw new Error("الرابط الموفر خاطئ. يجب استخدام رابط الـ 'Web App' وليس رابط الشيت.");
    }

    const remoteData = parseCsv(text);
    
    if (remoteData.length > 0) return remoteData;
    
    throw new Error("لم يتم العثور على أي أرقام قومية (14 رقم) في الملف.");
  } catch (error: any) {
    console.error("Sync Error:", error.message);
    throw error;
  }
};

export const searchCertificate = (data: HealthCertificate[], query: string): HealthCertificate | undefined => {
  const normalizedQuery = query.trim().replace(/\D/g, '');
  return data.find(cert => cert.nationalId === normalizedQuery);
};

export const getSheetUrl = () => currentSheetUrl;

export const setSheetUrl = (url: string) => {
  currentSheetUrl = url.trim();
  localStorage.setItem('health_sheet_url', currentSheetUrl);
  return true;
};

export const getAllCertificates = () => [...mockDatabase];
export const addCertificate = (newCert: HealthCertificate) => { mockDatabase = [newCert, ...mockDatabase]; return true; };
export const deleteCertificate = (nationalId: string) => { mockDatabase = mockDatabase.filter(c => c.nationalId !== nationalId); return true; };
