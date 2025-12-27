import sharp from 'sharp';
import fs from 'fs/promises';

/**
 * 将图片转换为 base64
 */
export async function imageToBase64(imagePath) {
  try {
    const buffer = await fs.readFile(imagePath);
    return buffer.toString('base64');
  } catch (error) {
    throw new Error(`Failed to read image: ${error.message}`);
  }
}

/**
 * 裁剪图片区域
 */
export async function cropImage(imagePath, region) {
  const { x, y, width, height } = region;
  
  try {
    const buffer = await sharp(imagePath)
      .extract({ left: x, top: y, width, height })
      .toBuffer();
    
    return buffer.toString('base64');
  } catch (error) {
    throw new Error(`Failed to crop image: ${error.message}`);
  }
}

/**
 * 获取图片尺寸
 */
export async function getImageDimensions(imagePath) {
  try {
    const metadata = await sharp(imagePath).metadata();
    return {
      width: metadata.width,
      height: metadata.height
    };
  } catch (error) {
    throw new Error(`Failed to get image dimensions: ${error.message}`);
  }
}

/**
 * 调整图片大小（用于降低 API 调用成本）
 */
export async function resizeImage(imagePath, maxWidth = 1024) {
  try {
    const buffer = await sharp(imagePath)
      .resize(maxWidth, null, { withoutEnlargement: true })
      .toBuffer();
    
    return buffer.toString('base64');
  } catch (error) {
    throw new Error(`Failed to resize image: ${error.message}`);
  }
}
