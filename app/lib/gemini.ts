import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(
  process.env.NEXT_PUBLIC_GEMINI_API_KEY!
);

export const geminiModel = genAI.getGenerativeModel({ 
  model: "gemini-1.5-flash" 
});

export async function runGemini(prompt: string): Promise<string> {
  const result = await geminiModel.generateContent(prompt);
  const response = await result.response;
  return response.text();
}
