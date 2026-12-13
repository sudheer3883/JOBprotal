const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const uploadsDir = process.env.VERCEL
  ? path.join(os.tmpdir(), 'jobify-uploads')
  : path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

/**
 * Upload a file buffer to Cloudinary if configured, otherwise save to local /uploads directory.
 * Returns { url, publicId }.
 */
const uploadBuffer = async (file, folder = 'jobify', resourceType = 'auto') => {
  if (!file || !file.buffer) {
    throw new Error('No file buffer provided');
  }

  if (isCloudinaryConfigured()) {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
          use_filename: true,
          unique_filename: true,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      );
      stream.end(file.buffer);
    });
  }

  // Local fallback storage in server/uploads/
  const ext = path.extname(file.originalname) || (file.mimetype === 'application/pdf' ? '.pdf' : '.png');
  const safeBase = path
    .basename(file.originalname, ext)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 40);
  const uniqueName = `${safeBase}_${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetPath = path.join(uploadsDir, uniqueName);
  await fs.promises.writeFile(targetPath, file.buffer);

  return {
    url: `/uploads/${uniqueName}`,
    publicId: `local:${uniqueName}`,
  };
};

/**
 * Delete previously uploaded file from Cloudinary or local disk.
 */
const deleteUploadedFile = async (publicId, resourceType = 'image') => {
  if (!publicId) return;

  try {
    if (publicId.startsWith('local:')) {
      const filename = publicId.replace('local:', '');
      const localPath = path.join(uploadsDir, filename);
      if (fs.existsSync(localPath)) {
        await fs.promises.unlink(localPath);
      }
      return;
    }

    if (isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    }
  } catch (error) {
    console.warn(`File cleanup warning for ${publicId}: ${error.message}`);
  }
};

module.exports = { uploadBuffer, deleteUploadedFile };
