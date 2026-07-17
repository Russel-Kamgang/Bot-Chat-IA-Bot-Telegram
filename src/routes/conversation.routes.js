import { Router } from 'express';
import {
  getConversations,
  deleteConversation,
  getMessages,
} from '../controllers/conversation.controller.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.use(authenticateToken);

router.get('/', getConversations);
// router.post('/', createConversation);
router.delete('/:id', deleteConversation);
router.get('/:id/messages', getMessages);

export default router;
