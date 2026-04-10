import { Router } from 'express';
import { fetchSystemStatus } from '../controllers/systemController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/system-status', asyncHandler(fetchSystemStatus));

export default router;
