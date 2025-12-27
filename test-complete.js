/**
 * 完整的端到端测试脚本
 * 测试所有功能，包括 LLM 调用
 */

import { SVGReconstructionPipeline } from './src/index.js';
import { RoundedRectBox, Circle, DashedContainer } from './src/templates/flat.js';
import { Cuboid, Cylinder, LayeredBlock } from './src/templates/3d.js';
import { createSVGDocument, createArrow, saveSVG } from './src/utils/svg.js';
import { imageToBase64, getImageDimensions } from './src/utils/image.js';
import fs from 'fs/promises';
import sharp from 'sharp';

console.log('🧪 开始完整测试流程\n');

// 测试计数器
let testsPassed = 0;
let testsFailed = 0;

function logTest(name, passed, details = '') {
  if (passed) {
    console.log(`✅ ${name}`);
    if (details) console.log(`   ${details}`);
    testsPassed++;
  } else {
    console.log(`❌ ${name}`);
    if (details) console.log(`   错误: ${details}`);
    testsFailed++;
  }
}

async function runTests() {
  console.log('═══════════════════════════════════════════════════════');
  console.log('第 1 部分: 模板系统测试（不需要 LLM）');
  console.log('═══════════════════════════════════════════════════════\n');

  // 测试 1: 平面模板
  try {
    const box = new RoundedRectBox({
      x: 10, y: 10, width: 100, height: 60,
      label: '测试框', fill: '#E3F2FD', stroke: '#1976D2'
    });
    const svg = box.render();
    logTest('测试 1: RoundedRectBox 渲染', 
      svg.includes('<rect') && svg.includes('测试框'),
      '矩形框渲染正常');
  } catch (error) {
    logTest('测试 1: RoundedRectBox 渲染', false, error.message);
  }

  // 测试 2: 圆形模板
  try {
    const circle = new Circle({
      cx: 100, cy: 100, r: 50,
      label: '圆形', fill: '#FFF9C4', stroke: '#FBC02D'
    });
    const svg = circle.render();
    logTest('测试 2: Circle 渲染',
      svg.includes('<circle') && svg.includes('圆形'),
      '圆形渲染正常');
  } catch (error) {
    logTest('测试 2: Circle 渲染', false, error.message);
  }

  // 测试 3: 虚线容器
  try {
    const container = new DashedContainer({
      x: 0, y: 0, width: 200, height: 150,
      label: '容器'
    });
    const svg = container.render();
    logTest('测试 3: DashedContainer 渲染',
      svg.includes('stroke-dasharray') && svg.includes('容器'),
      '虚线容器渲染正常');
  } catch (error) {
    logTest('测试 3: DashedContainer 渲染', false, error.message);
  }

  // 测试 4: 立方体
  try {
    const cuboid = new Cuboid({
      x: 10, y: 10, width: 80, height: 60, depth: 20,
      color: '#6BAED6', label: '立方体'
    });
    const svg = cuboid.render();
    logTest('测试 4: Cuboid 渲染',
      svg.includes('<path') && svg.includes('立方体'),
      '立方体渲染正常');
  } catch (error) {
    logTest('测试 4: Cuboid 渲染', false, error.message);
  }

  // 测试 5: 圆柱体
  try {
    const cylinder = new Cylinder({
      x: 10, y: 10, width: 60, height: 100,
      color: '#FF6B6B', label: '圆柱'
    });
    const svg = cylinder.render();
    logTest('测试 5: Cylinder 渲染',
      svg.includes('<ellipse') && svg.includes('圆柱'),
      '圆柱体渲染正常');
  } catch (error) {
    logTest('测试 5: Cylinder 渲染', false, error.message);
  }

  // 测试 6: 层叠块
  try {
    const layered = new LayeredBlock({
      x: 10, y: 10, width: 100, layers: 3,
      color: '#4CAF50', labels: ['层1', '层2', '层3']
    });
    const svg = layered.render();
    logTest('测试 6: LayeredBlock 渲染',
      svg.includes('层1') && svg.includes('层2') && svg.includes('层3'),
      '层叠块渲染正常');
  } catch (error) {
    logTest('测试 6: LayeredBlock 渲染', false, error.message);
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('第 2 部分: SVG 工具函数测试');
  console.log('═══════════════════════════════════════════════════════\n');

  // 测试 7: 创建 SVG 文档
  try {
    const content = '<rect x="0" y="0" width="100" height="100" />';
    const svg = createSVGDocument(content, 400, 300);
    logTest('测试 7: 创建 SVG 文档',
      svg.includes('<?xml') && svg.includes('<svg') && svg.includes('viewBox'),
      'SVG 文档结构正确');
  } catch (error) {
    logTest('测试 7: 创建 SVG 文档', false, error.message);
  }

  // 测试 8: 创建箭头
  try {
    const arrow = createArrow(10, 10, 100, 100, '测试箭头', 'straight');
    logTest('测试 8: 创建直线箭头',
      arrow.includes('<line') && arrow.includes('测试箭头'),
      '直线箭头创建正常');
  } catch (error) {
    logTest('测试 8: 创建直线箭头', false, error.message);
  }

  // 测试 9: 创建弧形箭头
  try {
    const arrow = createArrow(10, 10, 100, 100, '弧形', 'curved');
    logTest('测试 9: 创建弧形箭头',
      arrow.includes('<path') && arrow.includes('弧形'),
      '弧形箭头创建正常');
  } catch (error) {
    logTest('测试 9: 创建弧形箭头', false, error.message);
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('第 3 部分: 完整 SVG 生成测试');
  console.log('═══════════════════════════════════════════════════════\n');

  // 测试 10: 生成完整的演示 SVG
  try {
    await fs.mkdir('output', { recursive: true });
    
    let content = '';
    
    // 添加容器
    const container = new DashedContainer({
      x: 20, y: 20, width: 760, height: 560,
      label: '测试图'
    });
    content += container.render();
    
    // 添加立方体
    const cuboid = new Cuboid({
      x: 80, y: 100, width: 100, height: 80, depth: 30,
      color: '#6BAED6', label: '蛋白质'
    });
    content += cuboid.render();
    
    // 添加圆柱体
    const cylinder = new Cylinder({
      x: 300, y: 100, width: 80, height: 150,
      color: '#FF6B6B', label: '酶解'
    });
    content += cylinder.render();
    
    // 添加圆形
    const circle = new Circle({
      cx: 400, cy: 400, r: 60,
      fill: '#FFF9C4', stroke: '#FBC02D', label: '核心'
    });
    content += circle.render();
    
    // 添加箭头
    content += createArrow(130, 180, 340, 200, '作用', 'straight');
    content += createArrow(380, 250, 400, 340, '产生', 'straight');
    
    const svg = createSVGDocument(content, 800, 600, '#f5f5f5');
    await saveSVG(svg, 'output/test-complete.svg');
    
    // 验证文件存在
    const exists = await fs.access('output/test-complete.svg')
      .then(() => true)
      .catch(() => false);
    
    logTest('测试 10: 生成完整 SVG',
      exists,
      '文件已保存到 output/test-complete.svg');
  } catch (error) {
    logTest('测试 10: 生成完整 SVG', false, error.message);
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('第 4 部分: 图像处理测试');
  console.log('═══════════════════════════════════════════════════════\n');

  // 测试 11: 创建测试图片
  try {
    const testSVG = createSVGDocument(
      new RoundedRectBox({ x: 50, y: 50, width: 200, height: 100, label: '测试' }).render(),
      400, 300
    );
    
    await sharp(Buffer.from(testSVG))
      .png()
      .toFile('output/test-image.png');
    
    const exists = await fs.access('output/test-image.png')
      .then(() => true)
      .catch(() => false);
    
    logTest('测试 11: 创建测试图片',
      exists,
      '测试图片已创建: output/test-image.png');
  } catch (error) {
    logTest('测试 11: 创建测试图片', false, error.message);
  }

  // 测试 12: 读取图片尺寸
  try {
    const dimensions = await getImageDimensions('output/test-image.png');
    logTest('测试 12: 读取图片尺寸',
      dimensions.width > 0 && dimensions.height > 0,
      `尺寸: ${dimensions.width}x${dimensions.height}`);
  } catch (error) {
    logTest('测试 12: 读取图片尺寸', false, error.message);
  }

  // 测试 13: 图片转 Base64
  try {
    const base64 = await imageToBase64('output/test-image.png');
    logTest('测试 13: 图片转 Base64',
      base64.length > 0,
      `Base64 长度: ${base64.length} 字符`);
  } catch (error) {
    logTest('测试 13: 图片转 Base64', false, error.message);
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('第 5 部分: Pipeline 模块测试');
  console.log('═══════════════════════════════════════════════════════\n');

  // 测试 14: 创建 Pipeline 实例
  try {
    const pipeline = new SVGReconstructionPipeline({
      outputDir: 'output/test-pipeline'
    });
    
    logTest('测试 14: 创建 Pipeline 实例',
      pipeline && pipeline.analyzer && pipeline.composer,
      'Pipeline 所有模块已初始化');
  } catch (error) {
    logTest('测试 14: 创建 Pipeline 实例', false, error.message);
  }

  console.log('\n═══════════════════════════════════════════════════════');
  console.log('第 6 部分: LLM 调用测试（需要 API Key）');
  console.log('═══════════════════════════════════════════════════════\n');

  // 测试 15: 检查 API Key
  try {
    const apiKey = process.env.Gemini_APIKEY;
    if (!apiKey) {
      logTest('测试 15: 检查 API Key', false, 
        'API Key 未配置，请在 .env 文件中设置 Gemini_APIKEY');
    } else {
      logTest('测试 15: 检查 API Key', true,
        `API Key 已配置 (${apiKey.substring(0, 10)}...)`);
      
      // 测试 16: 调用 LLM 分析图片
      console.log('\n⏳ 正在调用 Gemini API 分析图片...');
      try {
        const pipeline = new SVGReconstructionPipeline({
          outputDir: 'output/test-llm'
        });
        
        const structure = await pipeline.analyzer.analyze('output/test-image.png');
        
        logTest('测试 16: LLM 图片分析',
          structure && structure.regions,
          `分析完成，发现 ${structure.regions?.length || 0} 个区域`);
        
        // 保存结构描述
        await fs.mkdir('output/test-llm', { recursive: true });
        await fs.writeFile(
          'output/test-llm/structure.json',
          JSON.stringify(structure, null, 2),
          'utf-8'
        );
        console.log('   结构描述已保存到: output/test-llm/structure.json');
        
      } catch (error) {
        logTest('测试 16: LLM 图片分析', false, error.message);
      }
    }
  } catch (error) {
    logTest('测试 15: 检查 API Key', false, error.message);
  }

  // 最终统计
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('测试完成');
  console.log('═══════════════════════════════════════════════════════\n');
  console.log(`✅ 通过: ${testsPassed}`);
  console.log(`❌ 失败: ${testsFailed}`);
  console.log(`📊 总计: ${testsPassed + testsFailed}`);
  console.log(`📈 通过率: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%\n`);

  if (testsFailed === 0) {
    console.log('🎉 所有测试通过！');
  } else {
    console.log('⚠️  部分测试失败，请检查错误信息');
  }
}

// 运行测试
runTests().catch(error => {
  console.error('❌ 测试运行失败:', error);
  process.exit(1);
});
