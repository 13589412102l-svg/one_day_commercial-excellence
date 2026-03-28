import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

// 内存数据存储
interface DataStore {
  users: any[];
  industries: any[];
  painpoints: any[];
  comments: any[];
  ai_solutions: any[];
  likes: any[];
  favorites: any[];
  nextIds: {
    users: number;
    industries: number;
    painpoints: number;
    comments: number;
    ai_solutions: number;
    likes: number;
    favorites: number;
  };
}

const store: DataStore = {
  users: [],
  industries: [
    { id: 1, name: '互联网/IT', description: '软件开发、互联网服务等相关行业', sort_order: 1 },
    { id: 2, name: '金融/银行', description: '银行、证券、保险等金融服务行业', sort_order: 2 },
    { id: 3, name: '医疗健康', description: '医院、制药、医疗器械等行业', sort_order: 3 },
    { id: 4, name: '教育培训', description: '学校、培训机构等教育行业', sort_order: 4 },
    { id: 5, name: '零售/电商', description: '零售、电子商务等行业', sort_order: 5 },
    { id: 6, name: '制造业', description: '各类制造生产企业', sort_order: 6 },
    { id: 7, name: '房地产', description: '房地产开发、物业管理等', sort_order: 7 },
    { id: 8, name: '物流运输', description: '物流、快递、运输等行业', sort_order: 8 },
    { id: 9, name: '农业', description: '农业种植、养殖等', sort_order: 9 },
    { id: 10, name: '其他', description: '其他行业', sort_order: 10 }
  ],
  painpoints: [],
  comments: [],
  ai_solutions: [],
  likes: [],
  favorites: [],
  nextIds: { users: 1, industries: 11, painpoints: 1, comments: 1, ai_solutions: 1, likes: 1, favorites: 1 }
};

// 辅助函数
function findUserById(id: number) { return store.users.find(u => u.id === id); }
function findUserByEmail(email: string) { return store.users.find(u => u.email === email); }
function findIndustryById(id: number) { return store.industries.find(i => i.id === id); }
function findPainpointById(id: number) { return store.painpoints.find(p => p.id === id); }
function findLikesByTarget(type: string, id: number) { return store.likes.filter(l => l.target_type === type && l.target_id === id); }

const app = express();
app.use(cors());
app.use(express.json());

// Health
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Industries
app.get('/api/industries', (req, res) => {
  res.json({ data: [...store.industries].sort((a, b) => a.sort_order - b.sort_order) });
});

// Auth - Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (store.users.find(u => u.email === email || u.username === username)) {
      return res.status(400).json({ error: '用户名或邮箱已被注册' });
    }
    const bcrypt = require('bcryptjs');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = { id: store.nextIds.users++, username, email, password_hash: passwordHash, avatar: null, bio: null, created_at: new Date().toISOString() };
    store.users.push(user);
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ userId: user.id, username: user.username }, 'secret', { expiresIn: '7d' });
    res.status(201).json({ message: '注册成功', token, user: { id: user.id, username, email } });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Auth - Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = findUserByEmail(email);
    if (!user) return res.status(401).json({ error: '邮箱或密码错误' });
    const bcrypt = require('bcryptjs');
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return res.status(401).json({ error: '邮箱或密码错误' });
    const jwt = require('jsonwebtoken');
    const token = jwt.sign({ userId: user.id, username: user.username }, 'secret', { expiresIn: '7d' });
    res.json({ message: '登录成功', token, user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio } });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// Auth - Me
app.get('/api/auth/me', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, 'secret') as { userId: number };
    const user = findUserById(decoded.userId);
    if (!user) return res.status(404).json({ error: '用户不存在' });
    res.json({ user: { id: user.id, username: user.username, email: user.email, avatar: user.avatar, bio: user.bio, created_at: user.created_at } });
  } catch (e) { res.status(401).json({ error: '无效的令牌' }); }
});

// Painpoints - List
app.get('/api/painpoints', (req, res) => {
  const { page = 1, pageSize = 10, industry_id, keyword, sort = 'latest' } = req.query;
  let result = store.painpoints.map(p => {
    const industry = findIndustryById(p.industry_id);
    const user = findUserById(p.user_id);
    return { ...p, industry_name: industry?.name, username: user?.username, avatar: user?.avatar, like_count: findLikesByTarget('painpoint', p.id).length, comment_count: store.comments.filter(c => c.painpoint_id === p.id).length };
  });
  if (industry_id) result = result.filter(p => p.industry_id === Number(industry_id));
  if (keyword) { const kw = keyword.toString().toLowerCase(); result = result.filter(p => p.title.toLowerCase().includes(kw) || p.description.toLowerCase().includes(kw)); }
  if (sort === 'hot') result.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
  else result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const start = (Number(page) - 1) * Number(pageSize);
  res.json({ data: result.slice(start, start + Number(pageSize)), pagination: { page: Number(page), pageSize: Number(pageSize), total: result.length } });
});

