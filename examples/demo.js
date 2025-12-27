/**
 * 演示脚本：展示如何使用模板直接创建 SVG
 * 不依赖 Gemini API，可以直接运行
 */

import { RoundedRectBox, DashedContainer, Circle } from '../src/templates/flat.js';
import { Cuboid, Cylinder, LayeredBlock } from '../src/templates/3d.js';
import { createSVGDocument, createArrow, saveSVG } from '../src/utils/svg.js';
import fs from 'fs/promises';

async function createDemoSVG() {
  console.log('🎨 Creating demo SVG...\n');

  let content = '';

  // 1. 创建虚线容器
  const container = new DashedContainer({
    x: 20,
    y: 20,
    width: 760,
    height: 560,
    label: '科研机制示意图'
  });
  content += container.render();

  // 2. 创建立方体
  const cuboid1 = new Cuboid({
    x: 80,
    y: 100,
    width: 100,
    height: 80,
    depth: 30,
    color: '#6BAED6',
    label: '蛋白质'
  });
  content += cuboid1.render();

  // 3. 创建圆柱体
  const cylinder1 = new Cylinder({
    x: 300,
    y: 100,
    width: 80,
    height: 150,
    depth: 20,
    color: '#FF6B6B',
    label: '酶解'
  });
  content += cylinder1.render();

  // 4. 创建层叠块
  const layered = new LayeredBlock({
    x: 520,
    y: 100,
    width: 150,
    layerHeight: 40,
    layers: 4,
    color: '#4CAF50',
    labels: ['淀粉', '直链淀粉', '支链淀粉', '抗性淀粉']
  });
  content += layered.render();

  // 5. 创建圆形
  const circle1 = new Circle({
    cx: 400,
    cy: 400,
    r: 60,
    fill: '#FFF9C4',
    stroke: '#FBC02D',
    label: '核心机制'
  });
  content += circle1.render();

  // 6. 创建小框
  const box1 = new RoundedRectBox({
    x: 100,
    y: 350,
    width: 120,
    height: 50,
    fill: '#E1BEE7',
    stroke: '#8E24AA',
    label: '热变性'
  });
  content += box1.render();

  const box2 = new RoundedRectBox({
    x: 560,
    y: 350,
    width: 120,
    height: 50,
    fill: '#FFCCBC',
    stroke: '#E64A19',
    label: '冷却'
  });
  content += box2.render();

  // 7. 添加箭头连接
  content += createArrow(130, 180, 340, 200, '作用', 'straight');
  content += createArrow(380, 250, 400, 340, '产生', 'straight');
  content += createArrow(220, 375, 340, 400, '促进', 'curved');
  content += createArrow(460, 400, 560, 375, '抑制', 'curved');

  // 8. 创建完整 SVG
  const svg = createSVGDocument(content, 800, 600, '#f5f5f5');

  // 9. 保存
  await fs.mkdir('output', { recursive: true });
  await saveSVG(svg, 'output/demo.svg');

  console.log('✅ Demo SVG created: output/demo.svg');
  console.log('\n包含的元素：');
  console.log('  - 1 个虚线容器');
  console.log('  - 1 个立方体（蛋白质）');
  console.log('  - 1 个圆柱体（酶解）');
  console.log('  - 1 个层叠块（淀粉类型）');
  console.log('  - 1 个圆形（核心机制）');
  console.log('  - 2 个圆角矩形（热变性、冷却）');
  console.log('  - 4 个箭头连接\n');
}

// 运行演示
createDemoSVG().catch(console.error);
