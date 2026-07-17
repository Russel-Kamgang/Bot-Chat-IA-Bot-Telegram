import { Router } from 'express';
import { createChatResponse } from '../controllers/chat.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.post('/', createChatResponse);

export default router;
