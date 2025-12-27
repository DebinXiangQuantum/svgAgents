import { SVGTemplate } from './base.js';

/**
 * 圆角矩形框
 */
export class RoundedRectBox extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      width: params.width || 100,
      height: params.height || 60,
      rx: params.rx || 5,
      fill: params.fill || '#E3F2FD',
      stroke: params.stroke || '#1976D2',
      strokeWidth: params.strokeWidth || 2,
      label: params.label || '',
      fontSize: params.fontSize || 14,
      textColor: params.textColor || '#000'
    };
  }

  render() {
    const { x, y, width, height, rx, fill, stroke, strokeWidth, label, fontSize, textColor } = this.params;
    const id = this.generateId('rect_box');
    
    return `
      <g id="${id}" class="rounded-rect-box">
        <rect x="${x}" y="${y}" width="${width}" height="${height}" 
              rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
        ${label ? `<text x="${x + width/2}" y="${y + height/2}" 
                         text-anchor="middle" dominant-baseline="middle" 
                         font-size="${fontSize}" fill="${textColor}">${label}</text>` : ''}
      </g>
    `;
  }
}

/**
 * 虚线容器
 */
export class DashedContainer extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      width: params.width || 200,
      height: params.height || 150,
      rx: params.rx || 10,
      fill: params.fill || 'none',
      stroke: params.stroke || '#999',
      strokeWidth: params.strokeWidth || 2,
      dashArray: params.dashArray || '5,5',
      label: params.label || ''
    };
  }

  render() {
    const { x, y, width, height, rx, fill, stroke, strokeWidth, dashArray, label } = this.params;
    const id = this.generateId('dashed_container');
    
    return `
      <g id="${id}" class="dashed-container">
        <rect x="${x}" y="${y}" width="${width}" height="${height}" 
              rx="${rx}" fill="${fill}" stroke="${stroke}" 
              stroke-width="${strokeWidth}" stroke-dasharray="${dashArray}" />
        ${label ? `<text x="${x + 10}" y="${y + 20}" font-size="12" fill="#666">${label}</text>` : ''}
      </g>
    `;
  }
}

/**
 * 标签标记
 */
export class LabelTag extends SVGTemplate {
  validateParams(params) {
    return {
      x: params.x || 0,
      y: params.y || 0,
      text: params.text || '',
      fontSize: params.fontSize || 12,
      color: params.color || '#333',
      background: params.background || '#FFF9C4',
      padding: params.padding || 4
    };
  }

  render() {
    const { x, y, text, fontSize, color, background, padding } = this.params;
    const id = this.generateId('label_tag');
    const textWidth = text.length * fontSize * 0.6;
    
    return `
      <g id="${id}" class="label-tag">
        <rect x="${x}" y="${y}" width="${textWidth + padding * 2}" height="${fontSize + padding * 2}" 
              rx="3" fill="${background}" stroke="none" />
        <text x="${x + padding}" y="${y + fontSize + padding}" 
              font-size="${fontSize}" fill="${color}">${text}</text>
      </g>
    `;
  }
}

/**
 * 圆形
 */
export class Circle extends SVGTemplate {
  validateParams(params) {
    return {
      cx: params.cx || 0,
      cy: params.cy || 0,
      r: params.r || 50,
      fill: params.fill || '#E3F2FD',
      stroke: params.stroke || '#1976D2',
      strokeWidth: params.strokeWidth || 2,
      label: params.label || ''
    };
  }

  render() {
    const { cx, cy, r, fill, stroke, strokeWidth, label } = this.params;
    const id = this.generateId('circle');
    
    return `
      <g id="${id}" class="circle">
        <circle cx="${cx}" cy="${cy}" r="${r}" 
                fill="${fill}" stroke="${stroke}" stroke-width="${strokeWidth}" />
        ${label ? `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" 
                         font-size="14" fill="#000">${label}</text>` : ''}
      </g>
    `;
  }
}
