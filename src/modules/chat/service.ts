import type { GeminiResponse, GuideResponse } from "./model.js";
let windowStart = Date.now();
let calls = 0;
export class GuideUnavailable extends Error {}
export async function answerGuide(message: string): Promise<GuideResponse> {
  if (Date.now() - windowStart > 60000) {
    windowStart = Date.now();
    calls = 0;
  }
  if (++calls > 30 || !process.env.GEMINI_API_KEY) throw new GuideUnavailable();
  const model = process.env.GEMINI_MODEL || "gemini-3.1-flash-lite";
  const response = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      model +
      ":generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: "You are a concise blood donation education guide. Discuss only general eligibility, preparation, the donation process and aftercare. Decline unrelated questions. Do not diagnose or give personal medical advice. Always advise consulting a healthcare professional for personal medical advice.",
            },
          ],
        },
        contents: [{ role: "user", parts: [{ text: message }] }],
        generationConfig: { maxOutputTokens: 350 },
      }),
      signal: AbortSignal.timeout(15000),
    },
  );
  if (!response.ok) throw new GuideUnavailable();
  const data = (await response.json()) as GeminiResponse;
  const answer = data.candidates?.[0]?.content?.parts
    ?.map((p) => p.text || "")
    .join("")
    .trim();
  if (!answer) throw new GuideUnavailable();
  return {
    answer: answer + " For personal advice, consult a healthcare professional.",
  };
}
