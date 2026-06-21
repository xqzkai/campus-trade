// server/index.js
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');

const app = express();
const prisma = new PrismaClient();

// ========== 1. 中间件配置 ==========
app.use(cors()); // 允许前端跨域访问
app.use(express.json());

// 确保上传目录存在
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);

// 静态托管：让 /uploads/xxx.jpg 能被浏览器直接访问
app.use('/uploads', express.static(uploadsDir));

// 图片上传配置（单图，最大5MB）
const upload = multer({ 
  dest: uploadsDir,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) cb(null, true);
    else cb(new Error('仅支持 jpg/png/webp 格式'));
  }
});

// ========== 2. API 路由 ==========

// ✅ 获取商品列表（分页 + 关键词搜索）
app.get('/api/goods', async (req, res) => {
  try {
    const { page = 1, size = 10, keyword } = req.query;
    const skip = (Number(page) - 1) * Number(size);
    
    const where = { status: 1 }; // 只查上架商品
    if (keyword) where.title = { contains: keyword };

    const [list, total] = await Promise.all([
      prisma.goods.findMany({ 
        where, skip, take: Number(size), 
        orderBy: { createdAt: 'desc' } 
      }),
      prisma.goods.count({ where })
    ]);
    
    res.json({ list, total, page: Number(page), size: Number(size) });
  } catch (err) {
    res.status(500).json({ msg: '查询失败', error: err.message });
  }
});

// ✅ 获取商品详情
app.get('/api/goods/:id', async (req, res) => {
  try {
    const goods = await prisma.goods.findUnique({ 
      where: { id: Number(req.params.id) } 
    });
    if (!goods) return res.status(404).json({ msg: '商品不存在' });
    res.json(goods);
  } catch (err) {
    res.status(500).json({ msg: '查询失败', error: err.message });
  }
});

// ✅ 上传图片
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ msg: '请选择图片' });
  // 返回相对路径，前端拼接 baseURL 即可访问
  res.json({ imageUrl: `/uploads/${req.file.filename}` });
});

// ✅ 发布商品
app.post('/api/goods', async (req, res) => {
  try {
    const { title, price, description, imageUrl } = req.body;
    if (!title || !price) return res.status(400).json({ msg: '标题和价格必填' });
    
    const goods = await prisma.goods.create({
      data: { 
        title, 
        price: Number(price), 
        description, 
        imageUrl, 
        userId: 'demo_user' // 简化版暂用固定ID
      }
    });
    res.json(goods);
  } catch (err) {
    res.status(500).json({ msg: '发布失败', error: err.message });
  }
});

// ✅ 下架商品
app.patch('/api/goods/:id/off', async (req, res) => {
  try {
    const goods = await prisma.goods.update({
      where: { id: Number(req.params.id) },
      data: { status: 0 }
    });
    res.json(goods);
  } catch (err) {
    res.status(500).json({ msg: '操作失败', error: err.message });
  }
});

// ========== 3. 启动服务 ==========
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📦 Upload dir: ${uploadsDir}`);
});