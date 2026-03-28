import { initDatabase, query, saveDatabase } from '../config/database';

async function createTables() {
  await initDatabase();

  try {
    // 创建用户表
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        avatar TEXT,
        bio TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 创建行业分类表
    await query(`
      CREATE TABLE IF NOT EXISTS industries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        sort_order INTEGER DEFAULT 0
      )
    `);

    // 创建痛点表
    await query(`
      CREATE TABLE IF NOT EXISTS painpoints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        industry_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        status TEXT DEFAULT 'approved',
        view_count INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (industry_id) REFERENCES industries(id),
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // 创建评论表
    await query(`
      CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        painpoint_id INTEGER NOT NULL,
        user_id INTEGER NOT NULL,
        parent_id INTEGER DEFAULT NULL,
        content TEXT NOT NULL,
        is_ai_generated INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (painpoint_id) REFERENCES painpoints(id),
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (parent_id) REFERENCES comments(id)
      )
    `);

    // 创建AI方案表
    await query(`
      CREATE TABLE IF NOT EXISTS ai_solutions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        painpoint_id INTEGER NOT NULL,
        content TEXT NOT NULL,
        model_name TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (painpoint_id) REFERENCES painpoints(id)
      )
    `);

    // 创建点赞表
    await query(`
      CREATE TABLE IF NOT EXISTS likes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        target_type TEXT NOT NULL,
        target_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // 为点赞表创建唯一索引
    await query(`
      CREATE UNIQUE INDEX IF NOT EXISTS unique_like ON likes (user_id, target_type, target_id)
    `);

    // 创建收藏表
    await query(`
      CREATE TABLE IF NOT EXISTS favorites (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        painpoint_id INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id),
        FOREIGN KEY (painpoint_id) REFERENCES painpoints(id)
      )
    `);

    // 为收藏表创建唯一索引
    await query(`
      CREATE UNIQUE INDEX IF NOT EXISTS unique_favorite ON favorites (user_id, painpoint_id)
    `);

    // 检查是否已有行业数据
    const [existingIndustries] = await query('SELECT COUNT(*) as count FROM industries');
    if ((existingIndustries as any[])[0].count === 0) {
      // 插入默认行业分类
      const industries = [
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

      for (const industry of industries) {
        await query(
          'INSERT INTO industries (name, description, sort_order) VALUES (?, ?, ?)',
          [industry.name, industry.description, industry.sort_order]
        );
      }
    }

    saveDatabase();
    console.log('Database initialized successfully!');
    console.log('Database file: server/data/painpoint_ai.db');
  } catch (error) {
    console.error('Database initialization failed:', error);
    throw error;
  }
}

createTables();
