
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY || "";

export const getUrlContext = async (url: string): Promise<{ title: string; text: string }> => {
  if (!API_KEY) {
    // If no API key, we fallback to just using the URL string itself
    return { title: "URL", text: url };
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Identify this website or URL: ${url}. Provide a very short, clean title (max 20 chars) and a short summary (max 50 chars). If it's a plain URL, just return it cleanly.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING }
          },
          required: ["title", "summary"]
        }
      }
    });

    const data = JSON.parse(response.text || "{}");
    return {
      title: data.title || "FlipLink",
      text: data.summary || url
    };
  } catch (error) {
    console.error("Gemini service error:", error);
    return { title: "FlipLink", text: url };
  }
};
