# 🚀 快速启动指南

## 5 分钟上手

### 步骤 1: 安装 Node.js

如果还没有安装 Node.js，请访问 https://nodejs.org/ 下载并安装 LTS 版本。

验证安装：
```bash
node --version
npm --version
```

### 步骤 2: 安装项目依赖

在项目根目录运行：
```bash
npm install
```

这将安装：
- `@google/generative-ai` - Gemini API 客户端
- `dotenv` - 环境变量管理
- `sharp` - 图像处理库

### 步骤 3: 运行演示（无需 API）

```bash
node examples/demo.js
```

这会创建一个演示 SVG 文件：`output/demo.svg`

在浏览器中打开查看效果！

### 步骤 4: 处理真实图片（需要 API）

1. 确保 `.env` 文件中有有效的 Gemini API Key
2. 将图片放入 `examples/` 目录
3. 运行：

```bash
node src/index.js examples/your-image.jpg
```

输出将保存在 `output/` 目录。

## 📚 下一步

- 阅读 [使用指南](docs/USAGE.md) 了解更多功能
- 查看 [API 文档](docs/API.md) 学习编程接口
- 运行测试：`npm test`

## ❓ 遇到问题？

查看 [环境配置指南](docs/SETUP.md) 或 [开发文档](DEVELOPMENT.md)。

## 🎯 核心命令

```bash
# 运行演示
node examples/demo.js

# 处理图片
node src/index.js examples/figure.jpg

# 指定 prompt
node src/index.js examples/figure.jpg --prompt prompts/科研机制.txt

# 运行测试
npm test
npm run test:unit
npm run test:system
```

就这么简单！🎉
