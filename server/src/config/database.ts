import * as fs from 'fs';
import * as path from 'path';

const DATA_DIR = path.join(__dirname, '../../data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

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

// 默认行业分类
const defaultIndustries = [
  { name: '互联网/IT', description: '软件开发、互联网服务等相关行业', sort_order: 1 },
  { name: '金融/银行', description: '银行、证券、保险等金融服务行业', sort_order: 2 },
  { name: '医疗健康', description: '医院、制药、医疗器械等行业', sort_order: 3 },
  { name: '教育培训', description: '学校、培训机构等教育行业', sort_order: 4 },
  { name: '零售/电商', description: '零售、电子商务等行业', sort_order: 5 },
  { name: '制造业', description: '各类制造生产企业', sort_order: 6 },
  { name: '房地产', description: '房地产开发、物业管理等', sort_order: 7 },
  { name: '物流运输', description: '物流、快递、运输等行业', sort_order: 8 },
  { name: '农业', description: '农业种植、养殖等', sort_order: 9 },
  { name: '其他', description: '其他行业', sort_order: 10 }
];

// 初始化数据存储
function initData(): DataStore {
  return {
    users: [],
    industries: defaultIndustries.map((ind, i) => ({ ...ind, id: i + 1 })),
    painpoints: [],
    comments: [],
    ai_solutions: [],
    likes: [],
    favorites: [],
    nextIds: {
      users: 1,
      industries: 11,
      painpoints: 1,
      comments: 1,
      ai_solutions: 1,
      likes: 1,
      favorites: 1
    }
  };
}

// 加载数据
function loadData(): DataStore {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(DATA_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
      return data;
    } catch (e) {
      console.log('Failed to load data, creating new...');
    }
  }

  const data = initData();
  saveData(data);
  return data;
}

