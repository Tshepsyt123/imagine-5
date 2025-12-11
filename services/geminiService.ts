import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SentimentResult } from "../types";

const apiKey = process.env.API_KEY;

// Define the response schema for structured output
const sentimentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    overallSentiment: {
      type: Type.STRING,
      enum: ['Positive', 'Negative', 'Neutral', 'Mixed'],
      description: "The overall sentiment classification of the text."
    },
    sentimentScore: {
      type: Type.NUMBER,
      description: "A score between -1.0 (highly negative) and 1.0 (highly positive). 0 is neutral."
    },
    emotions: {
      type: Type.OBJECT,
      description: "Scores for individual emotions between 0.0 and 1.0.",
      properties: {
        joy: { type: Type.NUMBER },
        anger: { type: Type.NUMBER },
        sadness: { type: Type.NUMBER },
        fear: { type: Type.NUMBER },
        surprise: { type: Type.NUMBER },
        neutral: { type: Type.NUMBER }
      },
      required: ["joy", "anger", "sadness", "fear", "surprise", "neutral"]
    },
    keyTopics: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of 3-5 key topics, entities, or keywords identified in the text."
    },
    actionableInsight: {
      type: Type.STRING,
      description: "A brief, actionable recommendation or insight based on the sentiment (e.g., 'Address customer support concern immediately')."
    },
    summary: {
      type: Type.STRING,
      description: "A concise 1-2 sentence summary of the analyzed text."
    },
    detectedLanguage: {
      type: Type.STRING,
      description: "The detected language of the text (e.g., English, Spanish)."
    }
  },
  required: ["overallSentiment", "sentimentScore", "emotions", "keyTopics", "actionableInsight", "summary"]
};

export const analyzeSentiment = async (text: string): Promise<SentimentResult> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Analyze the sentiment of the following text strictly. Provide a precise sentiment score and emotional breakdown.\n\nText: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: sentimentSchema,
        temperature: 0.1, // Low temperature for consistent analysis
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response received from Gemini.");
    }

    const data = JSON.parse(resultText) as SentimentResult;
    return data;
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    throw error;
  }
};
