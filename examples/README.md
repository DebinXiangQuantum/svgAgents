# 示例图片目录

将需要处理的科研机制图放在此目录下。

## 支持的格式

- JPG/JPEG
- PNG
- WebP

## 使用示例

```bash
# 处理示例图片
node src/index.js examples/figure1.jpg

# 使用特定 prompt
node src/index.js examples/figure1.jpg --prompt prompts/科研机制.txt

# 指定输出目录
node src/index.js examples/figure1.jpg --output my-output
```

## 图片要求

- 分辨率建议：1024px 以上
- 清晰度：文字清晰可读
- 格式：RGB 色彩空间
