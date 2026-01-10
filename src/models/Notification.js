const pool = require('../config/database');

class Notification {
  static async getAll(userId, options = {}) {
    const { limit = 50, offset = 0, unreadOnly = false } = options;
    
    let query = `
      SELECT 
        notification_id,
        user_id,
        type,
        title,
        message,
        is_read,
        created_at,
        read_at
      FROM notifications
      WHERE user_id = $1
    `;
    
    const params = [userId];
    
    if (unreadOnly) {
      query += ' AND is_read = false';
    }
    
    query += ' ORDER BY created_at DESC LIMIT $2 OFFSET $3';
    params.push(limit, offset);
    
    const result = await pool.query(query, params);
    return result.rows;
  }

  static async getById(notificationId, userId) {
    const result = await pool.query(
      `SELECT 
        notification_id,
        user_id,
        type,
        title,
        message,
        is_read,
        created_at,
        read_at
      FROM notifications
      WHERE notification_id = $1 AND user_id = $2`,
      [notificationId, userId]
    );
    return result.rows[0];
  }

  static async getUnreadCount(userId) {
    const result = await pool.query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false',
      [userId]
    );
    return parseInt(result.rows[0].count, 10);
  }

  static async create(notificationData) {
    const { userId, type, title, message } = notificationData;
    
    const result = await pool.query(
      `INSERT INTO notifications (user_id, type, title, message, is_read)
       VALUES ($1, $2, $3, $4, false)
       RETURNING notification_id, user_id, type, title, message, is_read, created_at, read_at`,
      [userId, type, title, message]
    );
    
    return result.rows[0];
  }

  static async markAsRead(notificationId, userId) {
    const result = await pool.query(
      `UPDATE notifications
       SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE notification_id = $1 AND user_id = $2
       RETURNING notification_id, user_id, type, title, message, is_read, created_at, read_at`,
      [notificationId, userId]
    );
    return result.rows[0];
  }

  static async markAllAsRead(userId) {
    await pool.query(
      `UPDATE notifications
       SET is_read = true, read_at = CURRENT_TIMESTAMP
       WHERE user_id = $1 AND is_read = false`,
      [userId]
    );
  }

  static async delete(notificationId, userId) {
    const result = await pool.query(
      'DELETE FROM notifications WHERE notification_id = $1 AND user_id = $2 RETURNING notification_id',
      [notificationId, userId]
    );
    return result.rows[0];
  }
}

module.exports = Notification;


