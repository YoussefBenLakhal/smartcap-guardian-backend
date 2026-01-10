const pool = require('../config/database');

class Technician {
  // Get all technicians
  static async getAll() {
    const result = await pool.query(
      'SELECT * FROM technicians ORDER BY created_at DESC'
    );
    return result.rows;
  }

  // Get by ID
  static async getById(technicianId) {
    const result = await pool.query(
      'SELECT * FROM technicians WHERE technician_id = $1',
      [technicianId]
    );
    return result.rows[0];
  }

  // Create technician
  static async create(technicianData) {
    const {
      employee_id,
      first_name,
      last_name,
      email,
      phone,
      specialty,
      status = 'Active'
    } = technicianData;

    const result = await pool.query(
      `INSERT INTO technicians 
       (employee_id, first_name, last_name, email, phone, specialty, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [employee_id, first_name, last_name, email, phone, specialty, status]
    );
    return result.rows[0];
  }

  // Update technician
  static async update(technicianId, updates) {
    const {
      first_name,
      last_name,
      email,
      phone,
      specialty,
      status
    } = updates;

    const result = await pool.query(
      `UPDATE technicians 
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           phone = COALESCE($4, phone),
           specialty = COALESCE($5, specialty),
           status = COALESCE($6, status),
           updated_at = CURRENT_TIMESTAMP
       WHERE technician_id = $7
       RETURNING *`,
      [first_name, last_name, email, phone, specialty, status, technicianId]
    );
    return result.rows[0];
  }

  // Delete technician
  static async delete(technicianId) {
    const result = await pool.query(
      'DELETE FROM technicians WHERE technician_id = $1 RETURNING technician_id',
      [technicianId]
    );
    return result.rows[0];
  }
}

module.exports = Technician;

