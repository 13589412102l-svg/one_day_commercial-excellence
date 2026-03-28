import { Router } from 'express';
import { getAll } from '../controllers/industryController';

const router = Router();

router.get('/', getAll);

export default router;
