# 使用指南

## 快速开始

### 1. 基本使用

```bash
node src/index.js examples/figure1.jpg
```

这将：
1. 分析图片结构
2. 拆分为子图
3. 复刻每个子图
4. 合成最终 SVG
5. 保存到 `output/final.svg`

### 2. 指定 Prompt

```bash
node src/index.js examples/figure1.jpg --prompt prompts/科研机制.txt
```

使用不同的 prompt 适配不同类型的图：
- `prompts/科研框图.txt`: 标准科研框图
- `prompts/科研机制.txt`: 机制示意图
- `prompts/科研机制-3D框图.txt`: 3D 机制图

### 3. 自定义输出目录

```bash
node src/index.js examples/figure1.jpg --output my-output
```

## 编程使用

### 基础流程

```javascript
import SVGReconstructionPipeline from './src/index.js';

const pipeline = new SVGReconstructionPipeline({
  promptPath: 'prompts/科研框图.txt',
  outputDir: 'output'
});

const result = await pipeline.process('examples/figure1.jpg');
console.log('SVG saved to:', result.finalSVG);
```

### 交互式修正

```javascript
// 第一次生成
const result = await pipeline.process('examples/figure1.jpg');

// 用户反馈修正
const corrected = await pipeline.correct(
  'output/final.svg',
  '左侧的圆柱体需要更立体，顶面应该更明显',
  'cylinder_left_1'
);

console.log('Corrected SVG saved');
```

### 使用模板直接创建

```javascript
import { Cuboid, Cylinder } from './src/templates/3d.js';
import { createSVGDocument } from './src/utils/svg.js';

// 创建立方体
const cuboid = new Cuboid({
  x: 50,
  y: 50,
  width: 100,
  height: 80,
  depth: 30,
  color: '#6BAED6',
  label: '蛋白质变性'
});

// 创建圆柱体
const cylinder = new Cylinder({
  x: 200,
  y: 50,
  width: 60,
  height: 120,
  color: '#FF6B6B',
  label: '酶解'
});

// 组合成 SVG
const content = cuboid.render() + cylinder.render();
const svg = createSVGDocument(content, 400, 300);

// 保存
import { saveSVG } from './src/utils/svg.js';
await saveSVG(svg, 'output/custom.svg');
```

## 高级用法

### 1. 分步执行

```javascript
import { ImageAnalyzer } from './src/modules/analyzer.js';
import { ImageDecomposer } from './src/modules/decomposer.js';
import { SubImageReconstructor } from './src/modules/reconstructor.js';
import { SVGComposer } from './src/modules/composer.js';

// 步骤 1: 分析结构
const analyzer = new ImageAnalyzer();
const structure = await analyzer.analyze('examples/figure1.jpg');

// 步骤 2: 拆分子图
const decomposer = new ImageDecomposer();
const subImages = await decomposer.decompose('examples/figure1.jpg', structure);

// 步骤 3: 复刻子图
const reconstructor = new SubImageReconstructor();
const fragments = await reconstructor.reconstructAll(subImages);

// 步骤 4: 合成 SVG
const composer = new SVGComposer();
fragments.forEach(f => composer.addFragment(f));
const svg = await composer.save(structure, 'output/final.svg');
```

### 2. 自定义模板

```javascript
import { SVGTemplate } from './src/templates/base.js';

class CustomShape extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      size: params.size || 100,
      color: params.color || '#000'
    };
  }

  render() {
    const { x, y, size, color } = this.params;
    return `
      <polygon points="${x},${y} ${x+size},${y} ${x+size/2},${y+size}" 
               fill="${color}" />
    `;
  }
}

// 使用自定义模板
const shape = new CustomShape({ x: 10, y: 10, size: 50, color: '#FF0000' });
console.log(shape.render());
```

### 3. 批量处理

```javascript
import fs from 'fs/promises';
import path from 'path';

const pipeline = new SVGReconstructionPipeline();

// 获取所有图片
const files = await fs.readdir('examples');
const images = files.filter(f => /\.(jpg|png)$/i.test(f));

// 批量处理
for (const image of images) {
  const imagePath = path.join('examples', image);
  const outputDir = path.join('output', path.parse(image).name);
  
  const customPipeline = new SVGReconstructionPipeline({ outputDir });
  await customPipeline.process(imagePath);
  
  console.log(`Processed: ${image}`);
}
```

## 输出文件说明

处理完成后，`output/` 目录包含：

```
output/
├── structure.json          # 结构描述
├── subimages/              # 子图目录
│   ├── region1.jpg
│   ├── region2.jpg
│   └── metadata.json
└── final.svg               # 最终 SVG
```

## 最佳实践

### 1. 图片准备

- **分辨率**: 1024-2048px 最佳
- **格式**: JPEG（文件小）或 PNG（质量高）
- **清晰度**: 确保文字清晰可读
- **背景**: 纯色或简单渐变效果最好

### 2. Prompt 选择

- 标准流程图 → `科研框图.txt`
- 机制示意图（有渐变、弧线）→ `科研机制.txt`
- 3D 结构图 → `科研机制-3D框图.txt`

### 3. 修正策略

- 先整体后局部
- 使用具体的元素 ID
- 描述清晰的问题和期望

### 4. 性能优化

- 大图先缩放到 1024px
- 缓存结构描述结果
- 并行处理多个子图

## 故障排除

### SVG 质量不佳

1. 尝试不同的 prompt
2. 调整图片分辨率
3. 手动修正关键元素

### API 调用失败

1. 检查网络连接
2. 验证 API Key
3. 查看免费配额

### 子图拆分不准确

1. 检查结构描述 JSON
2. 手动调整区域坐标
3. 使用更详细的 prompt
