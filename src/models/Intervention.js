const pool = require('../config/database');

class Intervention {
  // Get all interventions
  static async getAll() {
    const result = await pool.query(
      `SELECT 
        i.*,
        t.first_name || ' ' || t.last_name as technician_name
      FROM interventions i
      LEFT JOIN technicians t ON i.technician_id = t.technician_id
      ORDER BY i.created_at DESC`
    );
    return result.rows;
  }

  // Get by ID
  static async getById(interventionId) {
    const result = await pool.query(
      `SELECT 
        i.*,
        t.first_name || ' ' || t.last_name as technician_name
      FROM interventions i
      LEFT JOIN technicians t ON i.technician_id = t.technician_id
      WHERE i.intervention_id = $1`,
      [interventionId]
    );
    return result.rows[0];
  }

  // Create intervention
  static async create(interventionData) {
    const {
      equipment,
      type,
      status = 'pending',
      technician_id,
      scheduled_date,
      completed_date,
      description
    } = interventionData;

    const result = await pool.query(
      `INSERT INTO interventions 
       (equipment, type, status, technician_id, scheduled_date, completed_date, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [equipment, type, status, technician_id, scheduled_date, completed_date, description]
    );
    return result.rows[0];
  }

  // Update intervention
  static async update(interventionId, updates) {
    const {
      equipment,
      type,
      status,
      technician_id,
      scheduled_date,
      completed_date,
      description
    } = updates;

    const result = await pool.query(
      `UPDATE interventions 
       SET equipment = COALESCE($1, equipment),
           type = COALESCE($2, type),
           status = COALESCE($3, status),
           technician_id = COALESCE($4, technician_id),
           scheduled_date = COALESCE($5, scheduled_date),
           completed_date = COALESCE($6, completed_date),
           description = COALESCE($7, description),
           updated_at = CURRENT_TIMESTAMP
       WHERE intervention_id = $8
       RETURNING *`,
      [equipment, type, status, technician_id, scheduled_date, completed_date, description, interventionId]
    );
    return result.rows[0];
  }

  // Delete intervention
  static async delete(interventionId) {
    const result = await pool.query(
      'DELETE FROM interventions WHERE intervention_id = $1 RETURNING intervention_id',
      [interventionId]
    );
    return result.rows[0];
  }
}

module.exports = Intervention;


