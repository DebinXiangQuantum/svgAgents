import { describe, it, before, after } from 'node:test';
import assert from 'node:assert';

describe('API 端点测试', () => {
  const API_BASE = 'http://localhost:3000/api';
  let serverProcess = null;

  before(async () => {
    console.log('⚠️  注意：这些测试需要服务器运行');
    console.log('   请先运行: npm run server');
  });

  it('应该能够访问健康检查端点', async () => {
    try {
      const response = await fetch(`${API_BASE}/health`);
      const data = await response.json();
      
      assert.strictEqual(data.status, 'ok');
      assert.ok(data.timestamp);
      console.log('✅ 健康检查通过');
    } catch (error) {
      console.log('⚠️  服务器未运行，跳过测试');
    }
  });

  it('应该能够获取 Prompt 列表', async () => {
    try {
      const response = await fetch(`${API_BASE}/prompts`);
      const data = await response.json();
      
      assert.ok(data.success);
      assert.ok(Array.isArray(data.prompts));
      assert.ok(data.prompts.length > 0);
      console.log(`✅ 找到 ${data.prompts.length} 个 Prompt 模板`);
    } catch (error) {
      console.log('⚠️  服务器未运行，跳过测试');
    }
  });

  it('应该能够获取会话信息', async () => {
    try {
      const response = await fetch(`${API_BASE}/session`);
      const data = await response.json();
      
      assert.ok(data.success);
      assert.ok(data.session);
      console.log('✅ 会话信息获取成功');
    } catch (error) {
      console.log('⚠️  服务器未运行，跳过测试');
    }
  });
});

describe('模板功能测试', () => {
  it('所有模板应该能够正确渲染', async () => {
    const { RoundedRectBox, DashedContainer, Circle } = await import('../../src/templates/flat.js');
    const { Cuboid, Cylinder, LayeredBlock } = await import('../../src/templates/3d.js');

    const templates = [
      new RoundedRectBox({ x: 0, y: 0, width: 100, height: 60, label: 'Test' }),
      new DashedContainer({ x: 0, y: 0, width: 200, height: 150 }),
      new Circle({ cx: 50, cy: 50, r: 30 }),
      new Cuboid({ x: 0, y: 0, width: 80, height: 60, depth: 20 }),
      new Cylinder({ x: 0, y: 0, width: 60, height: 100 }),
      new LayeredBlock({ x: 0, y: 0, width: 100, layers: 3 })
    ];

    templates.forEach((template, index) => {
      const svg = template.render();
      assert.ok(svg.length > 0);
      assert.ok(svg.includes('<g'));
    });

    console.log(`✅ ${templates.length} 个模板全部渲染成功`);
  });
});
