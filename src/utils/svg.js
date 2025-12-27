/**
 * 创建完整的 SVG 文档
 */
export function createSVGDocument(content, width = 800, height = 600, background = '#ffffff') {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" 
     viewBox="0 0 ${width} ${height}" 
     width="${width}" 
     height="${height}">
  <defs>
    <!-- 箭头标记 -->
    <marker id="arrowhead" markerWidth="10" markerHeight="10" 
            refX="9" refY="3" orient="auto">
      <polygon points="0 0, 10 3, 0 6" fill="#333" />
    </marker>
  </defs>
  
  <!-- 背景 -->
  <rect width="100%" height="100%" fill="${background}" />
  
  <!-- 内容 -->
  ${content}
</svg>`;
}

/**
 * 合并多个 SVG 片段
 */
export function mergeSVGFragments(fragments, layout = 'horizontal') {
  let content = '';
  let offsetX = 0;
  let offsetY = 0;
  
  fragments.forEach((fragment, index) => {
    const wrapped = `<g transform="translate(${offsetX}, ${offsetY})">${fragment}</g>`;
    content += wrapped;
    
    if (layout === 'horizontal') {
      offsetX += 200; // 简单的水平布局
    } else {
      offsetY += 200; // 简单的垂直布局
    }
  });
  
  return content;
}

/**
 * 创建箭头连接
 */
export function createArrow(x1, y1, x2, y2, label = '', style = 'straight') {
  const id = `arrow_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  if (style === 'straight') {
    return `
      <g id="${id}" class="arrow">
        <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" 
              stroke="#333" stroke-width="2" marker-end="url(#arrowhead)" />
        ${label ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 5}" 
                         text-anchor="middle" font-size="12" fill="#666">${label}</text>` : ''}
      </g>
    `;
  } else if (style === 'curved') {
    const midX = (x1 + x2) / 2;
    const midY = (y1 + y2) / 2;
    const controlX = midX;
    const controlY = midY - 50;
    
    return `
      <g id="${id}" class="arrow">
        <path d="M ${x1} ${y1} Q ${controlX} ${controlY} ${x2} ${y2}" 
              stroke="#333" stroke-width="2" fill="none" marker-end="url(#arrowhead)" />
        ${label ? `<text x="${midX}" y="${controlY - 10}" 
                         text-anchor="middle" font-size="12" fill="#666">${label}</text>` : ''}
      </g>
    `;
  }
}

/**
 * 保存 SVG 到文件
 */
export async function saveSVG(svgContent, outputPath) {
  const fs = await import('fs/promises');
  await fs.writeFile(outputPath, svgContent, 'utf-8');
}
