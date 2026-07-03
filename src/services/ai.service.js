import OpenAI from 'openai';

let openRouter;

function getOpenRouterClient() {
  if (!process.env.OPENROUTER_API_KEY) {
    const error = new Error(
      'OPENROUTER_API_KEY est absente. Ajoute-la dans le fichier .env.',
    );
    error.status = 503;
    throw error;
  }

  openRouter ??= new OpenAI({
    apiKey: process.env.OPENROUTER_API_KEY,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
      'X-Title': process.env.APP_NAME || 'Bot Chat IA',
    },
  });

  return openRouter;
}

export async function generateAssistantResponse({ message, history = [] }) {
  const client = getOpenRouterClient();
  const safeHistory = history
    .filter(
      (item) =>
        item &&
        ['user', 'assistant'].includes(item.role) &&
        typeof item.content === 'string',
    )
    .slice(-20);

  const aiResponse = await client.chat.completions.create({
    model:
      process.env.OPENROUTER_MODEL ||
      'meta-llama/llama-3.3-70b-instruct:free',
    messages: [
      {
        role: 'system',
        content:
          'Tu es un assistant conversationnel utile, chaleureux et précis. Réponds dans la langue de l’utilisateur.',
      },
      ...safeHistory,
      { role: 'user', content: message },
    ],
  });

  return {
    id: aiResponse.id,
    message: aiResponse.choices[0]?.message?.content || '',
  };
}
