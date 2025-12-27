import { getModel } from '../config/gemini.js';

/**
 * 交互修正模块
 * 支持用户反馈和局部修正
 */
export class InteractiveCorrector {
  constructor() {
    this.model = getModel();
    this.history = [];
  }

  /**
   * 处理用户修正请求
   */
  async correct(svgContent, userFeedback, targetElementId = null) {
    try {
      const correctionPrompt = `
你是一个 SVG 修正助手。用户对当前 SVG 提出了修正意见。

当前 SVG：
\`\`\`xml
${svgContent}
\`\`\`

用户反馈：${userFeedback}
${targetElementId ? `目标元素 ID: ${targetElementId}` : ''}

请输出修正后的完整 SVG，保持其他部分不变。
只输出 SVG 代码，不要其他内容。
`;

      const result = await this.model.generateContent(correctionPrompt);
      const response = result.response.text();
      
      // 提取 SVG
      const svgMatch = response.match(/<svg[\s\S]*<\/svg>/);
      if (!svgMatch) {
        throw new Error('Failed to extract SVG from response');
      }

      const correctedSVG = svgMatch[0];
      
      // 记录历史
      this.history.push({
        timestamp: new Date().toISOString(),
        feedback: userFeedback,
        targetElementId,
        before: svgContent,
        after: correctedSVG
      });

      return correctedSVG;
    } catch (error) {
      throw new Error(`Correction failed: ${error.message}`);
    }
  }

  /**
   * 参数级修正（更精确）
   */
  async correctParameters(elementId, currentParams, issue, allowedChanges) {
    try {
      const paramPrompt = `
元素 ID: ${elementId}
当前参数: ${JSON.stringify(currentParams)}
问题描述: ${issue}
允许修改的参数: ${allowedChanges.join(', ')}

请输出修正后的参数 JSON：
{
  "参数名": "新值"
}

只输出 JSON，不要其他内容。
`;

      const result = await this.model.generateContent(paramPrompt);
      const response = result.response.text();
      
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('Failed to extract JSON from response');
      }

      return JSON.parse(jsonMatch[0]);
    } catch (error) {
      throw new Error(`Parameter correction failed: ${error.message}`);
    }
  }

  /**
   * 撤销上一次修正
   */
  undo() {
    if (this.history.length === 0) {
      throw new Error('No history to undo');
    }
    
    const last = this.history.pop();
    return last.before;
  }

  /**
   * 获取修正历史
   */
  getHistory() {
    return this.history;
  }

  /**
   * 清空历史
   */
  clearHistory() {
    this.history = [];
  }
}
