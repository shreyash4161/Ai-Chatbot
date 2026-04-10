import { Router } from 'express';
import { fetchMemoryProfile, saveMemoryProfile } from '../controllers/memoryController.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/memory-profile', asyncHandler(fetchMemoryProfile));
router.put('/memory-profile', asyncHandler(saveMemoryProfile));

export default router;
