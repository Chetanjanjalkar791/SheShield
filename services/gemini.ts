import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found in process.env");
    throw new Error("API Key missing");
  }
  return new GoogleGenAI({ apiKey });
};

export const getSafetyAdvice = async (situation: string, locationStr: string): Promise<string> => {
  try {
    const ai = getAiClient();
    const prompt = `
      You are SheShield, a safety assistant for women.
      The user is currently at this location context: ${locationStr}.
      The user describes their situation as: "${situation}".
      
      Provide a concise, 3-step immediate safety plan. 
      Be calm, directive, and supportive. 
      Do not be verbose.
    `;

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Unable to generate advice. Please call emergency services immediately if you are in danger.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Network error. If you are in danger, find a public place and call emergency services.";
  }
};

export const analyzeSafetyRisk = async (locationData: string): Promise<{ riskLevel: string; advice: string }> => {
   try {
    const ai = getAiClient();
    const prompt = `
      Analyze the safety risk of walking alone in an area described as: "${locationData}".
      Return JSON with 'riskLevel' (Low, Medium, High) and 'advice' (short sentence).
    `;
    
    // Note: In a real app we'd use responseSchema, but keeping it robust for simple prompt here
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return JSON.parse(text);

  } catch (error) {
    return { riskLevel: "Unknown", advice: "Stay alert and trust your instincts." };
  }
}
