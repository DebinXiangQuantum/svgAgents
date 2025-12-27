import { getModel } from '../config/gemini.js';
import { imageToBase64 } from '../utils/image.js';
import fs from 'fs/promises';

/**
 * 图像结构解析模块
 * 使用 LLM 理解图片结构，不生成 SVG，只生成结构描述
 */
export class ImageAnalyzer {
  constructor(promptPath = 'prompts/科研框图.txt') {
    this.promptPath = promptPath;
    this.model = getModel();
  }

  /**
   * 加载 prompt 模板
   */
  async loadPrompt() {
    try {
      return await fs.readFile(this.promptPath, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to load prompt: ${error.message}`);
    }
  }

  /**
   * 分析图片结构
   */
  async analyze(imagePath) {
    try {
      const base64Image = await imageToBase64(imagePath);
      const prompt = await this.loadPrompt();
      
      // 构建分析请求
      const analysisPrompt = `
${prompt}

请分析这张科研机制图，输出 JSON 格式的结构描述（不要生成 SVG）：

{
  "globalBackground": {
    "type": "solid | gradient",
    "colors": ["#color1", "#color2"]
  },
  "regions": [
    {
      "id": "region_name",
      "type": "container | module | label",
      "shape": "rect | circle | cylinder | cuboid",
      "position": { "x": 0, "y": 0, "width": 100, "height": 100 },
      "visualProperties": {
        "fill": "#color",
        "stroke": "#color",
        "strokeWidth": 2,
        "isDashed": false
      },
      "content": "文字内容",
      "children": []
    }
  ],
  "connections": [
    {
      "from": "region_id_1",
      "to": "region_id_2",
      "type": "arrow | line",
      "style": "straight | curved",
      "label": "连接说明"
    }
  ]
}

只输出 JSON，不要其他内容。
`;

      const result = await this.model.generateContent([
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: base64Image
          }
        },
        { text: analysisPrompt }
      ]);

      const response = result.response.text();
      
      // 提取 JSON（去除可能的 markdown 代码块标记）
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to extract JSON from response');
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      throw new Error(`Analysis failed: ${error.message}`);
    }
  }

  /**
   * 分析并保存结构描述
   */
  async analyzeAndSave(imagePath, outputPath) {
    const structure = await this.analyze(imagePath);
    await fs.writeFile(outputPath, JSON.stringify(structure, null, 2), 'utf-8');
    return structure;
  }
}
