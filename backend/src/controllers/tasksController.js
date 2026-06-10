import pool from '../config/database.js';

export const getTasks = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, instruction, reward, required_type, status, created_at
       FROM tasks
       WHERE status = 'active'
       ORDER BY reward DESC`
    );

    res.json({
      tasks: result.rows,
      total: result.rows.length,
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
};

export const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, title, description, instruction, reward, required_type, status, created_at
       FROM tasks
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Get user's submissions for this task
    const submissionsResult = await pool.query(
      `SELECT id, file_url, status, created_at
       FROM submissions
       WHERE task_id = $1 AND user_id = $2`,
      [id, req.userId]
    );

    res.json({
      task: result.rows[0],
      submissions: submissionsResult.rows,
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
};

export const getUserSubmissions = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.task_id, t.title, s.file_url, s.file_type, s.reward, s.status, s.created_at
       FROM submissions s
       JOIN tasks t ON s.task_id = t.id
       WHERE s.user_id = $1
       ORDER BY s.created_at DESC`,
      [req.userId]
    );

    res.json({
      submissions: result.rows,
      total: result.rows.length,
      totalEarnings: result.rows.reduce((sum, sub) => sum + sub.reward, 0),
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({ error: 'Failed to fetch submissions' });
  }
};

export const getTaskStats = async (req, res) => {
  try {
    // Total submissions
    const submissionsResult = await pool.query(
      `SELECT COUNT(*) as count FROM submissions WHERE user_id = $1`,
      [req.userId]
    );

    // Total earnings from tasks
    const earningsResult = await pool.query(
      `SELECT SUM(reward) as total FROM submissions WHERE user_id = $1`,
      [req.userId]
    );

    // Available tasks
    const tasksResult = await pool.query(
      `SELECT COUNT(*) as count FROM tasks WHERE status = 'active'`
    );

    res.json({
      submissionCount: parseInt(submissionsResult.rows[0].count),
      totalEarnings: parseInt(earningsResult.rows[0].total || 0),
      availableTasks: parseInt(tasksResult.rows[0].count),
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};
