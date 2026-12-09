import { Router, Request, Response } from 'express';
import crypto from 'crypto';

export const uploadRouter = Router();

function getCloudinaryConfig() {
  const cloudName = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
  const apiKey = (process.env.CLOUDINARY_API_KEY || '').trim();
  const apiSecret = (process.env.CLOUDINARY_API_SECRET || '').trim();
  return {
    cloudName,
    apiKey,
    apiSecret,
    isConfigured: Boolean(cloudName && apiKey && apiSecret),
  };
}

// GET /api/upload/status - Check whether Cloudinary is configured
uploadRouter.get('/status', (_req: Request, res: Response) => {
  const { cloudName, isConfigured } = getCloudinaryConfig();
  res.json({
    success: true,
    configured: isConfigured,
    cloudName: isConfigured ? cloudName : undefined,
  });
});

// POST /api/upload/image - Signed upload of a base64 DataURL or remote image URL to Cloudinary
uploadRouter.post('/image', async (req: Request, res: Response) => {
  try {
    const { cloudName, apiKey, apiSecret, isConfigured } = getCloudinaryConfig();
    if (!isConfigured) {
      return res.status(503).json({
        success: false,
        configured: false,
        message: 'Cloudinary environment variables are not configured.',
      });
    }

    const { image, folder } = req.body as { image?: string; folder?: string };
    if (!image || typeof image !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Image data or URL is required.',
      });
    }

    const cleanFolder = (folder || 'ss-oil').replace(/[^a-zA-Z0-9/_-]/g, '') || 'ss-oil';
    const timestamp = Math.floor(Date.now() / 1000);

    // Cloudinary requires parameters in alphabetical order before appending apiSecret
    const stringToSign = `folder=${cleanFolder}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

    const body = new URLSearchParams({
      file: image,
      api_key: apiKey,
      timestamp: String(timestamp),
      folder: cleanFolder,
      signature,
    });

    const response = await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    const data = (await response.json()) as {
      secure_url?: string;
      public_id?: string;
      error?: { message?: string };
    };

    if (!response.ok || !data.secure_url) {
      return res.status(response.status || 502).json({
        success: false,
        message: data.error?.message || 'Cloudinary upload failed.',
      });
    }

    return res.json({
      success: true,
      url: data.secure_url,
      publicId: data.public_id,
    });
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to upload image to Cloudinary.',
    });
  }
});
