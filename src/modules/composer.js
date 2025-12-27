import { createSVGDocument, createArrow } from '../utils/svg.js';
import { saveSVG } from '../utils/svg.js';

/**
 * SVG 合成模块
 * 将所有子图 SVG 合成为完整的 SVG
 */
export class SVGComposer {
  constructor() {
    this.fragments = [];
    this.connections = [];
  }

  /**
   * 添加 SVG 片段
   */
  addFragment(fragment) {
    this.fragments.push(fragment);
  }

  /**
   * 添加连接
   */
  addConnection(connection) {
    this.connections.push(connection);
  }

  /**
   * 合成完整 SVG
   */
  compose(structure) {
    let content = '';
    
    // 添加所有片段
    for (const fragment of this.fragments) {
      content += fragment.svg;
    }
    
    // 添加连接箭头
    const connections = structure.connections || [];
    for (const conn of connections) {
      const fromFragment = this.fragments.find(f => f.id === conn.from);
      const toFragment = this.fragments.find(f => f.id === conn.to);
      
      if (fromFragment && toFragment) {
        const x1 = fromFragment.position.x + fromFragment.position.width / 2;
        const y1 = fromFragment.position.y + fromFragment.position.height;
        const x2 = toFragment.position.x + toFragment.position.width / 2;
        const y2 = toFragment.position.y;
        
        content += createArrow(x1, y1, x2, y2, conn.label || '', conn.style || 'straight');
      }
    }
    
    // 计算画布尺寸
    const { width, height } = this.calculateCanvasSize();
    
    // 创建完整 SVG 文档
    const background = structure.globalBackground?.colors?.[0] || '#ffffff';
    return createSVGDocument(content, width, height, background);
  }

  /**
   * 计算画布尺寸
   */
  calculateCanvasSize() {
    let maxX = 0;
    let maxY = 0;
    
    for (const fragment of this.fragments) {
      const right = fragment.position.x + fragment.position.width;
      const bottom = fragment.position.y + fragment.position.height;
      
      if (right > maxX) maxX = right;
      if (bottom > maxY) maxY = bottom;
    }
    
    return {
      width: Math.max(800, maxX + 50),
      height: Math.max(600, maxY + 50)
    };
  }

  /**
   * 保存合成的 SVG
   */
  async save(structure, outputPath) {
    const svg = this.compose(structure);
    await saveSVG(svg, outputPath);
    return svg;
  }

  /**
   * 重置状态
   */
  reset() {
    this.fragments = [];
    this.connections = [];
  }
}
