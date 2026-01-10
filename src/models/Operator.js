const pool = require('../config/database');

class Operator {
  // Get all operators
  static async getAll() {
    const result = await pool.query(
      'SELECT * FROM operators ORDER BY last_updated DESC'
    );
    return result.rows;
  }

  // Get by ID
  static async getById(operatorId) {
    const result = await pool.query(
      'SELECT * FROM operators WHERE operator_id = $1',
      [operatorId]
    );
    return result.rows[0];
  }

  // Create operator
  static async create(operatorData) {
    const {
      name,
      role,
      zone,
      temperature,
      heart_rate,
      status = 'safe'
    } = operatorData;

    const result = await pool.query(
      `INSERT INTO operators 
       (name, role, zone, temperature, heart_rate, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, role, zone, temperature, heart_rate, status]
    );
    return result.rows[0];
  }

  // Update operator
  static async update(operatorId, updates) {
    const {
      name,
      role,
      zone,
      temperature,
      heart_rate,
      status
    } = updates;

    // Determine status based on temperature and heart rate if not provided
    let operatorStatus = status;
    if (!operatorStatus) {
      if (temperature > 38 || heart_rate > 90) {
        operatorStatus = 'danger';
      } else if (temperature > 37.5 || heart_rate > 80) {
        operatorStatus = 'warning';
      } else {
        operatorStatus = 'safe';
      }
    }

    const result = await pool.query(
      `UPDATE operators 
       SET name = COALESCE($1, name),
           role = COALESCE($2, role),
           zone = COALESCE($3, zone),
           temperature = COALESCE($4, temperature),
           heart_rate = COALESCE($5, heart_rate),
           status = COALESCE($6, status, 
             CASE 
               WHEN COALESCE($4, temperature) > 38 OR COALESCE($5, heart_rate) > 90 THEN 'danger'
               WHEN COALESCE($4, temperature) > 37.5 OR COALESCE($5, heart_rate) > 80 THEN 'warning'
               ELSE 'safe'
             END),
           last_updated = CURRENT_TIMESTAMP
       WHERE operator_id = $7
       RETURNING *`,
      [name, role, zone, temperature, heart_rate, operatorStatus, operatorId]
    );
    return result.rows[0];
  }

  // Delete operator
  static async delete(operatorId) {
    const result = await pool.query(
      'DELETE FROM operators WHERE operator_id = $1 RETURNING operator_id',
      [operatorId]
    );
    return result.rows[0];
  }
}

module.exports = Operator;


