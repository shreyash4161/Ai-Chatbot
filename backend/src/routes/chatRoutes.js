import { Router } from 'express';
import { getConversation, getConversations, sendMessage } from '../controllers/chatController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/conversations', asyncHandler(getConversations));
router.get('/conversations/:id', asyncHandler(getConversation));
router.post('/chat', asyncHandler(sendMessage));

export default router;
