import pool from '../config/database.js';
import { uploadToS3, deleteFromS3 } from '../utils/s3.js';

const EARNINGS_PER_UPLOAD = {
  'image/jpeg': 100,
  'image/png': 100,
  'video/mp4': 500,
  'video/webm': 500,
};

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { mimetype, size, originalname } = req.file;

    // Validate file type
    if (!EARNINGS_PER_UPLOAD[mimetype]) {
      return res.status(400).json({ error: 'Unsupported file type. Only images and videos are allowed.' });
    }

    // Upload to S3
    const { fileKey, fileUrl } = await uploadToS3(req.file.buffer, originalname, mimetype);

    const earnings = EARNINGS_PER_UPLOAD[mimetype];

    // Insert into database
    const result = await pool.query(
      `INSERT INTO uploads (user_id, file_key, file_url, file_type, file_size, earnings, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, file_url, file_type, earnings, status, created_at`,
      [req.userId, fileKey, fileUrl, mimetype, size, earnings, 'approved']
    );

    const upload = result.rows[0];

    // Add earnings to wallet (auto-approval)
    await pool.query(
      'UPDATE users SET wallet_balance = wallet_balance + $1 WHERE id = $2',
      [earnings, req.userId]
    );

    // Record transaction
    await pool.query(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, $3, $4)',
      [req.userId, earnings, 'upload_earnings', `Earned from upload: ${upload.id}`]
    );

    res.status(201).json({
      message: 'File uploaded successfully',
      upload: {
        id: upload.id,
        fileUrl: upload.file_url,
        fileType: upload.file_type,
        earnings: upload.earnings,
        status: upload.status,
        created_at: upload.created_at,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
};

export const getUserUploads = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, file_url, file_type, file_size, earnings, status, created_at
       FROM uploads
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [req.userId]
    );

    res.json({
      uploads: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error('Get uploads error:', error);
    res.status(500).json({ error: 'Failed to fetch uploads' });
  }
};

export const deleteUpload = async (req, res) => {
  try {
    const { id } = req.params;

    const uploadResult = await pool.query(
      'SELECT file_key, earnings FROM uploads WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );

    if (uploadResult.rows.length === 0) {
      return res.status(404).json({ error: 'Upload not found' });
    }

    const { file_key, earnings } = uploadResult.rows[0];

    // Delete from S3
    await deleteFromS3(file_key);

    // Delete from database
    await pool.query('DELETE FROM uploads WHERE id = $1', [id]);

    // Deduct earnings from wallet
    await pool.query(
      'UPDATE users SET wallet_balance = wallet_balance - $1 WHERE id = $2',
      [earnings, req.userId]
    );

    // Record transaction
    await pool.query(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, $3, $4)',
      [req.userId, -earnings, 'upload_deleted', `Refunded for deleted upload: ${id}`]
    );

    res.json({ message: 'Upload deleted successfully' });
  } catch (error) {
    console.error('Delete upload error:', error);
    res.status(500).json({ error: 'Failed to delete upload' });
  }
};
