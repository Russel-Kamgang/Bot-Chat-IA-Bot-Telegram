import { generateAssistantResponse } from '../services/ai.service.js';

export async function createChatResponse(request, response, next) {
  try {
    const { message, history = [] } = request.body;

    if (typeof message !== 'string' || !message.trim()) {
      return response.status(400).json({
        error: 'Le champ « message » est obligatoire.',
      });
    }

    if (!Array.isArray(history)) {
      return response.status(400).json({
        error: 'Le champ « history » doit être un tableau.',
      });
    }

    const result = await generateAssistantResponse({
      message: message.trim(),
      history,
    });

    return response.json(result);
  } catch (error) {
    return next(error);
  }
}
