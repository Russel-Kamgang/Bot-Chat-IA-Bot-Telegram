import dotenv from 'dotenv';
import app from './src/app.js';
import {
    startTelegramBot,
    stopTelegramBot,
} from './src/services/telegram.service.js';

dotenv.config();

const port = Number(process.env.SERVER_PORT) || 3000;

const server = app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
    startTelegramBot();
});

function shutdown(signal) {
    console.log(`${signal} received. Shutting down...`);
    stopTelegramBot();
    server.close(() => process.exit(0));
}

process.once('SIGINT', () => shutdown('SIGINT'));
process.once('SIGTERM', () => shutdown('SIGTERM'));
