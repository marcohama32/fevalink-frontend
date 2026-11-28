import sharp from 'sharp';
import { readdirSync, mkdirSync, existsSync } from 'fs';
import { join, extname, basename } from 'path';

const inputDir = './public/images';
const outputDir = './public/images/transparent';
if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

const files = readdirSync(inputDir).filter(f => /\.(png|jpg|jpeg)$/i.test(f));

for (const file of files) {
  const inputPath = join(inputDir, file);
  const outputPath = join(outputDir, basename(file, extname(file)) + '.png');
  console.log(`Processing: ${file}`);

  const { data, info } = await sharp(inputPath)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // Sample all 4 corners (5x5 blocks) and average to detect background colour
  let rSum = 0, gSum = 0, bSum = 0, count = 0;
  const sampleCorner = (startX, startY) => {
    for (let dy = 0; dy < 5; dy++) {
      for (let dx = 0; dx < 5; dx++) {
        const i = ((startY + dy) * width + (startX + dx)) * channels;
        rSum += data[i]; gSum += data[i+1]; bSum += data[i+2];
        count++;
      }
    }
  };
  sampleCorner(0, 0);
  sampleCorner(width - 5, 0);
  sampleCorner(0, height - 5);
  sampleCorner(width - 5, height - 5);

  const bgR = Math.round(rSum / count);
  const bgG = Math.round(gSum / count);
  const bgB = Math.round(bSum / count);
  console.log(`  BG colour: R${bgR} G${bgG} B${bgB}`);

  const tolerance = 40; // higher = more aggressive removal

  for (let i = 0; i < data.length; i += channels) {
    const r = data[i], g = data[i+1], b = data[i+2];
    const dist = Math.sqrt((r-bgR)**2 + (g-bgG)**2 + (b-bgB)**2);
    if (dist < tolerance) {
      data[i+3] = 0; // fully transparent
    } else if (dist < tolerance + 15) {
      // Soft edge: partial transparency for anti-aliasing
      data[i+3] = Math.round(((dist - tolerance) / 15) * 255);
    }
  }

  await sharp(data, { raw: { width, height, channels } }).png().toFile(outputPath);
  console.log(`  -> Saved`);
}

console.log('\nDone!');
