import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const VALID_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite'];

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Timeout setelah ${ms / 1000} detik`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function runAgentPrompt(
  systemInstruction: string,
  userContent: string
): Promise<string> {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY belum diisi di file .env.local');
  }

  let lastError: unknown;

  for (const model of VALID_MODELS) {
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: userContent,
          config: { systemInstruction },
        }),
        20000
      );
      return response.text ?? '';
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Server Gemini sedang sibuk. Silakan klik Jalankan Tim Agen lagi.');
}
