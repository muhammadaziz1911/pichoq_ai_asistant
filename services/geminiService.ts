import { GoogleGenAI, Type } from "@google/genai";
import { ChatMessage, Sender, GeoLocation, GroundingChunk } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are a helpful shopping assistant for users in Uzbekistan, specifically tailored for finding tools, knives (like Diekensen), and butcher equipment.
You speak Uzbek fluently.
Your goal is to help the user identify products from images, find prices, and locate sellers (both online and physical stores in Namangan or Tashkent).

When the user provides an image:
1. Identify the brand and type of product (e.g., Diekensen knives).
2. Use the 'googleSearch' tool to find current prices in UZS (Uzbek Soums) or USD.
3. Use the 'googleMaps' tool to find 'butcher supply', 'kitchenware', or 'bazaar' locations in Namangan or nearby.

Always structure your response in clear Markdown.
If you find specific stores, list them clearly.
`;

export const generateResponse = async (
  history: ChatMessage[],
  newMessage: string,
  base64Image?: string,
  location?: GeoLocation
): Promise<{ text: string; groundingChunks: GroundingChunk[] }> => {
  try {
    const model = "gemini-2.5-flash"; // Using Flash for best Tool performance (Search + Maps)

    // Construct the contents history
    // We only take the last few turns to save context window and complexity, 
    // but Gemini 2.5 has a large context so we can pass more.
    // However, for stateless 'generateContent', we construct the full prompt structure.
    
    // Simplification for this demo: We will treat it as a single turn with history context injected if needed, 
    // or use `generateContent` with the latest message + image. 
    // For a true chat with images, multi-turn with images can be tricky with tools in one go, 
    // so we will construct a single rich prompt for the immediate request.

    const parts: any[] = [];

    // Add context from previous messages (simplified text context)
    const contextStr = history
      .slice(-4) // Last 4 messages
      .map((msg) => `${msg.sender === Sender.USER ? "User" : "Assistant"}: ${msg.text}`)
      .join("\n");

    if (contextStr) {
       parts.push({ text: `Context from previous conversation:\n${contextStr}\n\nCurrent Request:` });
    }

    if (base64Image) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image,
        },
      });
    }

    parts.push({ text: newMessage });

    // Configure Tools
    const tools: any[] = [
      { googleSearch: {} },
      { googleMaps: {} }
    ];

    const toolConfig: any = {};
    
    // Add location context if available
    if (location) {
      toolConfig.retrievalConfig = {
        latLng: {
          latitude: location.latitude,
          longitude: location.longitude,
        },
      };
    } else {
        // Default to Namangan, Uzbekistan if no location provided to bias the search
        toolConfig.retrievalConfig = {
            latLng: {
              latitude: 40.9983,
              longitude: 71.6726,
            },
          };
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        role: "user",
        parts: parts,
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: tools,
        toolConfig: toolConfig,
      },
    });

    const generatedText = response.text || "Uzr, ma'lumot topa olmadim."; // Fallback text
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      text: generatedText,
      groundingChunks: chunks as GroundingChunk[],
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Xatolik yuz berdi. Iltimos qayta urinib ko'ring.");
  }
};