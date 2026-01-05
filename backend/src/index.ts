// backend/src/index.ts
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { tacticRoutes } from './routes/tacticRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// 中间件
const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(',').map(o => o.trim())
  : undefined;
app.use(cors({
  origin: corsOrigins && corsOrigins.length > 0 ? corsOrigins : true
}));
app.use(express.json());

// 路由
app.use('/api/tactics', tacticRoutes);

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 连接数据库
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/football_tactics')
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database connection error:', error);
  });
