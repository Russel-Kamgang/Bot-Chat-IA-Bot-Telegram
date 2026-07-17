import bcrypt from 'bcryptjs';
import { getPool } from '../config/db.js';
import { signToken } from '../middleware/auth.js';

export async function register(request, response, next) {
  try {
    const { username, email, password } = request.body;

    if (!username || !email || !password) {
      return response.status(400).json({ error: 'Les champs username, email et password sont obligatoires.' });
    }

    if (username.length < 3 || username.length > 50) {
      return response.status(400).json({ error: 'Le nom d\'utilisateur doit contenir entre 3 et 50 caractères.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return response.status(400).json({ error: 'L\'adresse email n\'est pas valide.' });
    }

    if (password.length < 6) {
      return response.status(400).json({ error: 'Le mot de passe doit contenir au moins 6 caractères.' });
    }

    const pool = getPool();

    const [existing] = await pool.query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email],
    );

    if (existing.length > 0) {
      return response.status(409).json({ error: 'Ce nom d\'utilisateur ou cette adresse email est déjà utilisé.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
      [username, email, hashedPassword],
    );

    const user = { id: result.insertId, username };
    const token = signToken(user);

    return response.status(201).json({
      token,
      user: { id: user.id, username, email },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(request, response, next) {
  try {
    const { email, password } = request.body;

    if (!email || !password) {
      return response.status(400).json({ error: 'Les champs email et password sont obligatoires.' });
    }

    const pool = getPool();

    const [rows] = await pool.query(
      'SELECT id, username, email, password FROM users WHERE email = ?',
      [email],
    );

    if (rows.length === 0) {
      return response.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }

    const user = rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return response.status(401).json({ error: 'Email ou mot de passe incorrect.' });
    }

    const token = signToken({ id: user.id, username: user.username });

    return response.json({
      token,
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (error) {
    return next(error);
  }
}

export async function me(request, response, next) {
  try {
    const pool = getPool();

    const [rows] = await pool.query(
      'SELECT id, username, email, created_at FROM users WHERE id = ?',
      [request.user.id],
    );

    if (rows.length === 0) {
      return response.status(404).json({ error: 'Utilisateur non trouvé.' });
    }

    return response.json({ user: rows[0] });
  } catch (error) {
    return next(error);
  }
}
