/**
 * SVG 模板基类
 * 所有模板必须继承此类并实现 render 方法
 */
export class SVGTemplate {
  constructor(params) {
    this.params = this.validateParams(params);
  }

  validateParams(params) {
    // 子类可以覆盖此方法进行参数验证
    return params;
  }

  render() {
    throw new Error('render() must be implemented by subclass');
  }

  // 生成唯一 ID
  generateId(prefix = 'element') {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // 生成渐变定义
  generateGradient(id, colors, type = 'linear') {
    if (type === 'linear') {
      return `
        <linearGradient id="${id}" x1="0%" y1="0%" x2="0%" y2="100%">
          ${colors.map((color, i) => 
            `<stop offset="${(i / (colors.length - 1)) * 100}%" style="stop-color:${color};stop-opacity:1" />`
          ).join('\n')}
        </linearGradient>
      `;
    } else if (type === 'radial') {
      return `
        <radialGradient id="${id}" cx="50%" cy="50%" r="50%">
          ${colors.map((color, i) => 
            `<stop offset="${(i / (colors.length - 1)) * 100}%" style="stop-color:${color};stop-opacity:1" />`
          ).join('\n')}
        </radialGradient>
      `;
    }
  }
}
