# 测试运行指南

## 测试层级

本项目包含三个层级的测试：

### 1. 单元测试 (Unit Tests)
测试单个模块和函数的功能。

```bash
npm run test:unit
```

**测试内容**：
- ✅ SVG 模板渲染
- ✅ 工具函数
- ✅ SVG 合成器

**预期结果**：所有测试应该通过，不需要外部依赖。

---

### 2. 系统测试 (System Tests)
测试模块之间的集成。

```bash
npm run test:system
```

**测试内容**：
- ✅ Pipeline 实例化
- ✅ 模块协作
- ✅ 配置验证

**预期结果**：所有测试应该通过，不需要 API。

---

### 3. 集成测试 (Integration Tests)
测试完整的端到端流程。

```bash
npm run test:integration
```

**测试内容**：
- ✅ 完整流程测试
- ✅ 图片处理
- ✅ SVG 生成和保存
- ⚠️  API 端点测试（需要服务器运行）

**预期结果**：
- 不需要 API 的测试应该通过
- API 测试需要先启动服务器

---

## 运行所有测试

```bash
npm run test:all
```

这会依次运行：
1. 单元测试
2. 系统测试
3. 集成测试

---

## 测试前准备

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

确保 `.env` 文件存在并包含：
```
Gemini_APIKEY=your_api_key_here
```

### 3. 启动服务器（用于 API 测试）

在另一个终端运行：
```bash
npm run server
```

---

## 测试结果说明

### ✅ 通过
测试成功，功能正常。

### ⚠️  跳过
测试被跳过，通常是因为缺少外部依赖（如 API 或服务器）。

### ❌ 失败
测试失败，需要检查代码或配置。

---

## 常见问题

### Q: 单元测试失败
**A**: 检查代码逻辑，确保模板和工具函数正确实现。

### Q: 系统测试失败
**A**: 检查模块之间的依赖关系和接口。

### Q: API 测试全部跳过
**A**: 正常现象，需要先运行 `npm run server` 启动服务器。

### Q: 图片处理测试失败
**A**: 确保 sharp 库正确安装：
```bash
npm install sharp
```

---

## 手动测试

### 1. 测试演示脚本

```bash
node examples/demo.js
```

应该生成 `output/demo.svg`。

### 2. 测试服务器

```bash
# 启动服务器
npm run server

# 在浏览器访问
http://localhost:3000
```

### 3. 测试完整流程（需要 API）

```bash
# 准备测试图片
# 将图片放入 examples/ 目录

# 运行处理
node src/index.js examples/your-image.jpg
```

---

## 测试覆盖率

当前测试覆盖：

- **模板系统**: 100%
- **工具函数**: 100%
- **合成器**: 100%
- **Pipeline**: 90%（部分功能需要 API）
- **API 端点**: 需要手动测试

---

## 持续集成

建议在 CI/CD 中运行：

```bash
# 只运行不需要 API 的测试
npm run test:unit && npm run test:system
```

完整测试（包括 API）需要在有 API Key 的环境中运行。
