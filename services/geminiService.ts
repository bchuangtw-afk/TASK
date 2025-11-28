import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Uses Gemini to break down a complex task into actionable subtasks.
 * @param taskText The main task description
 * @returns An array of string subtasks
 */
export const breakDownTaskWithGemini = async (taskText: string): Promise<string[]> => {
  try {
    const model = "gemini-2.5-flash";
    
    const response = await ai.models.generateContent({
      model: model,
      contents: `Break down the following task into 3 to 5 concise, actionable sub-steps: "${taskText}". Return only the steps as a JSON array of strings. Keep them short.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return [];
    
    const subtasks = JSON.parse(jsonText);
    return Array.isArray(subtasks) ? subtasks : [];
  } catch (error) {
    console.error("Error breaking down task with Gemini:", error);
    // Return empty array on failure so the app doesn't crash
    return [];
  }
};