export interface LlmConfig {
  url: string;
  apiKey: string;
  model: string;
  provider: 'groq' | 'xai';
}

export function getLlmConfig(): LlmConfig | null {
  const groqKey = process.env.GROQ_API_KEY;
  const xaiKey = process.env.XAI_API_KEY;

  if (groqKey) {
    return {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: groqKey,
      model: process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile',
      provider: 'groq',
    };
  }

  // Keys starting with gsk_ are Groq keys (often mistaken for Grok/xAI)
  if (xaiKey?.startsWith('gsk_')) {
    return {
      url: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: xaiKey,
      model: process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile',
      provider: 'groq',
    };
  }

  if (xaiKey) {
    return {
      url: 'https://api.x.ai/v1/chat/completions',
      apiKey: xaiKey,
      model: process.env.XAI_MODEL ?? 'grok-3-mini',
      provider: 'xai',
    };
  }

  return null;
}
