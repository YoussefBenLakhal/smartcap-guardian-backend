// Migration script to update existing tables
const pool = require('./database');

const migrateDatabase = async () => {
  try {
    console.log('🔄 Running database migrations...\n');

    // Check if users table exists and what columns it has
    const tableCheck = await pool.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'users'
      ORDER BY ordinal_position;
    `);

    if (tableCheck.rows.length > 0) {
      console.log('📋 Current users table columns:', tableCheck.rows.map(r => r.column_name).join(', '));
      
      const columnNames = tableCheck.rows.map(r => r.column_name);
      
      // Handle username column - make it nullable if it exists and is NOT NULL
      if (columnNames.includes('username')) {
        try {
          // Check if username is NOT NULL
          const constraintCheck = await pool.query(`
            SELECT is_nullable 
            FROM information_schema.columns 
            WHERE table_name = 'users' AND column_name = 'username'
          `);
          
          if (constraintCheck.rows.length > 0 && constraintCheck.rows[0].is_nullable === 'NO') {
            console.log('🔧 Making "username" column nullable...');
            await pool.query(`
              ALTER TABLE users 
              ALTER COLUMN username DROP NOT NULL;
            `);
            console.log('✅ Made "username" column nullable');
          }
        } catch (err) {
          console.log('ℹ️  Could not modify username column constraint:', err.message);
        }
      }
      
      // Add missing 'name' column if it doesn't exist
      if (!columnNames.includes('name')) {
        console.log('➕ Adding missing "name" column to users table...');
        await pool.query(`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS name VARCHAR(255);
        `);
        console.log('✅ Added "name" column to users table');
      }

      // Add missing 'role' column if it doesn't exist
      if (!columnNames.includes('role')) {
        console.log('➕ Adding missing "role" column to users table...');
        await pool.query(`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS role VARCHAR(50) NOT NULL DEFAULT 'TECHNICIAN';
        `);
        console.log('✅ Added "role" column to users table');
      }

      // Add missing 'created_at' column if it doesn't exist
      if (!columnNames.includes('created_at')) {
        console.log('➕ Adding missing "created_at" column to users table...');
        await pool.query(`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);
        console.log('✅ Added "created_at" column to users table');
      }

      // Add missing 'updated_at' column if it doesn't exist
      if (!columnNames.includes('updated_at')) {
        console.log('➕ Adding missing "updated_at" column to users table...');
        await pool.query(`
          ALTER TABLE users 
          ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
        `);
        console.log('✅ Added "updated_at" column to users table');
      }

      // Add missing 'profile_picture_url' column to users table if it doesn't exist
      if (tableCheck.rows.length > 0) {
        const columnNames = tableCheck.rows.map(r => r.column_name);
        if (!columnNames.includes('profile_picture_url')) {
          console.log('➕ Adding missing "profile_picture_url" column to users table...');
          await pool.query(`
            ALTER TABLE users
            ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;
          `);
          console.log('✅ Added "profile_picture_url" column to users table');
        }
      }

      // Make sure name is NOT NULL if it's currently nullable (only if no NULL values exist)
      try {
        const nullCheck = await pool.query('SELECT COUNT(*) as count FROM users WHERE name IS NULL');
        if (parseInt(nullCheck.rows[0].count) === 0) {
          await pool.query(`
            ALTER TABLE users 
            ALTER COLUMN name SET NOT NULL;
          `);
          console.log('✅ Set "name" column to NOT NULL');
        } else {
          console.log('⚠️  "name" column has NULL values - cannot set NOT NULL constraint');
        }
      } catch (err) {
        // Column might already be NOT NULL
        console.log('ℹ️  "name" column constraint check completed');
      }
    } else {
      console.log('ℹ️  Users table does not exist yet - will be created by initDatabase');
    }

    // Check and migrate technicians table
    try {
      const techTableCheck = await pool.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'technicians'
        ORDER BY ordinal_position;
      `);

      if (techTableCheck.rows.length > 0) {
        console.log('📋 Current technicians table columns:', techTableCheck.rows.map(r => r.column_name).join(', '));
        
        const techColumnNames = techTableCheck.rows.map(r => r.column_name);
        
        // Add missing 'employee_id' column if it doesn't exist
        if (!techColumnNames.includes('employee_id')) {
          console.log('➕ Adding missing "employee_id" column to technicians table...');
          await pool.query(`
            ALTER TABLE technicians 
            ADD COLUMN IF NOT EXISTS employee_id VARCHAR(50);
          `);
          console.log('✅ Added "employee_id" column to technicians table');
        }

        // Add other missing columns if needed
        const requiredColumns = {
          'first_name': 'VARCHAR(255)',
          'last_name': 'VARCHAR(255)',
          'specialty': 'VARCHAR(100)',
          'status': "VARCHAR(50) DEFAULT 'Active'",
          'created_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
          'updated_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
        };

        for (const [colName, colType] of Object.entries(requiredColumns)) {
          if (!techColumnNames.includes(colName)) {
            console.log(`➕ Adding missing "${colName}" column to technicians table...`);
            await pool.query(`
              ALTER TABLE technicians 
              ADD COLUMN IF NOT EXISTS ${colName} ${colType};
            `);
            console.log(`✅ Added "${colName}" column to technicians table`);
          }
        }
      } else {
        console.log('ℹ️  Technicians table does not exist yet');
      }
    } catch (error) {
      console.log('ℹ️  Could not check technicians table:', error.message);
    }

    // Check and migrate interventions table
    try {
      const interventionsTableCheck = await pool.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'interventions'
        ORDER BY ordinal_position;
      `);

      if (interventionsTableCheck.rows.length > 0) {
        console.log('📋 Current interventions table columns:', interventionsTableCheck.rows.map(r => r.column_name).join(', '));
        
        const interventionsColumnNames = interventionsTableCheck.rows.map(r => r.column_name);
        
        // Add missing 'technician_id' column if it doesn't exist
        if (!interventionsColumnNames.includes('technician_id')) {
          console.log('➕ Adding missing "technician_id" column to interventions table...');
          await pool.query(`
            ALTER TABLE interventions 
            ADD COLUMN IF NOT EXISTS technician_id UUID REFERENCES technicians(technician_id);
          `);
          console.log('✅ Added "technician_id" column to interventions table');
        }

        // Add other missing columns if needed
        const requiredColumns = {
          'equipment': 'VARCHAR(255)',
          'type': 'VARCHAR(100)',
          'status': "VARCHAR(50) DEFAULT 'pending'",
          'scheduled_date': 'DATE',
          'completed_date': 'TIMESTAMP',
          'description': 'TEXT',
          'created_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP',
          'updated_at': 'TIMESTAMP DEFAULT CURRENT_TIMESTAMP'
        };

        for (const [colName, colType] of Object.entries(requiredColumns)) {
          if (!interventionsColumnNames.includes(colName)) {
            console.log(`➕ Adding missing "${colName}" column to interventions table...`);
            await pool.query(`
              ALTER TABLE interventions 
              ADD COLUMN IF NOT EXISTS ${colName} ${colType};
            `);
            console.log(`✅ Added "${colName}" column to interventions table`);
          }
        }
      } else {
        console.log('ℹ️  Interventions table does not exist yet');
      }
    } catch (error) {
      console.log('ℹ️  Could not check interventions table:', error.message);
    }

    // Check and migrate operators table
    try {
      const opTableCheck = await pool.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'operators'
        ORDER BY ordinal_position;
      `);

      if (opTableCheck.rows.length > 0) {
        console.log('📋 Current operators table columns:', opTableCheck.rows.map(r => r.column_name).join(', '));
        const opColumnNames = opTableCheck.rows.map(r => r.column_name);
        if (!opColumnNames.includes('last_updated')) {
          console.log('➕ Adding missing "last_updated" column to operators table...');
          await pool.query(`
            ALTER TABLE operators 
            ADD COLUMN IF NOT EXISTS last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
          `);
          console.log('✅ Added "last_updated" column to operators table');
        }
      } else {
        console.log('ℹ️  Operators table does not exist yet');
      }
    } catch (error) {
      console.log('ℹ️  Could not check operators table:', error.message);
    }

    console.log('\n✨ Database migration completed!\n');
  } catch (error) {
    console.error('❌ Error running migrations:', error);
    throw error;
  }
};

module.exports = migrateDatabase;

