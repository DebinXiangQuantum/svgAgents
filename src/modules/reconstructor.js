import { getModel } from '../config/gemini.js';
import fs from 'fs/promises';
import { RoundedRectBox, DashedContainer, LabelTag, Circle } from '../templates/flat.js';
import { Cuboid, Cylinder, LayeredBlock } from '../templates/3d.js';

/**
 * 子图复刻模块
 * 使用 LLM 和模板库复刻每个子图
 */
export class SubImageReconstructor {
  constructor(promptPath = 'prompts/科研机制.txt') {
    this.promptPath = promptPath;
    this.model = getModel();
    this.templates = this.initTemplates();
  }

  /**
   * 初始化模板库
   */
  initTemplates() {
    return {
      'RoundedRectBox': RoundedRectBox,
      'DashedContainer': DashedContainer,
      'LabelTag': LabelTag,
      'Circle': Circle,
      'Cuboid': Cuboid,
      'Cylinder': Cylinder,
      'LayeredBlock': LayeredBlock
    };
  }

  /**
   * 加载 prompt
   */
  async loadPrompt() {
    try {
      return await fs.readFile(this.promptPath, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to load prompt: ${error.message}`);
    }
  }

  /**
   * 复刻单个子图
   */
  async reconstruct(subImage) {
    try {
      const prompt = await this.loadPrompt();
      
      const reconstructPrompt = `
${prompt}

这是一个子图区域，请使用以下模板复刻：

可用模板：
${Object.keys(this.templates).join(', ')}

子图信息：
- ID: ${subImage.id}
- 类型: ${subImage.type}
- 形状: ${subImage.shape}
- 位置: ${JSON.stringify(subImage.position)}
- 视觉属性: ${JSON.stringify(subImage.metadata.visualProperties)}
- 内容: ${subImage.metadata.content}

请输出 JSON 格式的模板参数：
{
  "template": "模板名称",
  "params": {
    "x": 0,
    "y": 0,
    ...其他参数
  }
}

只输出 JSON，不要其他内容。
`;

      const result = await this.model.generateContent([
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: subImage.base64
          }
        },
        { text: reconstructPrompt }
      ]);

      const response = result.response.text();
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      
      if (!jsonMatch) {
        throw new Error('Failed to extract JSON from response');
      }

      const templateConfig = JSON.parse(jsonMatch[0]);
      return this.renderTemplate(templateConfig);
    } catch (error) {
      console.error(`Failed to reconstruct ${subImage.id}: ${error.message}`);
      // 返回降级方案
      return this.fallbackRender(subImage);
    }
  }

  /**
   * 渲染模板
   */
  renderTemplate(config) {
    const TemplateClass = this.templates[config.template];
    if (!TemplateClass) {
      throw new Error(`Template ${config.template} not found`);
    }
    
    const template = new TemplateClass(config.params);
    return template.render();
  }

  /**
   * 降级渲染（当 LLM 失败时）
   */
  fallbackRender(subImage) {
    const { position, metadata } = subImage;
    const template = new RoundedRectBox({
      x: position.x,
      y: position.y,
      width: position.width,
      height: position.height,
      fill: metadata.visualProperties?.fill || '#E3F2FD',
      stroke: metadata.visualProperties?.stroke || '#1976D2',
      label: metadata.content || ''
    });
    
    return template.render();
  }

  /**
   * 批量复刻子图
   */
  async reconstructAll(subImages) {
    const svgFragments = [];
    
    for (const subImage of subImages) {
      const svg = await this.reconstruct(subImage);
      svgFragments.push({
        id: subImage.id,
        svg,
        position: subImage.position
      });
    }
    
    return svgFragments;
  }
}
