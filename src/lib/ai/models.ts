/** Server-side AI configuration. */

export const EMBEDDING_DIMENSIONS = 768;

export function chatModelId() {
  return process.env.GEMINI_CHAT_MODEL?.trim() || "gemini-3.5-flash-lite";
}

export function embeddingModelId() {
  return process.env.GEMINI_EMBEDDING_MODEL?.trim() || "gemini-embedding-001";
}

export function hasGeminiKey() {
  return Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim());
}

export function hasSupabaseBrowserEnv() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}
