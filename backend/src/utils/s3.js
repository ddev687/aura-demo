import AWS from 'aws-sdk';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

// Mock S3 for development
const mockUploadDir = '/tmp/media-monetization-uploads';
if (!isProduction && !fs.existsSync(mockUploadDir)) {
  fs.mkdirSync(mockUploadDir, { recursive: true });
}

const s3 = isProduction ? new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1',
}) : null;

export const uploadToS3 = async (fileBuffer, fileName, mimeType) => {
  const key = `uploads/${Date.now()}-${fileName}`;

  try {
    if (isProduction && s3) {
      // Real S3 upload for production
      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: key,
        Body: fileBuffer,
        ContentType: mimeType,
      };

      const result = await s3.upload(params).promise();
      return {
        fileKey: key,
        fileUrl: result.Location,
      };
    } else {
      // Mock upload for development
      const filePath = path.join(mockUploadDir, key);
      const dirPath = path.dirname(filePath);

      if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
      }

      fs.writeFileSync(filePath, fileBuffer);

      return {
        fileKey: key,
        fileUrl: `http://localhost:5001/uploads/${key}`,
      };
    }
  } catch (error) {
    console.error('Upload error:', error);
    throw error;
  }
};

export const deleteFromS3 = async (fileKey) => {
  try {
    if (isProduction && s3) {
      const params = {
        Bucket: process.env.AWS_S3_BUCKET,
        Key: fileKey,
      };
      await s3.deleteObject(params).promise();
    } else {
      // Mock delete for development
      const filePath = path.join(mockUploadDir, fileKey);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }
  } catch (error) {
    console.error('Delete error:', error);
  }
};