// 保存数据
function saveData(data: DataStore): void {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// 内存存储
let store: DataStore;

// 初始化
export function initDatabase(): void {
  console.log('Initializing JSON database...');
  store = loadData();
  console.log('Database initialized');
}

// 模拟query函数
export function query(sql: string, params: any[] = []): [any[]] {
  const sqlLower = sql.trim().toLowerCase();

  // INSERT
  if (sqlLower.startsWith('insert')) {
    if (sqlLower.includes('into users')) {
      const user = { id: store.nextIds.users++, ...Object.fromEntries(
        ['username', 'email', 'password_hash'].map((k, i) => [k, params[i]])
      ), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      store.users.push(user);
      saveData(store);
      return [[{ insertId: user.id, affectedRows: 1 }]];
    }
    if (sqlLower.includes('into industries')) {
      const ind = { id: store.nextIds.industries++, ...Object.fromEntries(
        ['name', 'description', 'sort_order'].map((k, i) => [k, params[i]])
      ) };
      store.industries.push(ind);
      saveData(store);
      return [[{ insertId: ind.id, affectedRows: 1 }]];
    }
    if (sqlLower.includes('into painpoints')) {
      const pp = { id: store.nextIds.painpoints++, ...Object.fromEntries(
        ['title', 'description', 'industry_id', 'user_id'].map((k, i) => [k, params[i]])
      ), status: 'approved', view_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      store.painpoints.push(pp);
      saveData(store);
      return [[{ insertId: pp.id, affectedRows: 1 }]];
    }
    if (sqlLower.includes('into comments')) {
      const comment = { id: store.nextIds.comments++, ...Object.fromEntries(
        ['painpoint_id', 'user_id', 'parent_id', 'content'].map((k, i) => [k, params[i]])
      ), is_ai_generated: 0, created_at: new Date().toISOString() };
      store.comments.push(comment);
      saveData(store);
      return [[{ insertId: comment.id, affectedRows: 1 }]];
    }
    if (sqlLower.includes('into likes')) {
      const like = { id: store.nextIds.likes++, user_id: params[0], target_type: params[1], target_id: params[2], created_at: new Date().toISOString() };
      store.likes.push(like);
      saveData(store);
      return [[{ insertId: like.id, affectedRows: 1 }]];
    }
    if (sqlLower.includes('into favorites')) {
      const fav = { id: store.nextIds.favorites++, user_id: params[0], painpoint_id: params[1], created_at: new Date().toISOString() };
      store.favorites.push(fav);
      saveData(store);
      return [[{ insertId: fav.id, affectedRows: 1 }]];
    }
    if (sqlLower.includes('into ai_solutions')) {
      const sol = { id: store.nextIds.ai_solutions++, painpoint_id: params[0], content: params[1], model_name: params[2], created_at: new Date().toISOString() };
      store.ai_solutions.push(sol);
      saveData(store);
      return [[{ insertId: sol.id, affectedRows: 1 }]];
    }
  }

  // SELECT
  if (sqlLower.startsWith('select')) {
    // FROM users
    if (sqlLower.includes('from users')) {
      if (sqlLower.includes('where id = ?')) {
        const user = store.users.find(u => u.id === params[0]);
        return [[user || []]];
      }
      if (sqlLower.includes('where email = ?')) {
        const user = store.users.find(u => u.email === params[0]);
        return [[user || []]];
      }
      if (sqlLower.includes('where email = ? or username = ?')) {
        const user = store.users.find(u => u.email === params[0] || u.username === params[1]);
        return [[user ? [user] : []]];
      }
      return [store.users];
    }

    // FROM industries
    if (sqlLower.includes('from industries')) {
      let result = [...store.industries];
      if (sqlLower.includes('order by')) {
        result = result.sort((a, b) => a.sort_order - b.sort_order);
      }
      return [result];
    }

    // FROM painpoints
    if (sqlLower.includes('from painpoints')) {
      return [store.painpoints];
    }

    // FROM comments
    if (sqlLower.includes('from comments')) {
      return [store.comments];
    }

    // FROM likes
    if (sqlLower.includes('from likes')) {
      return [store.likes];
    }

    // FROM favorites
    if (sqlLower.includes('from favorites')) {
      return [store.favorites];
    }

    // FROM ai_solutions
    if (sqlLower.includes('from ai_solutions')) {
      return [store.ai_solutions];
    }
  }

  // UPDATE
  if (sqlLower.startsWith('update')) {
    if (sqlLower.includes('painpoints set view_count')) {
      const pp = store.painpoints.find(p => p.id === params[0]);
      if (pp) pp.view_count = (pp.view_count || 0) + 1;
      saveData(store);
      return [[{ affectedRows: 1 }]];
    }
    if (sqlLower.includes('painpoints set title')) {
      const pp = store.painpoints.find(p => p.id === params[4]);
      if (pp) {
        pp.title = params[0];
        pp.description = params[1];
        pp.industry_id = params[2];
        pp.status = params[3];
      }
      saveData(store);
      return [[{ affectedRows: 1 }]];
    }
  }

  // DELETE
  if (sqlLower.startsWith('delete')) {
    if (sqlLower.includes('from painpoints')) {
      const idx = store.painpoints.findIndex(p => p.id === params[0]);
      if (idx >= 0) store.painpoints.splice(idx, 1);
      saveData(store);
      return [[{ affectedRows: 1 }]];
    }
    if (sqlLower.includes('from comments')) {
      const idx = store.comments.findIndex(c => c.id === params[0]);
      if (idx >= 0) store.comments.splice(idx, 1);
      saveData(store);
      return [[{ affectedRows: 1 }]];
    }
    if (sqlLower.includes('from likes')) {
      const idx = store.likes.findIndex(l => l.user_id === params[0] && l.target_type === params[1] && l.target_id === params[2]);
      if (idx >= 0) store.likes.splice(idx, 1);
      saveData(store);
      return [[{ affectedRows: 1 }]];
    }
    if (sqlLower.includes('from favorites')) {
      const idx = store.favorites.findIndex(f => f.user_id === params[0] && f.painpoint_id === params[1]);
      if (idx >= 0) store.favorites.splice(idx, 1);
      saveData(store);
      return [[{ affectedRows: 1 }]];
    }
  }

  return [[]];
}

export default {
  query,
  initDatabase
};