# AI痛点优化方案平台

一个收集各行业痛点问题，并通过AI生成优化方案的社区讨论平台。

## 技术栈

### 前端
- React 18 + TypeScript
- Vite
- Ant Design 5.x
- Zustand (状态管理)
- React Router DOM
- Axios
- Day.js

### 后端
- Node.js + Express
- TypeScript
- SQLite (sql.js - 无需安装数据库)
- JWT 认证
- bcryptjs 密码加密

### AI服务（预留）
- 智谱AI (GLM)
- 通义千问
- 文心一言

## 项目结构

```
painpoint-ai/
├── client/                    # 前端项目
│   ├── src/
│   │   ├── components/        # 公共组件
│   │   ├── pages/             # 页面组件
│   │   ├── services/          # API调用
│   │   ├── stores/            # 状态管理
│   │   ├── types/             # TypeScript类型
│   │   └── utils/             # 工具函数
│   └── ...
├── server/                    # 后端项目
│   ├── src/
│   │   ├── controllers/       # 控制器
│   │   ├── routes/            # 路由
│   │   ├── middlewares/       # 中间件
│   │   ├── services/          # 业务逻辑
│   │   ├── scripts/           # 脚本
│   │   └── data/              # SQLite数据库文件
│   └── ...
└── README.md
```

## 快速开始

### 环境要求
- Node.js 18+

### 后端配置

1. 进入后端目录：
```bash
cd painpoint-ai/server
```

2. 安装依赖：
```bash
npm install
```

3. 启动开发服务器（数据库会自动初始化）：
```bash
npm run dev
```

### 前端配置

1. 进入前端目录：
```bash
cd painpoint-ai/client
```

2. 安装依赖：
```bash
npm install
```

3. 启动开发服务器：
```bash
npm run dev
```

4. 访问 http://localhost:5173

## 功能特性

### 用户系统
- 用户注册/登录
- JWT Token认证
- 个人中心管理

### 痛点管理
- 发布痛点（支持10个行业分类）
- 痛点列表浏览（分页、筛选、搜索）
- 痛点详情查看
- 点赞/收藏功能

### 社区讨论
- 评论功能（支持楼中楼回复）
- 删除自己的评论

### AI方案
- 一键生成AI优化方案
- 预留多种国产大模型接口

## API接口

### 认证相关
- `POST /api/auth/register` - 用户注册
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息

### 痛点相关
- `GET /api/painpoints` - 获取痛点列表
- `GET /api/painpoints/:id` - 获取痛点详情
- `POST /api/painpoints` - 创建痛点
- `PUT /api/painpoints/:id` - 更新痛点
- `DELETE /api/painpoints/:id` - 删除痛点
- `POST /api/painpoints/:id/like` - 点赞/取消点赞
- `POST /api/painpoints/:id/favorite` - 收藏/取消收藏

### 评论相关
- `GET /api/painpoints/:painpointId/comments` - 获取评论列表
- `POST /api/painpoints/:painpointId/comments` - 发表评论

### AI方案
- `POST /api/painpoints/:id/solution/generate` - 生成AI方案
- `GET /api/painpoints/:id/solution` - 获取AI方案

## 行业分类

1. 互联网/IT
2. 金融/银行
3. 医疗健康
4. 教育培训
5. 零售/电商
6. 制造业
7. 房地产
8. 物流运输
9. 农业
10. 其他

## 数据存储

数据库文件保存在 `server/data/painpoint_ai.db`。

如需重置数据库，删除该文件后重启服务器即可。

## License

MIT