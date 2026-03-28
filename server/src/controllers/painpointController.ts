import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { query } from '../config/database';
import { AuthRequest, optionalAuth } from '../middlewares/auth';

export const createValidation = [
  body('title').isLength({ min: 5, max: 200 }).withMessage('标题长度需在5-200字符之间'),
  body('description').isLength({ min: 20 }).withMessage('描述至少20字符'),
  body('industry_id').isInt().withMessage('请选择行业分类')
];

export const getAll = async (req: Request, res: Response) => {
  try {
    const {
      page = 1,
      pageSize = 10,
      industry_id,
      status,
      keyword,
      sort = 'latest'
    } = req.query;

    let whereClauses: string[] = ['1=1'];
    let params: any[] = [];

    if (industry_id) {
      whereClauses.push('p.industry_id = ?');
      params.push(industry_id);
    }

    if (status) {
      whereClauses.push('p.status = ?');
      params.push(status);
    }

    if (keyword) {
      whereClauses.push('(p.title LIKE ? OR p.description LIKE ?)');
      params.push(`%${keyword}%`, `%${keyword}%`);
    }

    const whereClause = whereClauses.join(' AND ');

    // 排序
    let orderBy = 'p.created_at DESC';
    if (sort === 'hot') {
      orderBy = 'p.view_count DESC, p.created_at DESC';
    }

    // 查询总数
    const [countResult] = await query(
      `SELECT COUNT(*) as total FROM painpoints p WHERE ${whereClause}`,
      params
    );
    const total = (countResult as any[])[0].total;

    // 查询列表
    const offset = (Number(page) - 1) * Number(pageSize);
    const [painpoints] = await query(
      `SELECT
        p.*,
        i.name as industry_name,
        u.username, u.avatar,
        (SELECT COUNT(*) FROM likes WHERE target_type='painpoint' AND target_id=p.id) as like_count,
        (SELECT COUNT(*) FROM comments WHERE painpoint_id=p.id) as comment_count
      FROM painpoints p
      LEFT JOIN industries i ON p.industry_id = i.id
      LEFT JOIN users u ON p.user_id = u.id
      WHERE ${whereClause}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?`,
      [...params, Number(pageSize), offset]
    );

    res.json({
      data: painpoints,
      pagination: {
        page: Number(page),
        pageSize: Number(pageSize),
        total
      }
    });
  } catch (error) {
    console.error('Get painpoints error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const getById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // 增加浏览量
    await query('UPDATE painpoints SET view_count = view_count + 1 WHERE id = ?', [id]);

    // 查询痛点详情
    const [painpoints] = await query(
      `SELECT
        p.*,
        i.name as industry_name, i.description as industry_description,
        u.username, u.avatar, u.bio
      FROM painpoints p
      LEFT JOIN industries i ON p.industry_id = i.id
      LEFT JOIN users u ON p.user_id = u.id
      WHERE p.id = ?`,
      [id]
    );

    if ((painpoints as any[]).length === 0) {
      return res.status(404).json({ error: '痛点不存在' });
    }

    const painpoint = (painpoints as any[])[0];

    // 查询点赞数和评论数
    const [likeResult] = await query(
      'SELECT COUNT(*) as count FROM likes WHERE target_type=? AND target_id=?',
      ['painpoint', id]
    );
    painpoint.like_count = (likeResult as any[])[0].count;

    const [commentResult] = await query(
      'SELECT COUNT(*) as count FROM comments WHERE painpoint_id=?',
      [id]
    );
    painpoint.comment_count = (commentResult as any[])[0].count;

    // 查询AI方案
    const [solutions] = await query(
      'SELECT * FROM ai_solutions WHERE painpoint_id = ? ORDER BY created_at DESC',
      [id]
    );
    painpoint.solutions = solutions;

    res.json({ data: painpoint });
  } catch (error) {
    console.error('Get painpoint error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const create = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, industry_id } = req.body;

    const [result] = await query(
      'INSERT INTO painpoints (title, description, industry_id, user_id) VALUES (?, ?, ?, ?)',
      [title, description, industry_id, req.userId]
    );

    res.status(201).json({
      message: '创建成功',
      id: (result as any).insertId
    });
  } catch (error) {
    console.error('Create painpoint error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const update = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { title, description, industry_id, status } = req.body;

    // 检查是否是作者
    const [painpoints] = await query('SELECT user_id FROM painpoints WHERE id = ?', [id]);
    if ((painpoints as any[]).length === 0) {
      return res.status(404).json({ error: '痛点不存在' });
    }

    if ((painpoints as any[])[0].user_id !== req.userId) {
      return res.status(403).json({ error: '无权修改' });
    }

    await query(
      'UPDATE painpoints SET title=?, description=?, industry_id=?, status=? WHERE id=?',
      [title, description, industry_id, status, id]
    );

    res.json({ message: '更新成功' });
  } catch (error) {
    console.error('Update painpoint error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const remove = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 检查是否是作者
    const [painpoints] = await query('SELECT user_id FROM painpoints WHERE id = ?', [id]);
    if ((painpoints as any[]).length === 0) {
      return res.status(404).json({ error: '痛点不存在' });
    }

    if ((painpoints as any[])[0].user_id !== req.userId) {
      return res.status(403).json({ error: '无权删除' });
    }

    await query('DELETE FROM painpoints WHERE id = ?', [id]);

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('Delete painpoint error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const toggleLike = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 检查是否已点赞
    const [existing] = await query(
      'SELECT id FROM likes WHERE user_id=? AND target_type=? AND target_id=?',
      [req.userId, 'painpoint', id]
    );

    if ((existing as any[]).length > 0) {
      // 取消点赞
      await query(
        'DELETE FROM likes WHERE user_id=? AND target_type=? AND target_id=?',
        [req.userId, 'painpoint', id]
      );
      res.json({ liked: false, message: '取消点赞' });
    } else {
      // 添加点赞
      await query(
        'INSERT INTO likes (user_id, target_type, target_id) VALUES (?, ?, ?)',
        [req.userId, 'painpoint', id]
      );
      res.json({ liked: true, message: '点赞成功' });
    }
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const toggleFavorite = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 检查是否已收藏
    const [existing] = await query(
      'SELECT id FROM favorites WHERE user_id=? AND painpoint_id=?',
      [req.userId, id]
    );

    if ((existing as any[]).length > 0) {
      // 取消收藏
      await query('DELETE FROM favorites WHERE user_id=? AND painpoint_id=?', [req.userId, id]);
      res.json({ favorited: false, message: '取消收藏' });
    } else {
      // 添加收藏
      await query(
        'INSERT INTO favorites (user_id, painpoint_id) VALUES (?, ?)',
        [req.userId, id]
      );
      res.json({ favorited: true, message: '收藏成功' });
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
