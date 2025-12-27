import { SVGTemplate } from './base.js';

/**
 * 立方体（拟三维）
 */
export class Cuboid extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      width: params.width || 80,
      height: params.height || 60,
      depth: params.depth || 20,
      color: params.color || '#6BAED6',
      gradient: params.gradient !== false,
      label: params.label || '',
      fontSize: params.fontSize || 14
    };
  }

  render() {
    const { x, y, width, height, depth, color, gradient, label, fontSize } = this.params;
    const id = this.generateId('cuboid');
    
    // 计算三个面的颜色（前面、顶面、侧面）
    const frontColor = color;
    const topColor = this.adjustBrightness(color, 1.2);
    const sideColor = this.adjustBrightness(color, 0.8);
    
    // 前面
    const front = `M ${x} ${y + depth} L ${x + width} ${y + depth} L ${x + width} ${y + height + depth} L ${x} ${y + height + depth} Z`;
    // 顶面
    const top = `M ${x} ${y + depth} L ${x + depth} ${y} L ${x + width + depth} ${y} L ${x + width} ${y + depth} Z`;
    // 右侧面
    const side = `M ${x + width} ${y + depth} L ${x + width + depth} ${y} L ${x + width + depth} ${y + height} L ${x + width} ${y + height + depth} Z`;
    
    return `
      <g id="${id}" class="cuboid">
        <path d="${top}" fill="${topColor}" stroke="#333" stroke-width="1" />
        <path d="${side}" fill="${sideColor}" stroke="#333" stroke-width="1" />
        <path d="${front}" fill="${frontColor}" stroke="#333" stroke-width="1" />
        ${label ? `<text x="${x + width/2}" y="${y + depth + height/2}" 
                         text-anchor="middle" dominant-baseline="middle" 
                         font-size="${fontSize}" fill="#fff">${label}</text>` : ''}
      </g>
    `;
  }

  adjustBrightness(color, factor) {
    // 简单的颜色亮度调整
    const hex = color.replace('#', '');
    const r = Math.min(255, Math.floor(parseInt(hex.substr(0, 2), 16) * factor));
    const g = Math.min(255, Math.floor(parseInt(hex.substr(2, 2), 16) * factor));
    const b = Math.min(255, Math.floor(parseInt(hex.substr(4, 2), 16) * factor));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
}

/**
 * 圆柱体
 */
export class Cylinder extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      width: params.width || 60,
      height: params.height || 100,
      depth: params.depth || 15,
      color: params.color || '#6BAED6',
      label: params.label || '',
      fontSize: params.fontSize || 14
    };
  }

  render() {
    const { x, y, width, height, depth, color, label, fontSize } = this.params;
    const id = this.generateId('cylinder');
    const rx = width / 2;
    const ry = depth / 2;
    const cx = x + rx;
    const cy = y + ry;
    
    const topColor = this.adjustBrightness(color, 1.2);
    const bodyColor = color;
    
    return `
      <g id="${id}" class="cylinder">
        <!-- 圆柱体身 -->
        <rect x="${x}" y="${y + ry}" width="${width}" height="${height}" 
              fill="${bodyColor}" stroke="#333" stroke-width="1" />
        <!-- 底部椭圆 -->
        <ellipse cx="${cx}" cy="${y + height + ry}" rx="${rx}" ry="${ry}" 
                 fill="${this.adjustBrightness(color, 0.8)}" stroke="#333" stroke-width="1" />
        <!-- 顶部椭圆 -->
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" 
                 fill="${topColor}" stroke="#333" stroke-width="1" />
        ${label ? `<text x="${cx}" y="${y + height/2 + ry}" 
                         text-anchor="middle" dominant-baseline="middle" 
                         font-size="${fontSize}" fill="#fff">${label}</text>` : ''}
      </g>
    `;
  }

  adjustBrightness(color, factor) {
    const hex = color.replace('#', '');
    const r = Math.min(255, Math.floor(parseInt(hex.substr(0, 2), 16) * factor));
    const g = Math.min(255, Math.floor(parseInt(hex.substr(2, 2), 16) * factor));
    const b = Math.min(255, Math.floor(parseInt(hex.substr(4, 2), 16) * factor));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
}

/**
 * 层叠块
 */
export class LayeredBlock extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      width: params.width || 100,
      layerHeight: params.layerHeight || 20,
      layers: params.layers || 3,
      color: params.color || '#6BAED6',
      labels: params.labels || []
    };
  }

  render() {
    const { x, y, width, layerHeight, layers, color, labels } = this.params;
    const id = this.generateId('layered_block');
    
    let svg = `<g id="${id}" class="layered-block">`;
    
    for (let i = 0; i < layers; i++) {
      const layerY = y + i * layerHeight;
      const layerColor = this.adjustBrightness(color, 1 - i * 0.15);
      const label = labels[i] || '';
      
      svg += `
        <rect x="${x}" y="${layerY}" width="${width}" height="${layerHeight}" 
              fill="${layerColor}" stroke="#333" stroke-width="1" />
        ${label ? `<text x="${x + width/2}" y="${layerY + layerHeight/2}" 
                         text-anchor="middle" dominant-baseline="middle" 
                         font-size="12" fill="#fff">${label}</text>` : ''}
      `;
    }
    
    svg += `</g>`;
    return svg;
  }

  adjustBrightness(color, factor) {
    const hex = color.replace('#', '');
    const r = Math.min(255, Math.floor(parseInt(hex.substr(0, 2), 16) * factor));
    const g = Math.min(255, Math.floor(parseInt(hex.substr(2, 2), 16) * factor));
    const b = Math.min(255, Math.floor(parseInt(hex.substr(4, 2), 16) * factor));
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  }
}
