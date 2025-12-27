# API 文档

## SVGReconstructionPipeline

主流程控制器。

### 构造函数

```javascript
const pipeline = new SVGReconstructionPipeline({
  promptPath: 'prompts/科研框图.txt',  // Prompt 文件路径
  outputDir: 'output'                  // 输出目录
});
```

### process(imagePath)

完整流程：从图片到 SVG。

**参数**：
- `imagePath` (string): 输入图片路径

**返回**：
```javascript
{
  structure: Object,      // 结构描述
  subImages: Array,       // 子图列表
  svgFragments: Array,    // SVG 片段
  finalSVG: string        // 最终 SVG
}
```

**示例**：
```javascript
const result = await pipeline.process('examples/figure1.jpg');
console.log(result.finalSVG);
```

### correct(svgPath, feedback, targetElementId)

交互式修正。

**参数**：
- `svgPath` (string): SVG 文件路径
- `feedback` (string): 用户反馈
- `targetElementId` (string, 可选): 目标元素 ID

**返回**：修正后的 SVG 字符串

**示例**：
```javascript
const corrected = await pipeline.correct(
  'output/final.svg',
  '这个柱子不够立体',
  'cylinder_left_2'
);
```

---

## ImageAnalyzer

图像结构解析模块。

### analyze(imagePath)

分析图片结构。

**返回**：结构描述 JSON

### analyzeAndSave(imagePath, outputPath)

分析并保存结构描述。

---

## ImageDecomposer

子图拆分模块。

### decompose(imagePath, structure)

拆分图片为子图。

**参数**：
- `imagePath` (string): 图片路径
- `structure` (Object): 结构描述

**返回**：子图列表

### saveSubImages(outputDir)

保存子图到目录。

---

## SubImageReconstructor

子图复刻模块。

### reconstruct(subImage)

复刻单个子图。

**返回**：SVG 字符串

### reconstructAll(subImages)

批量复刻子图。

**返回**：SVG 片段列表

---

## SVGComposer

SVG 合成模块。

### addFragment(fragment)

添加 SVG 片段。

### compose(structure)

合成完整 SVG。

### save(structure, outputPath)

保存合成的 SVG。

---

## InteractiveCorrector

交互修正模块。

### correct(svgContent, userFeedback, targetElementId)

处理用户修正请求。

### correctParameters(elementId, currentParams, issue, allowedChanges)

参数级修正。

### undo()

撤销上一次修正。

### getHistory()

获取修正历史。

---

## 模板 API

### RoundedRectBox

圆角矩形框。

```javascript
const box = new RoundedRectBox({
  x: 10,
  y: 20,
  width: 100,
  height: 60,
  rx: 5,
  fill: '#E3F2FD',
  stroke: '#1976D2',
  strokeWidth: 2,
  label: 'Test Box',
  fontSize: 14,
  textColor: '#000'
});

const svg = box.render();
```

### Cuboid

立方体（拟三维）。

```javascript
const cuboid = new Cuboid({
  x: 10,
  y: 10,
  width: 80,
  height: 60,
  depth: 20,
  color: '#6BAED6',
  gradient: true,
  label: '热变性',
  fontSize: 14
});
```

### Cylinder

圆柱体。

```javascript
const cylinder = new Cylinder({
  x: 10,
  y: 10,
  width: 60,
  height: 100,
  depth: 15,
  color: '#6BAED6',
  label: '蛋白质'
});
```

---

## 工具函数

### createSVGDocument(content, width, height, background)

创建完整的 SVG 文档。

### createArrow(x1, y1, x2, y2, label, style)

创建箭头连接。

**style**: 'straight' | 'curved'

### imageToBase64(imagePath)

将图片转换为 base64。

### cropImage(imagePath, region)

裁剪图片区域。
