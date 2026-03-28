import { Router } from 'express';
import {
  getByPainpointId,
  create,
  remove,
  toggleLike,
  createCommentValidation
} from '../controllers/commentController';
import { authMiddleware } from '../middlewares/auth';

const router = Router({ mergeParams: true });

router.get('/', getByPainpointId);
router.post('/', authMiddleware, createCommentValidation, create);
router.delete('/:id', authMiddleware, remove);
router.post('/:id/like', authMiddleware, toggleLike);

export default router;
