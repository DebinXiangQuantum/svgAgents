/**
 * 测试 Puter.js 在 Node.js 环境中的可用性
 */

import puterAdapter from './src/config/puter-adapter.js';
import fs from 'fs/promises';

console.log('🧪 测试 Puter.js 适配器\n');

async function runTests() {
  let passed = 0;
  let failed = 0;

  // 测试 1: 基础文本生成
  console.log('测试 1: 基础文本生成...');
  try {
    const response = await puterAdapter.chat(
      '用一句话解释什么是黑洞',
      null,
      { model: 'gemini-3-flash-preview' }
    );
    
    if (response && response.length > 0) {
      console.log('✅ 通过');
      console.log(`   响应: ${response.substring(0, 100)}...\n`);
      passed++;
    } else {
      throw new Error('响应为空');
    }
  } catch (error) {
    console.log('❌ 失败');
    console.log(`   错误: ${error.message}\n`);
    failed++;
  }

  // 测试 2: JSON 输出
  console.log('测试 2: JSON 输出...');
  try {
    const prompt = `
请输出以下 JSON 格式：
{
  "test": "success",
  "regions": [
    {"id": "region1", "type": "container"}
  ]
}

只输出 JSON，不要其他内容。
    `;
    
    const response = await puterAdapter.chat(prompt, null, {
      model: 'gemini-3-flash-preview'
    });
    
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      console.log('✅ 通过');
      console.log(`   JSON: ${JSON.stringify(parsed, null, 2)}\n`);
      passed++;
    } else {
      throw new Error('无法提取 JSON');
    }
  } catch (error) {
    console.log('❌ 失败');
    console.log(`   错误: ${error.message}\n`);
    failed++;
  }

  // 测试 3: 图片分析（使用在线图片）
  console.log('测试 3: 图片分析（在线图片）...');
  try {
    const response = await puterAdapter.chat(
      '描述这张图片',
      'https://assets.puter.site/doge.jpeg',
      { model: 'gemini-3-flash-preview' }
    );
    
    if (response && response.length > 0) {
      console.log('✅ 通过');
      console.log(`   响应: ${response.substring(0, 100)}...\n`);
      passed++;
    } else {
      throw new Error('响应为空');
    }
  } catch (error) {
    console.log('❌ 失败');
    console.log(`   错误: ${error.message}\n`);
    failed++;
  }

  // 测试 4: 本地图片分析
  console.log('测试 4: 本地图片分析...');
  try {
    // 检查测试图片是否存在
    try {
      await fs.access('output/test-image.png');
    } catch {
      console.log('⚠️  测试图片不存在，跳过\n');
      return;
    }

    const response = await puterAdapter.analyzeImage(
      'output/test-image.png',
      '详细描述这张图片中的内容',
      'gemini-3-flash-preview'
    );
    
    if (response && response.length > 0) {
      console.log('✅ 通过');
      console.log(`   响应: ${response.substring(0, 100)}...\n`);
      passed++;
    } else {
      throw new Error('响应为空');
    }
  } catch (error) {
    console.log('❌ 失败');
    console.log(`   错误: ${error.message}\n`);
    failed++;
  }

  // 总结
  console.log('═══════════════════════════════════════');
  console.log(`✅ 通过: ${passed}`);
  console.log(`❌ 失败: ${failed}`);
  console.log(`📊 总计: ${passed + failed}`);
  console.log(`📈 通过率: ${((passed / (passed + failed)) * 100).toFixed(1)}%`);
  console.log('═══════════════════════════════════════\n');

  if (failed === 0) {
    console.log('🎉 所有测试通过！Puter.js 适配器工作正常！');
    console.log('✅ 可以使用 Puter.js 替代 Gemini API Key');
  } else {
    console.log('⚠️  部分测试失败，需要检查 Puter.js 适配器');
  }
}

runTests().catch(error => {
  console.error('❌ 测试失败:', error);
  process.exit(1);
});
