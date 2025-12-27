# 环境配置指南

## 前置要求

### 1. 安装 Node.js

本项目需要 Node.js 18+ 版本。

**Windows 安装**：
1. 访问 https://nodejs.org/
2. 下载 LTS 版本（推荐）
3. 运行安装程序
4. 验证安装：
   ```bash
   node --version
   npm --version
   ```

### 2. 安装依赖

在项目根目录运行：

```bash
npm install
```

这将安装以下依赖：
- `@google/generative-ai`: Gemini API 客户端
- `dotenv`: 环境变量管理
- `sharp`: 图像处理库

### 3. 配置 API Key

确保 `.env` 文件包含有效的 Gemini API Key：

```
Gemini_APIKEY=your_api_key_here
```

**获取 API Key**：
1. 访问 https://makersuite.google.com/app/apikey
2. 登录 Google 账号
3. 创建新的 API Key
4. 复制到 `.env` 文件

## 验证安装

### 运行单元测试

```bash
npm run test:unit
```

### 运行系统测试

```bash
npm run test:system
```

### 运行所有测试

```bash
npm test
```

## 常见问题

### Q: sharp 安装失败

**A**: sharp 需要编译原生模块，可能需要：
- Windows: 安装 Visual Studio Build Tools
- 或使用预编译版本：`npm install --platform=win32 --arch=x64 sharp`

### Q: Gemini API 调用失败

**A**: 检查：
1. API Key 是否正确
2. 是否有网络连接
3. 是否超出免费配额

### Q: 图片处理失败

**A**: 确保：
1. 图片格式支持（JPG/PNG/WebP）
2. 图片路径正确
3. 图片文件未损坏

## 开发环境

推荐使用：
- **编辑器**: VS Code
- **终端**: PowerShell 或 Windows Terminal
- **调试**: Node.js 内置调试器

## 生产部署

1. 设置环境变量
2. 使用 PM2 或类似工具管理进程
3. 配置日志记录
4. 设置错误监控

## 性能优化

1. **图片预处理**：
   - 调整图片大小到 1024px 以内
   - 使用 JPEG 格式降低文件大小

2. **API 调用优化**：
   - 缓存结构描述结果
   - 批量处理子图

3. **内存管理**：
   - 处理大图时分批处理
   - 及时释放 Buffer
