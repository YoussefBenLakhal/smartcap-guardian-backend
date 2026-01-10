const pool = require('../config/database');

class SparePart {
  // Get all spare parts
  static async getAll() {
    const result = await pool.query(
      'SELECT * FROM spare_parts ORDER BY created_at DESC'
    );
    return result.rows;
  }

  // Get by ID
  static async getById(partId) {
    const result = await pool.query(
      'SELECT * FROM spare_parts WHERE part_id = $1',
      [partId]
    );
    return result.rows[0];
  }

  // Create spare part
  static async create(partData) {
    const {
      reference,
      name,
      category,
      quantity = 0,
      min_threshold = 0,
      price,
      status
    } = partData;

    // Determine status based on quantity
    let partStatus = status;
    if (!partStatus) {
      if (quantity === 0) {
        partStatus = 'out_of_stock';
      } else if (quantity < min_threshold) {
        partStatus = 'low_stock';
      } else {
        partStatus = 'ok';
      }
    }

    const result = await pool.query(
      `INSERT INTO spare_parts 
       (reference, name, category, quantity, min_threshold, price, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [reference, name, category, quantity, min_threshold, price, partStatus]
    );
    return result.rows[0];
  }

  // Update spare part
  static async update(partId, updates) {
    const {
      name,
      category,
      quantity,
      min_threshold,
      price,
      status
    } = updates;

    // Determine status if quantity changed
    let partStatus = status;
    if (quantity !== undefined && !partStatus) {
      if (quantity === 0) {
        partStatus = 'out_of_stock';
      } else if (min_threshold !== undefined && quantity < min_threshold) {
        partStatus = 'low_stock';
      } else {
        partStatus = 'ok';
      }
    }

    const result = await pool.query(
      `UPDATE spare_parts 
       SET name = COALESCE($1, name),
           category = COALESCE($2, category),
           quantity = COALESCE($3, quantity),
           min_threshold = COALESCE($4, min_threshold),
           price = COALESCE($5, price),
           status = COALESCE($6, status, 
             CASE 
               WHEN COALESCE($3, quantity) = 0 THEN 'out_of_stock'
               WHEN COALESCE($3, quantity) < COALESCE($4, min_threshold) THEN 'low_stock'
               ELSE 'ok'
             END),
           updated_at = CURRENT_TIMESTAMP
       WHERE part_id = $7
       RETURNING *`,
      [name, category, quantity, min_threshold, price, partStatus, partId]
    );
    return result.rows[0];
  }

  // Delete spare part
  static async delete(partId) {
    const result = await pool.query(
      'DELETE FROM spare_parts WHERE part_id = $1 RETURNING part_id',
      [partId]
    );
    return result.rows[0];
  }
}

module.exports = SparePart;

