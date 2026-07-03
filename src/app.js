import express from 'express';
import chatRouter from './routes/chat.routes.js';

const app = express();

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (request, response) => {
  response.json({ status: 'ok' });
});

app.use('/api/chat', chatRouter);

app.use((error, request, response, next) => {
  console.error(error);

  response.status(error.status || 500).json({
    error: error.message || 'Une erreur interne est survenue.',
  });
});

export default app;
