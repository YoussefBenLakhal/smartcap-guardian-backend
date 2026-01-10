const pool = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  // Create user
  static async create(userData) {
    const { email, password, name, role, profile_picture_url } = userData;
    
    try {
      // Hash password
      const saltRounds = 10;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      
      // Check if username column exists and if it's NOT NULL
      const columnCheck = await pool.query(`
        SELECT column_name, is_nullable
        FROM information_schema.columns 
        WHERE table_name = 'users' AND column_name = 'username'
      `);
      
      const hasUsernameColumn = columnCheck.rows.length > 0;
      const usernameNullable = hasUsernameColumn && columnCheck.rows[0].is_nullable === 'YES';
      
      if (hasUsernameColumn && !usernameNullable) {
        // If username column exists and is NOT NULL, provide a value
        // Use email prefix or generate from name
        const username = email.split('@')[0] || name.toLowerCase().replace(/\s+/g, '_').substring(0, 50);
        const result = await pool.query(
          `INSERT INTO users (email, password_hash, name, role, username, profile_picture_url)
           VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING user_id, email, name, role, profile_picture_url, created_at`,
          [email, passwordHash, name, role || 'TECHNICIAN', username, profile_picture_url ?? null]
        );
        return result.rows[0];
      } else {
        // Standard insert - username is nullable or doesn't exist
        const result = await pool.query(
          `INSERT INTO users (email, password_hash, name, role, profile_picture_url)
           VALUES ($1, $2, $3, $4, $5)
           RETURNING user_id, email, name, role, profile_picture_url, created_at`,
          [email, passwordHash, name, role || 'TECHNICIAN', profile_picture_url ?? null]
        );
        return result.rows[0];
      }
    } catch (error) {
      console.error('❌ User.create error:', error.message);
      console.error('❌ Error code:', error.code);
      console.error('❌ Error detail:', error.detail);
      throw error;
    }
  }

  // Find user by email
  static async findByEmail(email) {
    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE email = $1',
        [email]
      );
      return result.rows[0];
    } catch (error) {
      console.error('❌ User.findByEmail error:', error.message);
      console.error('❌ Error code:', error.code);
      throw error;
    }
  }

  // Find user by ID
  static async findById(userId) {
    const result = await pool.query(
      'SELECT user_id, email, name, role, profile_picture_url, created_at FROM users WHERE user_id = $1',
      [userId]
    );
    return result.rows[0];
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Get all users
  static async getAll() {
    const result = await pool.query(
      'SELECT user_id, email, name, role, profile_picture_url, created_at FROM users ORDER BY created_at DESC'
    );
    return result.rows;
  }

  static async updateProfilePicture(userId, profilePictureUrl) {
    const result = await pool.query(
      `UPDATE users
       SET profile_picture_url = $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $2
       RETURNING user_id, email, name, role, profile_picture_url, created_at`,
      [profilePictureUrl, userId]
    );
    return result.rows[0];
  }

  static async updateProfile(userId, updates) {
    const { name, email, profile_picture_url } = updates;

    const result = await pool.query(
      `UPDATE users
       SET name = COALESCE($1, name),
           email = COALESCE($2, email),
           profile_picture_url = COALESCE($3, profile_picture_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE user_id = $4
       RETURNING user_id, email, name, role, profile_picture_url, created_at`,
      [name ?? null, email ?? null, profile_picture_url ?? null, userId]
    );

    return result.rows[0];
  }
}

module.exports = User;

