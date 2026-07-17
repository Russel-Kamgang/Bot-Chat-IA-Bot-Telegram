import express from 'express';
import cors from 'cors';
import chatRouter from './routes/chat.routes.js';
import authRouter from './routes/auth.routes.js';
import conversationRouter from './routes/conversation.routes.js';
import { initDatabase } from './config/init-db.js';
import { testConnection } from './config/db.js';

const app = express();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));

app.use('/api/auth', authRouter);
app.use('/api/conversations', conversationRouter);
app.use('/api/chat', chatRouter);

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.use((error, request, response, next) => {
  console.error(error);

  response.status(error.status || 500).json({
    error: error.message || 'Une erreur interne est survenue.',
  });
});

export async function startApp() {
  await initDatabase();
  await testConnection();
}

export default app;
