import express from 'express';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import { SVGReconstructionPipeline } from '../src/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// 文件上传配置
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = path.join(__dirname, '../uploads');
    await fs.mkdir(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('只支持图片格式: JPG, PNG, WebP'));
  }
});

// 全局 pipeline 实例
let currentPipeline = null;
let currentSession = {
  imagePath: null,
  structure: null,
  svgPath: null,
  history: []
};

// API 路由

// 1. 上传图片并分析
app.post('/api/upload', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: '没有上传文件' });
    }

    const imagePath = req.file.path;
    const promptPath = req.body.promptPath || 'prompts/科研框图.txt';
    const sessionId = Date.now().toString();

    console.log(`📤 收到图片上传: ${req.file.originalname}`);
    console.log(`📝 使用 Prompt: ${promptPath}`);

    // 创建新的 pipeline
    currentPipeline = new SVGReconstructionPipeline({
      promptPath,
      outputDir: `output/session_${sessionId}`
    });

    // 只进行结构分析
    console.log('🔍 开始分析图片结构...');
    const structure = await currentPipeline.analyzer.analyze(imagePath);

    // 保存会话信息
    currentSession = {
      sessionId,
      imagePath,
      structure,
      svgPath: null,
      history: []
    };

    res.json({
      success: true,
      sessionId,
      structure,
      message: '图片分析完成'
    });

  } catch (error) {
    console.error('❌ 上传失败:', error);
    res.status(500).json({ 
      error: '图片分析失败', 
      details: error.message 
    });
  }
});

// 2. 生成 SVG
app.post('/api/generate', async (req, res) => {
  try {
    if (!currentSession.imagePath) {
      return res.status(400).json({ error: '请先上传图片' });
    }

    console.log('🎨 开始生成 SVG...');

    // 执行完整流程
    const result = await currentPipeline.process(currentSession.imagePath);

    currentSession.svgPath = `${currentPipeline.config.outputDir}/final.svg`;
    currentSession.structure = result.structure;

    // 读取生成的 SVG
    const svgContent = await fs.readFile(currentSession.svgPath, 'utf-8');

    res.json({
      success: true,
      svg: svgContent,
      structure: result.structure,
      message: 'SVG 生成完成'
    });

  } catch (error) {
    console.error('❌ 生成失败:', error);
    res.status(500).json({ 
      error: 'SVG 生成失败', 
      details: error.message 
    });
  }
});

// 3. 修正 SVG
app.post('/api/correct', async (req, res) => {
  try {
    const { feedback, targetElementId } = req.body;

    if (!currentSession.svgPath) {
      return res.status(400).json({ error: '请先生成 SVG' });
    }

    if (!feedback) {
      return res.status(400).json({ error: '请提供修正意见' });
    }

    console.log(`🔧 开始修正 SVG...`);
    console.log(`💬 用户反馈: ${feedback}`);
    if (targetElementId) {
      console.log(`🎯 目标元素: ${targetElementId}`);
    }

    const correctedSVG = await currentPipeline.correct(
      currentSession.svgPath,
      feedback,
      targetElementId
    );

    // 保存到历史
    currentSession.history.push({
      timestamp: new Date().toISOString(),
      feedback,
      targetElementId
    });

    res.json({
      success: true,
      svg: correctedSVG,
      message: '修正完成'
    });

  } catch (error) {
    console.error('❌ 修正失败:', error);
    res.status(500).json({ 
      error: '修正失败', 
      details: error.message 
    });
  }
});

// 4. 撤销修正
app.post('/api/undo', async (req, res) => {
  try {
    if (!currentPipeline || !currentPipeline.corrector) {
      return res.status(400).json({ error: '没有可撤销的操作' });
    }

    const previousSVG = currentPipeline.corrector.undo();
    currentSession.history.pop();

    res.json({
      success: true,
      svg: previousSVG,
      message: '已撤销上一次修正'
    });

  } catch (error) {
    console.error('❌ 撤销失败:', error);
    res.status(500).json({ 
      error: '撤销失败', 
      details: error.message 
    });
  }
});

// 5. 获取会话信息
app.get('/api/session', (req, res) => {
  res.json({
    success: true,
    session: {
      sessionId: currentSession.sessionId,
      hasImage: !!currentSession.imagePath,
      hasSVG: !!currentSession.svgPath,
      historyCount: currentSession.history.length
    }
  });
});

// 6. 下载 SVG
app.get('/api/download', async (req, res) => {
  try {
    if (!currentSession.svgPath) {
      return res.status(400).json({ error: '没有可下载的 SVG' });
    }

    const svgContent = await fs.readFile(currentSession.svgPath, 'utf-8');
    
    res.setHeader('Content-Type', 'image/svg+xml');
    res.setHeader('Content-Disposition', 'attachment; filename="figure.svg"');
    res.send(svgContent);

  } catch (error) {
    console.error('❌ 下载失败:', error);
    res.status(500).json({ error: '下载失败' });
  }
});

// 7. 获取可用的 Prompt 列表
app.get('/api/prompts', async (req, res) => {
  try {
    const promptsDir = path.join(__dirname, '../prompts');
    const files = await fs.readdir(promptsDir);
    const prompts = files
      .filter(f => f.endsWith('.txt'))
      .map(f => ({
        name: f,
        path: `prompts/${f}`,
        displayName: f.replace('.txt', '')
      }));

    res.json({ success: true, prompts });
  } catch (error) {
    res.status(500).json({ error: '获取 Prompt 列表失败' });
  }
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString() 
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║  📐 Academic Figure SVG Reconstruction System              ║
║                                                            ║
║  🌐 服务器运行在: http://localhost:${PORT}                  ║
║  📁 前端界面: http://localhost:${PORT}                      ║
║                                                            ║
║  API 端点:                                                 ║
║    POST /api/upload    - 上传图片                         ║
║    POST /api/generate  - 生成 SVG                         ║
║    POST /api/correct   - 修正 SVG                         ║
║    POST /api/undo      - 撤销修正                         ║
║    GET  /api/download  - 下载 SVG                         ║
║                                                            ║
║  按 Ctrl+C 停止服务器                                      ║
╚════════════════════════════════════════════════════════════╝
  `);
});

export default app;
