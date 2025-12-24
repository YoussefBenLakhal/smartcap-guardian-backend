const pool = require('../config/database');

class Machine {
  // Create table
  static async createTable() {
    const query = `
      CREATE TABLE IF NOT EXISTS machines (
        machine_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
    `;
    try {
      await pool.query(query);
      console.log('✅ Machines table created/verified');
    } catch (error) {
      console.error('❌ Error creating machines table:', error.message);
    }
  }

  // Get all machines
  static async getAll() {
    const result = await pool.query('SELECT * FROM machines ORDER BY created_at DESC');
    return result.rows;
  }

  // Get by ID
  static async getById(machineId) {
    const result = await pool.query(
      'SELECT * FROM machines WHERE machine_id = $1',
      [machineId]
    );
    return result.rows[0];
  }

  // Create machine
  static async create(machineData) {
    const {
      machine_code,
      machine_name,
      machine_type,
      production_line,
      total_runtime_hours
    } = machineData;

    const result = await pool.query(
      `INSERT INTO machines 
       (machine_code, machine_name, machine_type, production_line, total_runtime_hours, current_state, is_operational)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [machine_code, machine_name, machine_type, production_line, total_runtime_hours || 0, 'OK', true]
    );
    return result.rows[0];
  }

  // Update machine
  static async update(machineId, updates) {
    const {
      machine_name,
      current_state,
      is_operational,
      total_runtime_hours
    } = updates;

    const result = await pool.query(
      `UPDATE machines 
       SET machine_name = COALESCE($1, machine_name),
           current_state = COALESCE($2, current_state),
           is_operational = COALESCE($3, is_operational),
           total_runtime_hours = COALESCE($4, total_runtime_hours),
           updated_at = CURRENT_TIMESTAMP
       WHERE machine_id = $5
       RETURNING *`,
      [machine_name, current_state, is_operational, total_runtime_hours, machineId]
    );
    return result.rows[0];
  }

  // Delete machine
  static async delete(machineId) {
    const result = await pool.query(
      'DELETE FROM machines WHERE machine_id = $1 RETURNING machine_id',
      [machineId]
    );
    return result.rows[0];
  }
}

module.exports = Machine;
