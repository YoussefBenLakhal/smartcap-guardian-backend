const pool = require('../config/database');

const checkDatabaseHealth = async () => {
  const checks = {
    connection: false,
    tables: {},
    indexes: {},
    errors: []
  };

  try {
    const result = await pool.query('SELECT NOW() as current_time, version() as pg_version');
    checks.connection = true;
    checks.pgVersion = result.rows[0].pg_version;
    checks.currentTime = result.rows[0].current_time;
  } catch (error) {
    checks.errors.push(`Connection failed: ${error.message}`);
    return checks;
  }

  const tables = ['users', 'machines', 'technicians', 'spare_parts', 'interventions', 'operators', 'notifications'];
  
  for (const table of tables) {
    try {
      const result = await pool.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        )
      `, [table]);
      checks.tables[table] = result.rows[0].exists;
    } catch (error) {
      checks.tables[table] = false;
      checks.errors.push(`Table check failed for ${table}: ${error.message}`);
    }
  }

  const indexChecks = [
    { name: 'idx_notifications_user_id', table: 'notifications' },
    { name: 'idx_notifications_is_read', table: 'notifications' },
    { name: 'idx_notifications_created_at', table: 'notifications' },
    { name: 'idx_machines_code', table: 'machines' },
    { name: 'idx_users_email', table: 'users' }
  ];

  for (const index of indexChecks) {
    try {
      const result = await pool.query(`
        SELECT EXISTS (
          SELECT FROM pg_indexes 
          WHERE indexname = $1
        )
      `, [index.name]);
      checks.indexes[index.name] = result.rows[0].exists;
    } catch (error) {
      checks.indexes[index.name] = false;
    }
  }

  return checks;
};

module.exports = { checkDatabaseHealth };


