# 开发文档

## 开发流程

本项目采用 **develop → unit-testing → system-testing** 的开发逻辑。

### 1. Develop（开发阶段）

#### 模块开发顺序

1. **基础设施** ✅
   - 配置管理 (`src/config/`)
   - 工具函数 (`src/utils/`)
   - 模板基类 (`src/templates/base.js`)

2. **模板库** ✅
   - 平面模板 (`src/templates/flat.js`)
   - 3D 模板 (`src/templates/3d.js`)

3. **核心模块** ✅
   - 图像分析 (`src/modules/analyzer.js`)
   - 子图拆分 (`src/modules/decomposer.js`)
   - 子图复刻 (`src/modules/reconstructor.js`)
   - SVG 合成 (`src/modules/composer.js`)
   - 交互修正 (`src/modules/corrector.js`)

4. **主流程** ✅
   - 流程控制器 (`src/index.js`)

### 2. Unit Testing（单元测试）

每个模块都有对应的单元测试：

```bash
# 运行所有单元测试
npm run test:unit

# 测试覆盖的模块
tests/unit/
├── templates.test.js      # 模板测试
├── composer.test.js       # 合成器测试
└── svg-utils.test.js      # 工具函数测试
```

#### 测试要点

- **模板测试**：验证参数验证和 SVG 渲染
- **合成器测试**：验证片段组装和画布计算
- **工具测试**：验证 SVG 创建和箭头生成

### 3. System Testing（系统测试）

集成测试验证整体流程：

```bash
# 运行系统测试
npm run test:system

# 测试文件
tests/system/
└── pipeline.test.js       # 流程集成测试
```

#### 测试场景

- Pipeline 实例化
- 模块集成
- 配置验证
- 端到端流程（需要 API）

## 代码结构

### 目录组织

```
src/
├── config/           # 配置
│   └── gemini.js    # Gemini API 配置
├── templates/        # SVG 模板库
│   ├── base.js      # 基类
│   ├── flat.js      # 平面模板
│   └── 3d.js        # 3D 模板
├── modules/          # 核心模块
│   ├── analyzer.js
│   ├── decomposer.js
│   ├── reconstructor.js
│   ├── composer.js
│   └── corrector.js
├── utils/            # 工具函数
│   ├── image.js     # 图像处理
│   └── svg.js       # SVG 工具
└── index.js          # 主入口
```

### 设计模式

1. **模板方法模式**：`SVGTemplate` 基类
2. **策略模式**：不同的 prompt 策略
3. **管道模式**：`SVGReconstructionPipeline`
4. **命令模式**：`InteractiveCorrector` 的历史记录

## 扩展开发

### 添加新模板

1. 在 `src/templates/` 创建新文件或扩展现有文件
2. 继承 `SVGTemplate`
3. 实现必需方法
4. 在 `SubImageReconstructor` 中注册
5. 添加单元测试

示例：

```javascript
// src/templates/custom.js
import { SVGTemplate } from './base.js';

export class CustomShape extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      // ... 其他参数
    };
  }

  render() {
    // 返回 SVG 字符串
  }
}
```

### 添加新模块

1. 在 `src/modules/` 创建新文件
2. 实现核心功能
3. 在 `SVGReconstructionPipeline` 中集成
4. 添加测试

### 自定义 Prompt

1. 在 `prompts/` 创建新的 `.txt` 文件
2. 遵循现有 prompt 的结构
3. 使用 `--prompt` 参数指定

## 调试技巧

### 1. 查看中间结果

```javascript
const pipeline = new SVGReconstructionPipeline();
const result = await pipeline.process('image.jpg');

// 查看结构描述
console.log(JSON.stringify(result.structure, null, 2));

// 查看子图信息
console.log(result.subImages);
```

### 2. 单独测试模块

```javascript
import { ImageAnalyzer } from './src/modules/analyzer.js';

const analyzer = new ImageAnalyzer();
const structure = await analyzer.analyze('image.jpg');
console.log(structure);
```

### 3. 使用演示脚本

```bash
node examples/demo.js
```

这会创建一个不依赖 API 的演示 SVG。

## 性能优化建议

1. **图片预处理**：
   ```javascript
   import { resizeImage } from './src/utils/image.js';
   const base64 = await resizeImage('large.jpg', 1024);
   ```

2. **并行处理子图**：
   ```javascript
   const fragments = await Promise.all(
     subImages.map(img => reconstructor.reconstruct(img))
   );
   ```

3. **缓存结构描述**：
   ```javascript
   // 保存结构描述
   await fs.writeFile('cache/structure.json', JSON.stringify(structure));
   
   // 下次直接加载
   const structure = JSON.parse(await fs.readFile('cache/structure.json'));
   ```

## 贡献指南

1. Fork 项目
2. 创建特性分支
3. 编写代码和测试
4. 确保所有测试通过
5. 提交 Pull Request

## 已知限制

1. **API 依赖**：核心功能依赖 Gemini API
2. **图片质量**：低质量图片可能影响识别
3. **复杂度限制**：极复杂的图可能需要多次修正
4. **免费配额**：Gemini API 有免费额度限制

## 未来改进

- [ ] 支持更多 LLM（OpenAI, Claude）
- [ ] 前端可视化编辑器
- [ ] 更多 3D 模板
- [ ] 批量处理优化
- [ ] 缓存机制
- [ ] 错误恢复策略
