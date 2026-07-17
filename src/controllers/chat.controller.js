import { generateAssistantResponse } from '../services/ai.service.js';
import { getPool } from '../config/db.js';

export async function createChatResponse(request, response, next) {
  try {
    const { message, conversationId } = request.body;
    const userId = request.user.id;

    if (typeof message !== 'string' || !message.trim()) {
      return response.status(400).json({
        error: 'Le champ « message » est obligatoire.',
      });
    }

    const pool = getPool();

    if (!conversationId) {
      const [convResult] = await pool.query(
        'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
        [userId, message.trim().slice(0, 100)],
      );

      const result = await generateAssistantResponse({ message: message.trim(), history: [] });

      await pool.query(
        'INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?), (?, ?, ?)',
        [convResult.insertId, 'user', message.trim(), convResult.insertId, 'assistant', result.message],
      );

      return response.json({
        id: result.id,
        message: result.message,
        conversationId: convResult.insertId,
      });
    }

    const [conv] = await pool.query(
      'SELECT id FROM conversations WHERE id = ? AND user_id = ?',
      [conversationId, userId],
    );

    if (conv.length === 0) {
      return response.status(404).json({ error: 'Conversation non trouvée.' });
    }

    const [existingMessages] = await pool.query(
      'SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [conversationId],
    );

    const history = existingMessages.slice(-20);

    const result = await generateAssistantResponse({ message: message.trim(), history });

    await pool.query(
      'INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?), (?, ?, ?)',
      [conversationId, 'user', message.trim(), conversationId, 'assistant', result.message],
    );

    await pool.query(
      'UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [conversationId],
    );

    return response.json({
      id: result.id,
      message: result.message,
      conversationId,
    });
  } catch (error) {
    return next(error);
  }
}
