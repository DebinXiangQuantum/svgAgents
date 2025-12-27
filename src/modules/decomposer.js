import { cropImage, getImageDimensions } from '../utils/image.js';
import fs from 'fs/promises';

/**
 * 子图拆分模块
 * 根据结构描述将图片拆分为多个子图
 */
export class ImageDecomposer {
  constructor() {
    this.subImages = [];
  }

  /**
   * 根据结构描述拆分图片
   */
  async decompose(imagePath, structure) {
    const dimensions = await getImageDimensions(imagePath);
    const regions = structure.regions || [];
    
    const subImages = [];
    
    for (const region of regions) {
      if (region.position && region.position.width > 0 && region.position.height > 0) {
        try {
          const base64 = await cropImage(imagePath, {
            x: Math.max(0, region.position.x),
            y: Math.max(0, region.position.y),
            width: Math.min(region.position.width, dimensions.width - region.position.x),
            height: Math.min(region.position.height, dimensions.height - region.position.y)
          });
          
          subImages.push({
            id: region.id,
            type: region.type,
            shape: region.shape,
            position: region.position,
            base64,
            metadata: {
              visualProperties: region.visualProperties,
              content: region.content
            }
          });
        } catch (error) {
          console.warn(`Failed to crop region ${region.id}: ${error.message}`);
        }
      }
    }
    
    this.subImages = subImages;
    return subImages;
  }

  /**
   * 保存子图到文件
   */
  async saveSubImages(outputDir) {
    await fs.mkdir(outputDir, { recursive: true });
    
    for (const subImage of this.subImages) {
      const buffer = Buffer.from(subImage.base64, 'base64');
      const outputPath = `${outputDir}/${subImage.id}.jpg`;
      await fs.writeFile(outputPath, buffer);
    }
    
    // 保存元数据
    const metadata = this.subImages.map(img => ({
      id: img.id,
      type: img.type,
      shape: img.shape,
      position: img.position,
      metadata: img.metadata
    }));
    
    await fs.writeFile(
      `${outputDir}/metadata.json`,
      JSON.stringify(metadata, null, 2),
      'utf-8'
    );
  }

  /**
   * 获取子图列表
   */
  getSubImages() {
    return this.subImages;
  }
}
