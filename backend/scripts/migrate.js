import pool from '../src/config/database.js';

const createTables = async () => {
  try {
    // Users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        username VARCHAR(255) UNIQUE NOT NULL,
        wallet_balance INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Tasks table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        instruction TEXT NOT NULL,
        reward INTEGER NOT NULL,
        required_type VARCHAR(50) NOT NULL,
        status VARCHAR(50) DEFAULT 'active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Submissions table (uploads linked to tasks)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS submissions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        task_id INTEGER NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
        file_key VARCHAR(255) NOT NULL,
        file_url VARCHAR(500) NOT NULL,
        file_type VARCHAR(20) NOT NULL,
        file_size INTEGER NOT NULL,
        reward INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'completed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Transactions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount INTEGER NOT NULL,
        type VARCHAR(50) NOT NULL,
        description VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Withdrawals table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS withdrawals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        amount INTEGER NOT NULL,
        status VARCHAR(50) DEFAULT 'completed',
        payment_method VARCHAR(50) NOT NULL,
        stripe_payment_intent_id VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create indexes
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_submissions_user_id ON submissions(user_id);`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_submissions_task_id ON submissions(task_id);`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);`);
    await pool.query(`CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON withdrawals(user_id);`);

    // Insert sample tasks
    await pool.query(`
      INSERT INTO tasks (title, description, instruction, reward, required_type, status)
      VALUES
        ('Morning Selfie', 'Take a selfie in the morning light', 'Take a clear photo of yourself during morning hours (6-10 AM)', 200, 'image/jpeg', 'active'),
        ('Nature Scene', 'Capture a beautiful outdoor nature scene', 'Film or photograph a landscape, forest, park, or natural scene', 300, 'image/png', 'active'),
        ('Workspace Tour', 'Record a 30-second video of your workspace', 'Film a short video showing your desk, office, or creative space from multiple angles', 500, 'video/mp4', 'active'),
        ('Product Review', 'Record a 1-minute product review video', 'Film yourself reviewing any product you use regularly. Be genuine and detailed.', 800, 'video/mp4', 'active'),
        ('Sunset Photo', 'Photograph a beautiful sunset', 'Capture a sunset photo with interesting foreground or composition elements', 250, 'image/jpeg', 'active'),
        ('Workout Video', 'Record a 2-minute workout session', 'Film yourself doing any workout routine. Should be clear and well-lit.', 600, 'video/mp4', 'active')
      ON CONFLICT DO NOTHING;
    `);

    console.log('✅ Database tables created successfully');
    console.log('✅ Sample tasks inserted');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  }
};

createTables();
