import fs from 'fs';
import path from 'path';

const BUNDLED_DATA_DIR = typeof __dirname !== 'undefined'
  ? path.resolve(__dirname, '../../data')
  : path.resolve(process.cwd(), 'data');

const WRITABLE_DATA_DIR = process.env.VERCEL
  ? '/tmp/ss_oil_data'
  : BUNDLED_DATA_DIR;

/**
 * Resolves a JSON storage file path so local dev uses server/data
 * while Vercel serverless uses writable /tmp seeded from server/data.
 */
export function resolveDataFilePath(filename: string): string {
  try {
    if (!fs.existsSync(WRITABLE_DATA_DIR)) {
      fs.mkdirSync(WRITABLE_DATA_DIR, { recursive: true });
    }
    const targetPath = path.join(WRITABLE_DATA_DIR, filename);
    if (process.env.VERCEL && !fs.existsSync(targetPath)) {
      const bundledPath = path.join(BUNDLED_DATA_DIR, filename);
      if (fs.existsSync(bundledPath)) {
        fs.copyFileSync(bundledPath, targetPath);
      }
    }
    return targetPath;
  } catch {
    return path.join(BUNDLED_DATA_DIR, filename);
  }
}

export function getDataDir(): string {
  try {
    if (!fs.existsSync(WRITABLE_DATA_DIR)) {
      fs.mkdirSync(WRITABLE_DATA_DIR, { recursive: true });
    }
  } catch {}
  return WRITABLE_DATA_DIR;
}
