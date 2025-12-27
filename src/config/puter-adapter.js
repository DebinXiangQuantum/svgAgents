/**
 * Puter.js 适配器 - 用于在 Node.js 环境中使用 Puter.js
 * 提供与 Gemini API 相同的接口
 */

import fetch from 'node-fetch';

class PuterAdapter {
  constructor() {
    this.apiEndpoint = 'https://api.puter.com/drivers/call';
    this.defaultModel = 'gemini-3-flash-preview';
  }

  /**
   * 调用 Puter AI API
   */
  async chat(prompt, imageUrl = null, options = {}) {
    const model = options.model || this.defaultModel;
    const stream = options.stream || false;

    try {
      const payload = {
        interface: 'puter-chat-completion',
        driver: 'openai-completion',
        method: 'complete',
        args: {
          messages: []
        }
      };

      // 构建消息
      if (imageUrl) {
        // 图片分析
        payload.args.messages.push({
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            { type: 'image_url', image_url: { url: imageUrl } }
          ]
        });
      } else {
        // 纯文本
        payload.args.messages.push({
          role: 'user',
          content: prompt
        });
      }

      // 设置模型
      payload.args.model = model;
      payload.args.stream = stream;

      const response = await fetch(this.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Puter API 错误: ${response.status} ${response.statusText}`);
      }

      if (stream) {
        // 流式响应
        return this.handleStreamResponse(response);
      } else {
        // 普通响应
        const data = await response.json();
        return data.result?.message?.content || data.result?.text || '';
      }
    } catch (error) {
      throw new Error(`Puter API 调用失败: ${error.message}`);
    }
  }

  /**
   * 处理流式响应
   */
  async *handleStreamResponse(response) {
    const reader = response.body;
    let buffer = '';

    for await (const chunk of reader) {
      buffer += chunk.toString();
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;
          
          try {
            const parsed = JSON.parse(data);
            const text = parsed.choices?.[0]?.delta?.content || '';
            if (text) {
              yield { text };
            }
          } catch (e) {
            // 忽略解析错误
          }
        }
      }
    }
  }

  /**
   * 分析图片结构（用于我们的项目）
   */
  async analyzeImage(imagePath, prompt, model = 'gemini-3-flash-preview') {
    // 将本地图片转换为 base64 data URL
    const fs = await import('fs/promises');
    const imageBuffer = await fs.readFile(imagePath);
    const base64 = imageBuffer.toString('base64');
    const mimeType = imagePath.endsWith('.png') ? 'image/png' : 'image/jpeg';
    const dataUrl = `data:${mimeType};base64,${base64}`;

    return await this.chat(prompt, dataUrl, { model });
  }
}

export default new PuterAdapter();
