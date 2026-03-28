import { Router } from 'express';
import { generateSolution, getSolution } from '../controllers/aiController';
import { authMiddleware } from '../middlewares/auth';

const router = Router({ mergeParams: true });

router.post('/generate', authMiddleware, generateSolution);
router.get('/', getSolution);

export default router;
