const pool = require('./database');
const migrateDatabase = require('./migrateDatabase');

const initDatabase = async () => {
  try {
    console.log('🔄 Initializing database schema...\n');

    // Enable UUID extension (required for uuid_generate_v4())
    try {
      await pool.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`);
      console.log('✅ UUID extension enabled');
    } catch (extError) {
      // Extension might already exist or user might not have permission
      // Try to continue anyway - gen_random_uuid() might work
      console.log('ℹ️  UUID extension check (may already exist)');
    }

    // Create machines table (if not exists)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS machines (
        machine_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        machine_code VARCHAR(50) UNIQUE NOT NULL,
        machine_name VARCHAR(255) NOT NULL,
        manufacturer VARCHAR(255),
        model VARCHAR(255),
        serial_number VARCHAR(255),
        installation_date DATE,
        machine_type VARCHAR(50) NOT NULL,
        production_line VARCHAR(100),
        location_x DECIMAL(10, 2),
        location_y DECIMAL(10, 2),
        location_zone VARCHAR(50),
        rated_power_kw DECIMAL(10, 2),
        rated_speed_rpm INTEGER,
        rated_pressure_bar DECIMAL(10, 2),
        maintenance_interval_hours DECIMAL(10, 2),
        last_maintenance_date TIMESTAMP,
        last_maintenance_duration_minutes INTEGER,
        current_state VARCHAR(50) DEFAULT 'OK',
        is_operational BOOLEAN DEFAULT true,
        availability_percent DECIMAL(5, 2),
        total_runtime_hours DECIMAL(10, 2) DEFAULT 0,
        total_interventions_count INTEGER DEFAULT 0,
        mttr_minutes DECIMAL(10, 2),
        mtbf_hours DECIMAL(10, 2),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Machines table created');

    // Create users table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL DEFAULT 'TECHNICIAN',
        profile_picture_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Users table created');

    // Create technicians table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS technicians (
        technician_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        employee_id VARCHAR(50) UNIQUE NOT NULL,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        email VARCHAR(255),
        phone VARCHAR(50),
        specialty VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Technicians table created');

    // Create spare_parts table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS spare_parts (
        part_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        reference VARCHAR(50) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        category VARCHAR(100) NOT NULL,
        quantity INTEGER DEFAULT 0,
        min_threshold INTEGER DEFAULT 0,
        price DECIMAL(10, 2),
        status VARCHAR(50) DEFAULT 'ok',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Spare parts table created');

    // Create interventions table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS interventions (
        intervention_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        equipment VARCHAR(255) NOT NULL,
        type VARCHAR(100) NOT NULL,
        status VARCHAR(50) DEFAULT 'pending',
        technician_id UUID REFERENCES technicians(technician_id),
        scheduled_date DATE,
        completed_date TIMESTAMP,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Interventions table created');

    // Create operators table (for safety monitoring)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS operators (
        operator_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        name VARCHAR(255) NOT NULL,
        role VARCHAR(100),
        zone VARCHAR(50),
        temperature DECIMAL(5, 2),
        heart_rate INTEGER,
        status VARCHAR(50) DEFAULT 'safe',
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('✅ Operators table created');

    await pool.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        notification_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
        type VARCHAR(50) NOT NULL,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        read_at TIMESTAMP
      );
    `);
    console.log('✅ Notifications table created');

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
      CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at DESC);
    `);
    console.log('✅ Notification indexes created');

    // Run migrations AFTER table creation to update any existing tables with old schemas
    await migrateDatabase();

    // Create indexes for better performance (with error handling)
    const indexes = [
      { name: 'idx_machines_code', table: 'machines', column: 'machine_code' },
      { name: 'idx_technicians_employee_id', table: 'technicians', column: 'employee_id' },
      { name: 'idx_spare_parts_reference', table: 'spare_parts', column: 'reference' },
      { name: 'idx_interventions_status', table: 'interventions', column: 'status' },
      { name: 'idx_operators_status', table: 'operators', column: 'status' },
      { name: 'idx_users_email', table: 'users', column: 'email' },
    ];

    for (const index of indexes) {
      try {
        // Check if column exists before creating index
        const columnCheck = await pool.query(`
          SELECT column_name 
          FROM information_schema.columns 
          WHERE table_name = $1 AND column_name = $2
        `, [index.table, index.column]);

        if (columnCheck.rows.length > 0) {
          await pool.query(`
            CREATE INDEX IF NOT EXISTS ${index.name} ON ${index.table}(${index.column});
          `);
          console.log(`✅ Index ${index.name} created`);
        } else {
          console.log(`⚠️  Skipping index ${index.name} - column ${index.column} does not exist in ${index.table}`);
        }
      } catch (error) {
        console.log(`⚠️  Could not create index ${index.name}: ${error.message}`);
      }
    }
    console.log('✅ Indexes creation completed');

    console.log('\n✨ Database initialization completed!\n');
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    throw error;
  }
};

module.exports = initDatabase;

