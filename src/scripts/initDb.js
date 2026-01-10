// Manual database initialization script
require('dotenv').config();
const initDatabase = require('../config/initDatabase');

(async () => {
  try {
    console.log(' Starting database initialization...\n');
    await initDatabase();
    console.log('\n Database initialization completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n Database initialization failed:');
    console.error('Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
})();



