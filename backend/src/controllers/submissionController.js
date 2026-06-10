import pool from '../config/database.js';
import { uploadToS3, deleteFromS3 } from '../utils/s3.js';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'video/mp4', 'video/webm'];

export const submitTask = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    const { taskId } = req.params;
    const { mimetype, size, originalname } = req.file;

    // Validate file type
    if (!ALLOWED_TYPES.includes(mimetype)) {
      return res.status(400).json({ error: 'Unsupported file type' });
    }

    // Get task details
    const taskResult = await pool.query('SELECT * FROM tasks WHERE id = $1', [taskId]);
    if (taskResult.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    const task = taskResult.rows[0];

    // Validate file type matches task requirement
    if (!mimetype.startsWith(task.required_type.split('/')[0])) {
      return res.status(400).json({
        error: `This task requires ${task.required_type} files`,
      });
    }

    // Check if user already submitted this task
    const existingResult = await pool.query(
      'SELECT id FROM submissions WHERE user_id = $1 AND task_id = $2',
      [req.userId, taskId]
    );

    if (existingResult.rows.length > 0) {
      return res.status(400).json({ error: 'You have already submitted to this task' });
    }

    // Upload file to S3
    const { fileKey, fileUrl } = await uploadToS3(req.file.buffer, originalname, mimetype);

    // Record submission
    const submissionResult = await pool.query(
      `INSERT INTO submissions (user_id, task_id, file_key, file_url, file_type, file_size, reward, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, reward, status, created_at`,
      [req.userId, taskId, fileKey, fileUrl, mimetype, size, task.reward, 'completed']
    );

    const submission = submissionResult.rows[0];

    // Add reward to wallet
    await pool.query(
      'UPDATE users SET wallet_balance = wallet_balance + $1 WHERE id = $2',
      [submission.reward, req.userId]
    );

    // Record transaction
    await pool.query(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, $3, $4)',
      [req.userId, submission.reward, 'task_completion', `Completed task: ${task.title}`]
    );

    res.status(201).json({
      message: 'Task submitted successfully!',
      submission: {
        id: submission.id,
        taskId,
        taskTitle: task.title,
        fileUrl,
        reward: submission.reward,
        status: submission.status,
        created_at: submission.created_at,
      },
    });
  } catch (error) {
    console.error('Submit task error:', error);
    res.status(500).json({ error: 'Submission failed' });
  }
};

export const deleteSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    // Get submission details
    const submissionResult = await pool.query(
      'SELECT file_key, reward FROM submissions WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );

    if (submissionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Submission not found' });
    }

    const { file_key, reward } = submissionResult.rows[0];

    // Delete from S3
    await deleteFromS3(file_key);

    // Delete from database
    await pool.query('DELETE FROM submissions WHERE id = $1', [id]);

    // Refund reward from wallet
    await pool.query(
      'UPDATE users SET wallet_balance = wallet_balance - $1 WHERE id = $2',
      [reward, req.userId]
    );

    // Record refund transaction
    await pool.query(
      'INSERT INTO transactions (user_id, amount, type, description) VALUES ($1, $2, $3, $4)',
      [req.userId, -reward, 'submission_deleted', `Refund for deleted submission: ${id}`]
    );

    res.json({ message: 'Submission deleted successfully' });
  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({ error: 'Failed to delete submission' });
  }
};
