import { Router } from 'express';
import {
  getAll,
  getById,
  create,
  update,
  remove,
  toggleLike,
  toggleFavorite,
  createValidation
} from '../controllers/painpointController';
import { authMiddleware, optionalAuth } from '../middlewares/auth';

const router = Router();

router.get('/', optionalAuth, getAll);
router.get('/:id', optionalAuth, getById);
router.post('/', authMiddleware, createValidation, create);
router.put('/:id', authMiddleware, update);
router.delete('/:id', authMiddleware, remove);
router.post('/:id/like', authMiddleware, toggleLike);
router.post('/:id/favorite', authMiddleware, toggleFavorite);

export default router;
