import { GoogleGenAI, Type } from "@google/genai";
import { GeminiAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeImage = async (base64Data: string, mimeType: string): Promise<GeminiAnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
          },
          {
            text: `Analyze this image and return a JSON object with the following fields:
            - title: A creative short title for the artwork.
            - tags: An array of 5-7 relevant tags (strings).
            - description: A concise description of the image content.
            - style: The artistic style (e.g., Cyberpunk, Oil Painting, Anime).`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            description: { type: Type.STRING },
            style: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as GeminiAnalysisResult;
  } catch (error) {
    console.error("Error analyzing image:", error);
    throw new Error("Failed to analyze image with Gemini.");
  }
};

export const generateArtPrompt = async (originalPrompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-3-flash-preview',
            contents: `Act as an expert prompt engineer for Stable Diffusion and Midjourney. 
            Remix and improve the following prompt to make it more detailed and artistic. 
            Return ONLY the new prompt text.
            
            Original Prompt: "${originalPrompt}"`
        });
        return response.text || originalPrompt;
    } catch (error) {
        console.error("Error remixing prompt:", error);
        return originalPrompt;
    }
}

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image',
            contents: {
                parts: [{ text: prompt }]
            },
            config: {
              // Note: Gemini 2.5 Flash Image generates images via generateContent when prompted to do so
              // Ideally one uses Imagen, but instructions say use this by default.
              // If the model refuses to generate (since 2.5 flash image is primarily vision),
              // we might need to rely on the fallback or specific trigger words.
              // However, following strict instruction:
            }
        });

        // The response might contain an image part
        for (const part of response.candidates?.[0]?.content?.parts || []) {
             if (part.inlineData && part.inlineData.data) {
                 return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
             }
        }
        
        // If no image part, maybe it returned text refusing?
        if (response.text) {
             console.warn("Model returned text instead of image:", response.text);
             throw new Error("Model returned text instead of image");
        }
        
        throw new Error("No image data found in response");

    } catch (e) {
        console.error("Generation failed", e);
        throw e;
    }
}
