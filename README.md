# 📐 Academic Figure SVG Reconstruction System

科研机制图高保真 SVG 复刻工具

## 项目结构

```
├── src/
│   ├── index.js                 # 主入口
│   ├── config/
│   │   └── gemini.js           # Gemini API 配置
│   ├── templates/
│   │   ├── base.js             # 基础模板类
│   │   ├── flat.js             # 平面结构模板
│   │   └── 3d.js               # 拟三维结构模板
│   ├── modules/
│   │   ├── analyzer.js         # 图像结构解析
│   │   ├── decomposer.js       # 子图拆分
│   │   ├── reconstructor.js    # 子图复刻
│   │   ├── composer.js         # SVG 合成
│   │   └── corrector.js        # 交互修正
│   └── utils/
│       ├── image.js            # 图像处理工具
│       └── svg.js              # SVG 工具函数
├── tests/
│   ├── unit/                   # 单元测试
│   └── system/                 # 系统测试
├── examples/                   # 示例图片
└── output/                     # 输出目录
```

## 安装

```bash
npm install
```

## 使用

```bash
npm run dev
```

## 测试

```bash
# 运行所有测试
npm test

# 单元测试
npm run test:unit

# 系统测试
npm run test:system
```

## 核心思想

- 不追求"一次生成完美 SVG"
- 追求"可修正、可重绘、可演进"
- 通过模板约束避免 LLM 自由画图
- 子图拆分提高细节保真度
