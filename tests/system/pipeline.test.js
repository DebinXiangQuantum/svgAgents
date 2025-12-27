import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';
import fs from 'fs/promises';
import path from 'path';
import { SVGReconstructionPipeline } from '../../src/index.js';
import { RoundedRectBox } from '../../src/templates/flat.js';
import { createSVGDocument } from '../../src/utils/svg.js';

describe('System Integration Tests', () => {
  const testOutputDir = 'tests/system/test-output';
  
  before(async () => {
    // 创建测试输出目录
    await fs.mkdir(testOutputDir, { recursive: true });
    
    // 创建一个简单的测试 SVG 图片（模拟输入）
    const testBox = new RoundedRectBox({
      x: 50,
      y: 50,
      width: 200,
      height: 100,
      label: 'Test Region'
    });
    
    const testSVG = createSVGDocument(testBox.render(), 400, 300);
    await fs.writeFile(`${testOutputDir}/test-input.svg`, testSVG, 'utf-8');
  });

  after(async () => {
    // 清理测试文件
    try {
      await fs.rm(testOutputDir, { recursive: true, force: true });
    } catch (error) {
      console.warn('Failed to clean up test directory:', error.message);
    }
  });

  it('should create pipeline instance', () => {
    const pipeline = new SVGReconstructionPipeline({
      outputDir: testOutputDir
    });
    
    assert.ok(pipeline.analyzer);
    assert.ok(pipeline.decomposer);
    assert.ok(pipeline.reconstructor);
    assert.ok(pipeline.composer);
    assert.ok(pipeline.corrector);
  });

  it('should have all required modules', () => {
    const pipeline = new SVGReconstructionPipeline();
    
    assert.strictEqual(typeof pipeline.analyzer.analyze, 'function');
    assert.strictEqual(typeof pipeline.decomposer.decompose, 'function');
    assert.strictEqual(typeof pipeline.reconstructor.reconstruct, 'function');
    assert.strictEqual(typeof pipeline.composer.compose, 'function');
    assert.strictEqual(typeof pipeline.corrector.correct, 'function');
  });

  it('should validate configuration', () => {
    const config = {
      promptPath: 'prompts/科研框图.txt',
      outputDir: 'custom-output'
    };
    
    const pipeline = new SVGReconstructionPipeline(config);
    assert.strictEqual(pipeline.config.promptPath, config.promptPath);
    assert.strictEqual(pipeline.config.outputDir, config.outputDir);
  });
});

describe('Module Integration', () => {
  it('should integrate composer with templates', async () => {
    const { SVGComposer } = await import('../../src/modules/composer.js');
    const { RoundedRectBox } = await import('../../src/templates/flat.js');
    
    const composer = new SVGComposer();
    const box = new RoundedRectBox({ x: 0, y: 0, width: 100, height: 100, label: 'Test' });
    
    composer.addFragment({
      id: 'test',
      svg: box.render(),
      position: { x: 0, y: 0, width: 100, height: 100 }
    });
    
    const structure = { globalBackground: { colors: ['#fff'] }, connections: [] };
    const svg = composer.compose(structure);
    
    assert.ok(svg.includes('Test'));
  });
});
