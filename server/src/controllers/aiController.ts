import { Request, Response } from 'express';
import { query } from '../config/database';
import { AuthRequest } from '../middlewares/auth';

// AI服务接口 - 预留
interface AIService {
  generateSolution(painpoint: string, industry: string): Promise<string>;
}

// 智谱AI实现
class ZhipuService implements AIService {
  async generateSolution(painpoint: string, industry: string): Promise<string> {
    // TODO: 实现智谱API调用
    return `[智谱AI方案] 针对${industry}行业的问题：${painpoint.substring(0, 100)}...`;
  }
}

// 通义千问实现
class QwenService implements AIService {
  async generateSolution(painpoint: string, industry: string): Promise<string> {
    // TODO: 实现通义千问API调用
    return `[通义千问方案] 针对${industry}行业的问题：${painpoint.substring(0, 100)}...`;
  }
}

// 文心一言实现
class WenxinService implements AIService {
  async generateSolution(painpoint: string, industry: string): Promise<string> {
    // TODO: 实现文心一言API调用
    return `[文心一言方案] 针对${industry}行业的问题：${painpoint.substring(0, 100)}...`;
  }
}

// 获取AI服务实例
function getAIService(): AIService {
  const provider = process.env.AI_PROVIDER || 'zhipu';

  switch (provider) {
    case 'qwen':
      return new QwenService();
    case 'wenxin':
      return new WenxinService();
    default:
      return new ZhipuService();
  }
}

export const generateSolution = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    // 查询痛点详情
    const [painpoints] = await query(
      `SELECT p.*, i.name as industry_name
       FROM painpoints p
       LEFT JOIN industries i ON p.industry_id = i.id
       WHERE p.id = ?`,
      [id]
    );

    if ((painpoints as any[]).length === 0) {
      return res.status(404).json({ error: '痛点不存在' });
    }

    const painpoint = (painpoints as any[])[0];

    // 检查是否已有AI方案
    const [existingSolutions] = await query(
      'SELECT * FROM ai_solutions WHERE painpoint_id = ?',
      [id]
    );

    if ((existingSolutions as any[]).length > 0) {
      return res.json({
        message: '已有AI方案',
        solution: (existingSolutions as any[])[0]
      });
    }

    // 调用AI服务生成方案
    const aiService = getAIService();
    const solutionContent = await aiService.generateSolution(
      `${painpoint.title}\n${painpoint.description}`,
      painpoint.industry_name
    );

    // 保存方案
    const [result] = await query(
      'INSERT INTO ai_solutions (painpoint_id, content, model_name) VALUES (?, ?, ?)',
      [id, solutionContent, process.env.AI_PROVIDER || 'zhipu']
    );

    res.status(201).json({
      message: 'AI方案生成成功',
      solution: {
        id: (result as any).insertId,
        content: solutionContent,
        model_name: process.env.AI_PROVIDER || 'zhipu'
      }
    });
  } catch (error) {
    console.error('Generate solution error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};

export const getSolution = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const [solutions] = await query(
      'SELECT * FROM ai_solutions WHERE painpoint_id = ? ORDER BY created_at DESC LIMIT 1',
      [id]
    );

    if ((solutions as any[]).length === 0) {
      return res.status(404).json({ error: '暂无AI方案' });
    }

    res.json({ solution: (solutions as any[])[0] });
  } catch (error) {
    console.error('Get solution error:', error);
    res.status(500).json({ error: '服务器错误' });
  }
};
