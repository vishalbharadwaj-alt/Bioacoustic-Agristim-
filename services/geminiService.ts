
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Creates a fresh instance of the Gemini API client.
 * Using a factory function ensures the most up-to-date API key is used.
 */
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Fast status updates using Gemini Flash Lite.
 * Ideal for low-latency dashboard summaries.
 */
export const getFastAgriInsights = async (metrics: any) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: `Quick summary of these metrics for a dashboard: Wind ${metrics.windSpeed}km/h, Humidity ${metrics.humidity}%, Network ${metrics.networkStatus.online}/${metrics.networkStatus.offline}. Current mode: Pest Repel.`,
      config: {
        systemInstruction: "Provide a very brief (max 15 words) status report for an agricultural dashboard. Focus on system health.",
      }
    });
    return response.text || "Systems operational. Bio-acoustic mesh active.";
  } catch (error) {
    console.error("Fast Insight Error:", error);
    return "Status: Optimal. Environmental monitoring active.";
  }
};

/**
 * AI-powered alert generation using Gemini Flash Lite.
 * Analyzes telemetry for anomalies.
 */
export const generateAnomalyAlerts = async (metrics: any, spectrum: any[]) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: 'gemini-flash-lite-latest',
      contents: `Analyze these agricultural telemetry points for immediate threats or anomalies:
      Metrics: Wind ${metrics.windSpeed}km/h, Humidity ${metrics.humidity}%, Network ${metrics.networkStatus?.online || 'active'}.
      Spectrum Peaks: ${spectrum.slice(0, 5).map(s => `${s.frequency}Hz:${Math.round(s.amplitude)}`).join(', ')}.
      
      If you see a concern (e.g. high wind > 18km/h, humidity < 40%, or unusual noise peaks > 50 amplitude), flag it.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hasAnomaly: { type: Type.BOOLEAN, description: "Whether an anomaly was detected" },
            title: { type: Type.STRING, description: "Short title of the anomaly" },
            message: { type: Type.STRING, description: "1-sentence description of the issue" },
            severity: { type: Type.STRING, description: "warning or critical" }
          },
          required: ["hasAnomaly", "title", "message", "severity"]
        }
      }
    });
    
    return JSON.parse(response.text || '{"hasAnomaly": false}');
  } catch (error) {
    console.error("Anomaly Alert Error:", error);
    return { hasAnomaly: false };
  }
};

/**
 * Search Grounding using Gemini 3 Flash.
 */
export const getPestTrends = async () => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "What are the latest agricultural pest threats and crop diseases reported in Assam, India for the 2024-2025 season?",
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const links: {uri: string, title: string}[] = [];
    response.candidates?.[0]?.groundingMetadata?.groundingChunks?.forEach((chunk: any) => {
      if (chunk.web) links.push({ uri: chunk.web.uri, title: chunk.web.title });
    });

    return { text: response.text || "No active threats found in recent reports.", links };
  } catch (error) {
    console.error("Search Grounding Error:", error);
    throw error;
  }
};

/**
 * Maps Grounding using Gemini 2.5 Flash.
 */
export const getNearbyResources = async (lat: number, lng: number) => {
  try {
    const ai = getAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-latest",
      contents: "Find the nearest agricultural testing laboratories, organic markets, and fertilizer stores near my location.",
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: { latitude: lat, longitude: lng }
          }
        }
      },
    });

    const links: {uri: string, title: string}[] = [];
    response.candidates?.[0]?.groundingMetadata?.groundingChunks?.forEach((chunk: any) => {
      if (chunk.maps) links.push({ uri: chunk.maps.uri, title: chunk.maps.title });
    });

    return { text: response.text || "Mapping local agricultural resources...", links };
  } catch (error) {
    console.error("Maps Grounding Error:", error);
    throw error;
  }
};

/**
 * Advanced Chat with Thinking using Gemini 3 Pro.
 */
export const createAgriChat = () => {
  const ai = getAI();
  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: "You are the GUenARK AI Assistant. You specialize in bio-acoustic agricultural tech and general agronomy. You use advanced reasoning to help farmers optimize their yields and pest defense systems. Keep responses helpful and technical yet accessible.",
      thinkingConfig: { thinkingBudget: 32768 }
    },
  });
};
