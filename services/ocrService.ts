
import { GoogleGenAI, Type } from "@google/genai";

export interface OCRResult {
  id: string | null;
  error: string | null;
}

export const extractIdFromImage = async (base64Image: string): Promise<OCRResult> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
            { text: "Extract the 14-digit Egyptian National ID from this image. Return it as a plain string of numbers." }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING, description: "The 14-digit National ID number" }
          },
          required: ["id"]
        },
        systemInstruction: "You are a specialized OCR system for Egyptian identity documents. Extract only the 14-digit National ID. If not found, return an empty string."
      }
    });

    let result;
    try {
      result = JSON.parse(response.text || '{}');
    } catch (e) {
      result = {};
    }
    
    const id = result.id?.replace(/\s/g, '');
    
    if (id && /^\d{14}$/.test(id)) {
      return { id, error: null };
    } else {
      return { id: null, error: 'لم يتم العثور على رقم قومي صحيح في الصورة.' };
    }
  } catch (err) {
    console.error("OCR Error:", err);
    return { id: null, error: 'حدث خطأ أثناء معالجة الصورة. يرجى التأكد من اتصال الإنترنت.' };
  }
};