// Painpoints - Detail
app.get('/api/painpoints/:id', (req, res) => {
  const id = Number(req.params.id);
  const p = findPainpointById(id);
  if (!p) return res.status(404).json({ error: '痛点不存在' });
  p.view_count = (p.view_count || 0) + 1;
  const industry = findIndustryById(p.industry_id);
  const user = findUserById(p.user_id);
  res.json({ data: { ...p, industry_name: industry?.name, industry_description: industry?.description, username: user?.username, avatar: user?.avatar, bio: user?.bio, like_count: findLikesByTarget('painpoint', id).length, comment_count: store.comments.filter(c => c.painpoint_id === id).length, solutions: store.ai_solutions.filter(s => s.painpoint_id === id) } });
});

// Painpoints - Create
app.post('/api/painpoints', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, 'secret') as { userId: number };
    const { title, description, industry_id } = req.body;
    const pp = { id: store.nextIds.painpoints++, title, description, industry_id, user_id: decoded.userId, status: 'approved', view_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
    store.painpoints.push(pp);
    res.status(201).json({ message: '创建成功', id: pp.id });
  } catch (e) { res.status(401).json({ error: '无效的令牌' }); }
});

// Painpoints - Delete
app.delete('/api/painpoints/:id', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, 'secret') as { userId: number };
    const idx = store.painpoints.findIndex(p => p.id === Number(req.params.id));
    if (idx < 0) return res.status(404).json({ error: '痛点不存在' });
    if (store.painpoints[idx].user_id !== decoded.userId) return res.status(403).json({ error: '无权删除' });
    store.painpoints.splice(idx, 1);
    res.json({ message: '删除成功' });
  } catch (e) { res.status(401).json({ error: '无效的令牌' }); }
});

// Painpoints - Like
app.post('/api/painpoints/:id/like', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, 'secret') as { userId: number };
    const existing = store.likes.find(l => l.user_id === decoded.userId && l.target_type === 'painpoint' && l.target_id === Number(req.params.id));
    if (existing) {
      store.likes = store.likes.filter(l => !(l.user_id === decoded.userId && l.target_type === 'painpoint' && l.target_id === Number(req.params.id)));
      return res.json({ liked: false, message: '取消点赞' });
    }
    store.likes.push({ id: store.nextIds.likes++, user_id: decoded.userId, target_type: 'painpoint', target_id: Number(req.params.id), created_at: new Date().toISOString() });
    res.json({ liked: true, message: '点赞成功' });
  } catch (e) { res.status(401).json({ error: '无效的令牌' }); }
});

// Painpoints - Favorite
app.post('/api/painpoints/:id/favorite', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, 'secret') as { userId: number };
    const existing = store.favorites.find(f => f.user_id === decoded.userId && f.painpoint_id === Number(req.params.id));
    if (existing) {
      store.favorites = store.favorites.filter(f => !(f.user_id === decoded.userId && f.painpoint_id === Number(req.params.id)));
      return res.json({ favorited: false, message: '取消收藏' });
    }
    store.favorites.push({ id: store.nextIds.favorites++, user_id: decoded.userId, painpoint_id: Number(req.params.id), created_at: new Date().toISOString() });
    res.json({ favorited: true, message: '收藏成功' });
  } catch (e) { res.status(401).json({ error: '无效的令牌' }); }
});

// Comments - List
app.get('/api/painpoints/:painpointId/comments', (req, res) => {
  const comments = store.comments.filter(c => c.painpoint_id === Number(req.params.painpointId)).map(c => {
    const user = findUserById(c.user_id);
    return { ...c, username: user?.username, avatar: user?.avatar };
  });
  res.json({ data: comments });
});

// Comments - Create
app.post('/api/painpoints/:painpointId/comments', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, 'secret') as { userId: number };
    const { content, parent_id } = req.body;
    const comment = { id: store.nextIds.comments++, painpoint_id: Number(req.params.painpointId), user_id: decoded.userId, parent_id: parent_id || null, content, is_ai_generated: false, created_at: new Date().toISOString() };
    store.comments.push(comment);
    res.status(201).json({ message: '评论成功', id: comment.id });
  } catch (e) { res.status(401).json({ error: '无效的令牌' }); }
});

// AI Solution - Generate
app.post('/api/painpoints/:id/solution/generate', (req, res) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: '未登录' });
  const p = findPainpointById(Number(req.params.id));
  if (!p) return res.status(404).json({ error: '痛点不存在' });
  const existing = store.ai_solutions.find(s => s.painpoint_id === Number(req.params.id));
  if (existing) return res.json({ message: '已有AI方案', solution: existing });
  const industry = findIndustryById(p.industry_id);
  const content = `[AI优化方案] 针对${industry?.name || '该'}行业的痛点问题：\n\n${p.title}\n\n建议解决方案：\n1. 深入了解用户需求和痛点根源\n2. 分析行业最佳实践\n3. 制定针对性的改进计划\n4. 持续跟进和优化`;
  const solution = { id: store.nextIds.ai_solutions++, painpoint_id: Number(req.params.id), content, model_name: 'demo', created_at: new Date().toISOString() };
  store.ai_solutions.push(solution);
  res.status(201).json({ message: 'AI方案生成成功', solution });
});

// AI Solution - Get
app.get('/api/painpoints/:id/solution', (req, res) => {
  const solution = store.ai_solutions.find(s => s.painpoint_id === Number(req.params.id));
  if (!solution) return res.status(404).json({ error: '暂无AI方案' });
  res.json({ solution });
});

app.listen(3001, () => console.log('Server running on http://localhost:3001'));