import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { SVGReconstructionPipeline } from '../../src/index.js';
import { RoundedRectBox, Circle } from '../../src/templates/flat.js';
import { Cuboid, Cylinder } from '../../src/templates/3d.js';
import { createSVGDocument } from '../../src/utils/svg.js';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('完整流程集成测试', () => {
  const testDir = path.join(__dirname, 'test-data');
  const testImagePath = path.join(testDir, 'test-figure.png');
  const outputDir = path.join(testDir, 'output');

  before(async () => {
    // 创建测试目录
    await fs.mkdir(testDir, { recursive: true });
    await fs.mkdir(outputDir, { recursive: true });

    // 创建测试图片（使用 SVG 转 PNG）
    console.log('📝 创建测试图片...');
    
    const testSVG = createTestSVG();
    const svgBuffer = Buffer.from(testSVG);
    
    // 使用 sharp 将 SVG 转为 PNG
    await sharp(svgBuffer)
      .png()
      .toFile(testImagePath);
    
    console.log('✅ 测试图片创建完成');
  });

  after(async () => {
    // 清理测试文件
    try {
      await fs.rm(testDir, { recursive: true, force: true });
      console.log('🧹 测试文件已清理');
    } catch (error) {
      console.warn('清理失败:', error.message);
    }
  });

  it('应该能够创建 Pipeline 实例', () => {
    const pipeline = new SVGReconstructionPipeline({
      outputDir: outputDir
    });

    assert.ok(pipeline);
    assert.ok(pipeline.analyzer);
    assert.ok(pipeline.decomposer);
    assert.ok(pipeline.reconstructor);
    assert.ok(pipeline.composer);
    assert.ok(pipeline.corrector);
  });

  it('应该能够分析图片结构（模拟）', async () => {
    // 注意：这个测试需要真实的 API Key 才能运行
    // 这里我们只测试模块是否正确初始化
    const pipeline = new SVGReconstructionPipeline({
      outputDir: outputDir
    });

    assert.strictEqual(typeof pipeline.analyzer.analyze, 'function');
    console.log('✅ 分析器模块正常');
  });

  it('应该能够使用模板生成 SVG', () => {
    const box = new RoundedRectBox({
      x: 10,
      y: 10,
      width: 100,
      height: 60,
      label: '测试框'
    });

    const svg = box.render();
    assert.ok(svg.includes('<rect'));
    assert.ok(svg.includes('测试框'));
    console.log('✅ 模板渲染正常');
  });

  it('应该能够合成多个模板', () => {
    const box = new RoundedRectBox({
      x: 10,
      y: 10,
      width: 100,
      height: 60,
      label: '框1'
    });

    const circle = new Circle({
      cx: 200,
      cy: 50,
      r: 30,
      label: '圆'
    });

    const content = box.render() + circle.render();
    const svg = createSVGDocument(content, 400, 300);

    assert.ok(svg.includes('框1'));
    assert.ok(svg.includes('圆'));
    assert.ok(svg.includes('<svg'));
    console.log('✅ SVG 合成正常');
  });

  it('应该能够保存 SVG 文件', async () => {
    const box = new RoundedRectBox({
      x: 10,
      y: 10,
      width: 100,
      height: 60,
      label: '测试'
    });

    const svg = createSVGDocument(box.render(), 200, 150);
    const outputPath = path.join(outputDir, 'test-output.svg');

    await fs.writeFile(outputPath, svg, 'utf-8');

    const exists = await fs.access(outputPath).then(() => true).catch(() => false);
    assert.ok(exists);
    console.log('✅ SVG 文件保存成功');
  });

  it('应该能够读取和验证 SVG 内容', async () => {
    const outputPath = path.join(outputDir, 'test-output.svg');
    const content = await fs.readFile(outputPath, 'utf-8');

    assert.ok(content.includes('<?xml'));
    assert.ok(content.includes('<svg'));
    assert.ok(content.includes('</svg>'));
    console.log('✅ SVG 内容验证通过');
  });
});

// 创建测试用的 SVG
function createTestSVG() {
  const box1 = new RoundedRectBox({
    x: 50,
    y: 50,
    width: 150,
    height: 80,
    fill: '#E3F2FD',
    stroke: '#1976D2',
    label: '蛋白质'
  });

  const cylinder = new Cylinder({
    x: 250,
    y: 50,
    width: 80,
    height: 120,
    color: '#FF6B6B',
    label: '酶解'
  });

  const circle = new Circle({
    cx: 450,
    cy: 100,
    r: 50,
    fill: '#FFF9C4',
    stroke: '#FBC02D',
    label: '核心'
  });

  const content = box1.render() + cylinder.render() + circle.render();
  return createSVGDocument(content, 600, 300, '#f5f5f5');
}
