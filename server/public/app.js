// API 基础 URL
const API_BASE = 'http://localhost:3000/api';

// 全局状态
let currentSession = {
  sessionId: null,
  structure: null,
  svgContent: null,
  selectedElementId: null
};

// DOM 元素
const elements = {
  uploadArea: document.getElementById('uploadArea'),
  fileInput: document.getElementById('fileInput'),
  promptSelect: document.getElementById('promptSelect'),
  analyzeBtn: document.getElementById('analyzeBtn'),
  generateBtn: document.getElementById('generateBtn'),
  correctBtn: document.getElementById('correctBtn'),
  undoBtn: document.getElementById('undoBtn'),
  downloadBtn: document.getElementById('downloadBtn'),
  feedbackInput: document.getElementById('feedbackInput'),
  elementIdInput: document.getElementById('elementIdInput'),
  previewContainer: document.getElementById('previewContainer'),
  svgDisplay: document.getElementById('svgDisplay'),
  statusPanel: document.getElementById('statusPanel'),
  correctionPanel: document.getElementById('correctionPanel'),
  downloadPanel: document.getElementById('downloadPanel'),
  structurePanel: document.getElementById('structurePanel'),
  structureInfo: document.getElementById('structureInfo'),
  sessionId: document.getElementById('sessionId'),
  regionCount: document.getElementById('regionCount'),
  correctionCount: document.getElementById('correctionCount'),
  logContent: document.getElementById('logContent'),
  clearLogBtn: document.getElementById('clearLogBtn'),
  loadingOverlay: document.getElementById('loadingOverlay'),
  loadingText: document.getElementById('loadingText'),
  zoomInBtn: document.getElementById('zoomInBtn'),
  zoomOutBtn: document.getElementById('zoomOutBtn'),
  resetZoomBtn: document.getElementById('resetZoomBtn')
};

// 日志系统
function log(message, type = 'info') {
  const time = new Date().toLocaleTimeString();
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  entry.innerHTML = `<span class="log-time">${time}</span>${message}`;
  elements.logContent.insertBefore(entry, elements.logContent.firstChild);
  
  // 限制日志数量
  while (elements.logContent.children.length > 50) {
    elements.logContent.removeChild(elements.logContent.lastChild);
  }
}

// 显示/隐藏加载遮罩
function showLoading(text = '处理中...') {
  elements.loadingText.textContent = text;
  elements.loadingOverlay.style.display = 'flex';
}

function hideLoading() {
  elements.loadingOverlay.style.display = 'none';
}

// 文件上传处理
elements.uploadArea.addEventListener('click', () => {
  elements.fileInput.click();
});

elements.fileInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (file) {
    await uploadAndAnalyze(file);
  }
});

// 拖拽上传
elements.uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  elements.uploadArea.classList.add('dragover');
});

elements.uploadArea.addEventListener('dragleave', () => {
  elements.uploadArea.classList.remove('dragover');
});

elements.uploadArea.addEventListener('drop', async (e) => {
  e.preventDefault();
  elements.uploadArea.classList.remove('dragover');
  
  const file = e.dataTransfer.files[0];
  if (file && file.type.startsWith('image/')) {
    await uploadAndAnalyze(file);
  } else {
    log('请上传图片文件', 'error');
  }
});

