/**
 * 服务器 API 测试脚本
 */

const API_BASE = 'http://localhost:3000/api';

console.log('🧪 测试服务器 API\n');

async function testAPI() {
  let passed = 0;
  let failed = 0;

  // 测试 1: 健康检查
  try {
    console.log('测试 1: 健康检查...');
    const response = await fetch(`${API_BASE}/health`);
    const data = await response.json();
    
    if (data.status === 'ok') {
      console.log('✅ 健康检查通过');
      console.log(`   时间戳: ${data.timestamp}\n`);
      passed++;
    } else {
      throw new Error('状态不正确');
    }
  } catch (error) {
    console.log(`❌ 健康检查失败: ${error.message}\n`);
    failed++;
  }

  // 测试 2: 获取 Prompt 列表
  try {
    console.log('测试 2: 获取 Prompt 列表...');
    const response = await fetch(`${API_BASE}/prompts`);
    const data = await response.json();
    
    if (data.success && Array.isArray(data.prompts)) {
      console.log('✅ Prompt 列表获取成功');
      console.log(`   找到 ${data.prompts.length} 个 Prompt:`);
      data.prompts.forEach(p => {
        console.log(`   - ${p.displayName}`);
      });
      console.log();
      passed++;
    } else {
      throw new Error('数据格式不正确');
    }
  } catch (error) {
    console.log(`❌ 获取 Prompt 列表失败: ${error.message}\n`);
    failed++;
  }

  // 测试 3: 获取会话信息
  try {
    console.log('测试 3: 获取会话信息...');
    const response = await fetch(`${API_BASE}/session`);
    const data = await response.json();
    
    if (data.success && data.session) {
      console.log('✅ 会话信息获取成功');
      console.log(`   会话 ID: ${data.session.sessionId || '无'}`);
      console.log(`   有图片: ${data.session.hasImage}`);
      console.log(`   有 SVG: ${data.session.hasSVG}\n`);
      passed++;
    } else {
      throw new Error('数据格式不正确');
    }
  } catch (error) {
    console.log(`❌ 获取会话信息失败: ${error.message}\n`);
    failed++;
  }

  // 测试 4: 测试图片上传（使用测试图片）
  try {
    console.log('测试 4: 测试图片上传...');
    
    // 检查测试图片是否存在
    const fs = await import('fs/promises');
    const testImagePath = 'output/test-image.png';
    
    try {
      await fs.access(testImagePath);
    } catch {
      console.log('⚠️  测试图片不存在，跳过上传测试\n');
      return;
    }

    const FormData = (await import('formdata-node')).FormData;
    const { fileFromPath } = await import('formdata-node/file-from-path');
    
    const formData = new FormData();
    formData.append('image', await fileFromPath(testImagePath));
    formData.append('promptPath', 'prompts/科研框图.txt');

    console.log('   上传图片中...');
    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData
    });

    const data = await response.json();
    
    if (data.success) {
      console.log('✅ 图片上传成功');
      console.log(`   会话 ID: ${data.sessionId}`);
      console.log(`   发现区域: ${data.structure?.regions?.length || 0}\n`);
      passed++;
    } else {
      throw new Error(data.error || '上传失败');
    }
  } catch (error) {
    console.log(`❌ 图片上传失败: ${error.message}\n`);
    failed++;
  }

  // 总结
  console.log('═══════════════════════════════════════');
  console.log(`✅ 通过: ${passed}`);
  console.log(`❌ 失败: ${failed}`);
  console.log(`📊 总计: ${passed + failed}`);
  console.log('═══════════════════════════════════════\n');

  if (failed === 0) {
    console.log('🎉 所有 API 测试通过！');
    console.log('🌐 请在浏览器中访问: http://localhost:3000');
  }
}

testAPI().catch(error => {
  console.error('❌ 测试失败:', error);
});
