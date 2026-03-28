import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database';
import { AuthRequest } from '../middlewares/auth';

export const createCommentValidation = [
  body('content').isLength({ min: 1, max: 2000 }).withMessage('评论内容长度需在1-2000字符之间')
];

export const getByPainpointId = async (req: Request, res: Response) => {
  try {
    const { painpointId } = req.params;

    // 查询所有评论
    const [comments] = await query(
      `SELECT c.*, u.username, u.avatar
       FROM comments c
       LEFT JOIN users u ON c.user_id = u.id
       WHERE c.painpoint_id = ?
       ORDER BY c.created_at ASC`,
      [painpointId]
    );

    // 构建树形结构
    const commentMap = new Map();
    const rootComments: any[] = [];

    (comments as any[]).forEach(comment => {
      comment.replies = [];
      commentMap.set(comment.id, comment);
    });

    (comments as any[]).forEach(comment => {
      if (comment.parent_id) {
        const parent = commentMap.get(comment.parent_id);
        if (parent) {
          parent.replies.push(comment);
        }
      } else {
        rootComments.push(comment);
      }
    });

    res.json({ data: rootComments });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const create = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { painpointId } = req.params;
    const { content, parent_id } = req.body;

    // 检查痛点是否存在
    const [painpoints] = await query('SELECT id FROM painpoints WHERE id = ?', [painpointId]);
    if ((painpoints as any[]).length === 0) {
      return res.status(404).json({ error: '痛点不存在' });
    }

    // 如果是回复，检查父评论是否存在
    if (parent_id) {
      const [parents] = await query('SELECT id FROM comments WHERE id = ?', [parent_id]);
      if ((parents as any[]).length === 0) {
        return res.status(404).json({ error: '父评论不存在' });
      }
    }

    const [result] = await query(
      'INSERT INTO comments (painpoint_id, user_id, parent_id, content) VALUES (?, ?, ?, ?)',
      [painpointId, req.userId, parent_id || null, content]
    );

    res.status(201).json({
      message: '评论成功',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 检查是否是作者
    const [comments] = await query('SELECT user_id FROM comments WHERE id = ?', [id]);
    if ((comments as any[]).length === 0) {
      return res.status(404).json({ error: '评论不存在' });
    }

    if ((comments as any[])[0].user_id !== req.userId) {
      return res.status(403).json({ error: '无权删除' });
    }

    await query('DELETE FROM comments WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const toggleLike = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 检查是否已点赞
    const [existing] = await query(
      'SELECT id FROM likes WHERE user_id=? AND target_type=? AND target_id=?',
      [req.userId, 'comment', id]
    );

    if ((existing as any[]).length > 0) {
      await query(
        'DELETE FROM likes WHERE user_id=? AND target_type=? AND target_id=?',
        [req.userId, 'comment', id]
      );
      res.json({ liked: false, message: '取消点赞' });
    } else {
      await query(
        'INSERT INTO likes (user_id, target_type, target_id) VALUES (?, ?, ?)',
        [req.userId, 'comment', id]
      );
      res.json({ liked: true, message: '点赞成功' });
    }
  } catch (error) {
    console.error('Toggle comment like error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
