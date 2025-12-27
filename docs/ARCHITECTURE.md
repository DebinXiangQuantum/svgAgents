# 系统架构文档

## 核心设计理念

本系统采用"结构拆分 → 子图复刻 → 模板约束 → 人机交互修正"的设计思路，不追求一次性生成完美 SVG，而是追求可修正、可重绘、可演进的工程化方案。

## 模块架构

### 1. 图像结构解析模块 (ImageAnalyzer)

**职责**：使用 LLM 理解图片结构，输出结构化描述（JSON），不生成 SVG。

**输入**：
- 原始图片（base64）
- Prompt 模板

**输出**：
```json
{
  "globalBackground": { "type": "gradient", "colors": ["#f6f6f6", "#eaeaea"] },
  "regions": [
    {
      "id": "central_mechanism",
      "type": "container",
      "shape": "circular",
      "position": { "x": 100, "y": 100, "width": 300, "height": 300 },
      "visualProperties": { "fill": "#E3F2FD", "stroke": "#1976D2" },
      "content": "核心机制"
    }
  ],
  "connections": [
    { "from": "region1", "to": "region2", "type": "arrow", "style": "straight" }
  ]
}
```

### 2. 子图拆分模块 (ImageDecomposer)

**职责**：根据结构描述将图片拆分为多个子图区域。

**关键功能**：
- 按区域裁剪图片
- 保存子图及元数据
- 维护相对位置信息

**为什么拆分**：
- LLM 在处理整图时容易忽略细节
- 子图级处理提高保真度
- 支持并行处理

### 3. 子图复刻模块 (SubImageReconstructor)

**职责**：使用 LLM + 模板库复刻每个子图。

**模板约束**：
- LLM 只能选择模板 + 填参数
- 不允许自由画 path
- 降级方案：模板失败时使用默认渲染

**可用模板**：
- 平面：RoundedRectBox, DashedContainer, Circle, LabelTag
- 3D：Cuboid, Cylinder, LayeredBlock

### 4. SVG 合成模块 (SVGComposer)

**职责**：将所有子图 SVG 合成为完整 SVG。

**功能**：
- 片段组装
- 箭头连接
- 画布尺寸计算
- 背景渲染

### 5. 交互修正模块 (InteractiveCorrector)

**职责**：支持用户反馈和局部修正。

**修正方式**：
1. 全局修正：基于自然语言反馈重新生成
2. 参数级修正：只修改特定元素的参数
3. 撤销/重做：维护修正历史

## 数据流

```
原始图片
  ↓
[ImageAnalyzer] → 结构描述 JSON
  ↓
[ImageDecomposer] → 子图列表 + 元数据
  ↓
[SubImageReconstructor] → SVG 片段列表
  ↓
[SVGComposer] → 完整 SVG
  ↓
[InteractiveCorrector] → 修正后的 SVG
```

## 模板系统

### 基类 (SVGTemplate)

所有模板继承自 `SVGTemplate`，必须实现：
- `validateParams(params)`: 参数验证
- `render()`: 渲染 SVG

### 模板参数接口

统一的 JSON 参数格式：
```json
{
  "type": "Cylinder",
  "width": 80,
  "height": 120,
  "depth": 12,
  "color": "#6BAED6",
  "gradient": true,
  "label": "热变性"
}
```

## 错误处理

1. **LLM 调用失败**：使用降级方案（默认模板）
2. **图片裁剪失败**：跳过该区域，记录警告
3. **模板渲染失败**：使用 RoundedRectBox 作为后备
4. **修正失败**：保留原 SVG，返回错误信息

## 性能优化

1. **图片预处理**：调整尺寸降低 API 成本
2. **并行处理**：子图可并行复刻
3. **缓存机制**：结构描述和子图可缓存
4. **增量修正**：只修改变化的部分

## 扩展性

### 添加新模板

1. 继承 `SVGTemplate`
2. 实现 `validateParams` 和 `render`
3. 在 `SubImageReconstructor` 中注册

### 添加新 Prompt

1. 在 `prompts/` 目录创建新文件
2. 使用 `--prompt` 参数指定

### 自定义后处理

在 `SVGComposer.compose()` 后添加自定义逻辑。