// 上传并分析图片
async function uploadAndAnalyze(file) {
  try {
    showLoading('上传并分析图片...');
    log(`📤 上传图片: ${file.name}`, 'info');

    const formData = new FormData();
    formData.append('image', file);
    formData.append('promptPath', elements.promptSelect.value);

    const response = await fetch(`${API_BASE}/upload`, {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (data.success) {
      currentSession.sessionId = data.sessionId;
      currentSession.structure = data.structure;

      // 更新 UI
      elements.statusPanel.style.display = 'block';
      elements.sessionId.textContent = data.sessionId;
      elements.regionCount.textContent = data.structure.regions?.length || 0;
      
      elements.analyzeBtn.disabled = false;
      elements.generateBtn.disabled = false;

      // 显示结构信息
      displayStructureInfo(data.structure);

      log('✅ 图片分析完成', 'success');
      log(`📊 发现 ${data.structure.regions?.length || 0} 个区域`, 'info');
    } else {
      throw new Error(data.error || '上传失败');
    }
  } catch (error) {
    log(`❌ 上传失败: ${error.message}`, 'error');
    alert(`上传失败: ${error.message}`);
  } finally {
    hideLoading();
  }
}

// 显示结构信息
function displayStructureInfo(structure) {
  elements.structurePanel.style.display = 'block';
  
  let html = '<ul style="list-style: none; padding: 0;">';
  
  if (structure.regions) {
    structure.regions.forEach((region, index) => {
      html += `
        <li style="margin-bottom: 8px;">
          <strong>${index + 1}. ${region.id}</strong>
          <div style="margin-left: 16px; font-size: 0.85rem;">
            类型: ${region.type} | 形状: ${region.shape}
          </div>
        </li>
      `;
    });
  }
  
  html += '</ul>';
  elements.structureInfo.innerHTML = html;
}

// 生成 SVG
elements.generateBtn.addEventListener('click', async () => {
  try {
    showLoading('生成 SVG...');
    log('🎨 开始生成 SVG', 'info');

    const response = await fetch(`${API_BASE}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await response.json();

    if (data.success) {
      currentSession.svgContent = data.svg;
      displaySVG(data.svg);

      // 显示修正和下载面板
      elements.correctionPanel.style.display = 'block';
      elements.downloadPanel.style.display = 'block';

      log('✅ SVG 生成完成', 'success');
    } else {
      throw new Error(data.error || '生成失败');
    }
  } catch (error) {
    log(`❌ 生成失败: ${error.message}`, 'error');
    alert(`生成失败: ${error.message}`);
  } finally {
    hideLoading();
  }
});

// 显示 SVG
function displaySVG(svgContent) {
  const placeholder = elements.previewContainer.querySelector('.preview-placeholder');
  if (placeholder) {
    placeholder.style.display = 'none';
  }

  elements.svgDisplay.style.display = 'block';
  elements.svgDisplay.innerHTML = svgContent;

  // 为 SVG 元素添加点击事件
  const svgElement = elements.svgDisplay.querySelector('svg');
  if (svgElement) {
    svgElement.querySelectorAll('[id]').forEach(el => {
      el.style.cursor = 'pointer';
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = el.getAttribute('id');
        elements.elementIdInput.value = id;
        currentSession.selectedElementId = id;
        log(`🎯 选中元素: ${id}`, 'info');
        
        // 高亮选中的元素
        svgElement.querySelectorAll('[id]').forEach(e => {
          e.style.outline = '';
        });
        el.style.outline = '3px solid #FF9800';
      });
    });
  }
}

// 修正 SVG
elements.correctBtn.addEventListener('click', async () => {
  const feedback = elements.feedbackInput.value.trim();
  
  if (!feedback) {
    alert('请输入修正意见');
    return;
  }

  try {
    showLoading('修正 SVG...');
    log(`🔧 开始修正: ${feedback}`, 'info');

    const response = await fetch(`${API_BASE}/correct`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        feedback,
        targetElementId: elements.elementIdInput.value || null
      })
    });

    const data = await response.json();

    if (data.success) {
      currentSession.svgContent = data.svg;
      displaySVG(data.svg);

      // 更新修正次数
      const count = parseInt(elements.correctionCount.textContent) + 1;
      elements.correctionCount.textContent = count;

      // 清空输入
      elements.feedbackInput.value = '';
      elements.elementIdInput.value = '';

      log('✅ 修正完成', 'success');
    } else {
      throw new Error(data.error || '修正失败');
    }
  } catch (error) {
    log(`❌ 修正失败: ${error.message}`, 'error');
    alert(`修正失败: ${error.message}`);
  } finally {
    hideLoading();
  }
});

// 撤销修正
elements.undoBtn.addEventListener('click', async () => {
  try {
    showLoading('撤销修正...');
    log('↶ 撤销上一次修正', 'info');

    const response = await fetch(`${API_BASE}/undo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });

    const data = await response.json();

    if (data.success) {
      currentSession.svgContent = data.svg;
      displaySVG(data.svg);

      // 更新修正次数
      const count = Math.max(0, parseInt(elements.correctionCount.textContent) - 1);
      elements.correctionCount.textContent = count;

      log('✅ 已撤销', 'success');
    } else {
      throw new Error(data.error || '撤销失败');
    }
  } catch (error) {
    log(`❌ 撤销失败: ${error.message}`, 'error');
    alert(`撤销失败: ${error.message}`);
  } finally {
    hideLoading();
  }
});

// 下载 SVG
elements.downloadBtn.addEventListener('click', async () => {
  try {
    log('💾 下载 SVG', 'info');
    
    const response = await fetch(`${API_BASE}/download`);
    const blob = await response.blob();
    
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `figure_${Date.now()}.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    log('✅ 下载完成', 'success');
  } catch (error) {
    log(`❌ 下载失败: ${error.message}`, 'error');
    alert(`下载失败: ${error.message}`);
  }
});

// 清空日志
elements.clearLogBtn.addEventListener('click', () => {
  elements.logContent.innerHTML = '';
  log('日志已清空', 'info');
});

// 缩放控制
let currentZoom = 1;

elements.zoomInBtn.addEventListener('click', () => {
  currentZoom = Math.min(currentZoom + 0.2, 3);
  applyZoom();
});

elements.zoomOutBtn.addEventListener('click', () => {
  currentZoom = Math.max(currentZoom - 0.2, 0.5);
  applyZoom();
});

elements.resetZoomBtn.addEventListener('click', () => {
  currentZoom = 1;
  applyZoom();
});

function applyZoom() {
  const svg = elements.svgDisplay.querySelector('svg');
  if (svg) {
    svg.style.transform = `scale(${currentZoom})`;
    svg.style.transformOrigin = 'top left';
  }
}

// 初始化
log('🚀 系统已启动', 'success');
log('📤 请上传科研机制图开始处理', 'info');
