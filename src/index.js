import { ImageAnalyzer } from './modules/analyzer.js';
import { ImageDecomposer } from './modules/decomposer.js';
import { SubImageReconstructor } from './modules/reconstructor.js';
import { SVGComposer } from './modules/composer.js';
import { InteractiveCorrector } from './modules/corrector.js';
import fs from 'fs/promises';

/**
 * 主流程控制器
 */
export class SVGReconstructionPipeline {
  constructor(config = {}) {
    this.config = {
      promptPath: config.promptPath || 'prompts/科研框图.txt',
      outputDir: config.outputDir || 'output',
      ...config
    };
    
    this.analyzer = new ImageAnalyzer(this.config.promptPath);
    this.decomposer = new ImageDecomposer();
    this.reconstructor = new SubImageReconstructor(this.config.promptPath);
    this.composer = new SVGComposer();
    this.corrector = new InteractiveCorrector();
  }

  /**
   * 完整流程：从图片到 SVG
   */
  async process(imagePath) {
    console.log('🚀 Starting SVG reconstruction pipeline...\n');
    
    try {
      // 1. 图像结构解析
      console.log('📊 Step 1: Analyzing image structure...');
      const structure = await this.analyzer.analyze(imagePath);
      console.log(`✓ Found ${structure.regions?.length || 0} regions\n`);
      
      // 保存结构描述
      await fs.mkdir(this.config.outputDir, { recursive: true });
      await fs.writeFile(
        `${this.config.outputDir}/structure.json`,
        JSON.stringify(structure, null, 2),
        'utf-8'
      );
      
      // 2. 子图拆分
      console.log('✂️  Step 2: Decomposing image into sub-regions...');
      const subImages = await this.decomposer.decompose(imagePath, structure);
      console.log(`✓ Created ${subImages.length} sub-images\n`);
      
      await this.decomposer.saveSubImages(`${this.config.outputDir}/subimages`);
      
      // 3. 子图复刻
      console.log('🎨 Step 3: Reconstructing sub-images...');
      const svgFragments = await this.reconstructor.reconstructAll(subImages);
      console.log(`✓ Reconstructed ${svgFragments.length} SVG fragments\n`);
      
      // 4. SVG 合成
      console.log('🔧 Step 4: Composing final SVG...');
      this.composer.reset();
      svgFragments.forEach(fragment => this.composer.addFragment(fragment));
      
      const finalSVG = await this.composer.save(
        structure,
        `${this.config.outputDir}/final.svg`
      );
      console.log(`✓ Final SVG saved to ${this.config.outputDir}/final.svg\n`);
      
      console.log('✅ Pipeline completed successfully!');
      
      return {
        structure,
        subImages,
        svgFragments,
        finalSVG
      };
    } catch (error) {
      console.error('❌ Pipeline failed:', error.message);
      throw error;
    }
  }

  /**
   * 交互式修正
   */
  async correct(svgPath, feedback, targetElementId = null) {
    console.log('🔄 Starting interactive correction...\n');
    
    try {
      const svgContent = await fs.readFile(svgPath, 'utf-8');
      const correctedSVG = await this.corrector.correct(svgContent, feedback, targetElementId);
      
      // 保存修正后的 SVG
      const timestamp = Date.now();
      const outputPath = `${this.config.outputDir}/corrected_${timestamp}.svg`;
      await fs.writeFile(outputPath, correctedSVG, 'utf-8');
      
      console.log(`✓ Corrected SVG saved to ${outputPath}\n`);
      return correctedSVG;
    } catch (error) {
      console.error('❌ Correction failed:', error.message);
      throw error;
    }
  }
}

/**
 * CLI 入口
 */
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
📐 Academic Figure SVG Reconstruction System

Usage:
  node src/index.js <image_path> [options]

Options:
  --prompt <path>    Prompt file path (default: prompts/科研框图.txt)
  --output <dir>     Output directory (default: output)

Examples:
  node src/index.js examples/figure1.jpg
  node src/index.js examples/figure1.jpg --prompt prompts/科研机制.txt
    `);
    return;
  }

  const imagePath = args[0];
  const promptPath = args.includes('--prompt') 
    ? args[args.indexOf('--prompt') + 1] 
    : 'prompts/科研框图.txt';
  const outputDir = args.includes('--output')
    ? args[args.indexOf('--output') + 1]
    : 'output';

  const pipeline = new SVGReconstructionPipeline({ promptPath, outputDir });
  await pipeline.process(imagePath);
}

// 如果直接运行此文件
if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch(console.error);
}

export default SVGReconstructionPipeline;
