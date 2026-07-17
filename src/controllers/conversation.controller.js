import { getPool } from '../config/db.js';

export async function getConversations(request, response, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, title, created_at, updated_at FROM conversations WHERE user_id = ? ORDER BY updated_at DESC',
      [request.user.id],
    );
    return response.json({ conversations: rows });
  } catch (error) {
    return next(error);
  }
}

// export async function createConversation(request, response, next) {
//   try {
//     const { title } = request.body;
//     const pool = getPool();

//     const [result] = await pool.query(
//       'INSERT INTO conversations (user_id, title) VALUES (?, ?)',
//       [request.user.id, title || 'Nouvelle conversation'],
//     );

//     return response.status(201).json({
//       id: result.insertId,
//       title: title || 'Nouvelle conversation',
//     });
//   } catch (error) {
//     return next(error);
//   }
// }

export async function deleteConversation(request, response, next) {
  try {
    const pool = getPool();
    const [result] = await pool.query(
      'DELETE FROM conversations WHERE id = ? AND user_id = ?',
      [request.params.id, request.user.id],
    );

    if (result.affectedRows === 0) {
      return response.status(404).json({ error: 'Conversation non trouvée.' });
    }

    return response.json({ message: 'Conversation supprimée.' });
  } catch (error) {
    return next(error);
  }
}

export async function getMessages(request, response, next) {
  try {
    const pool = getPool();

    const [conv] = await pool.query(
      'SELECT id FROM conversations WHERE id = ? AND user_id = ?',
      [request.params.id, request.user.id],
    );

    if (conv.length === 0) {
      return response.status(404).json({ error: 'Conversation non trouvée.' });
    }

    const [messages] = await pool.query(
      'SELECT id, role, content, created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC',
      [request.params.id],
    );

    return response.json({ messages });
  } catch (error) {
    return next(error);
  }
}
