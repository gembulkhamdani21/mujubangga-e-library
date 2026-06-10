const mysql = require("mysql2/promise");

const db = mysql.createPool({
  host: process.env.DB_HOST,

  user: process.env.DB_USER,

  password: process.env.DB_PASSWORD,

  database: process.env.DB_NAME,

  waitForConnections: true,

  connectionLimit: 10,

  queueLimit: 0,
});

// TEST CONNECTION & MIGRATIONS
(async () => {
  try {
    const connection = await db.getConnection();

    // Ensure books table has description
    await connection.query(
      `ALTER TABLE books ADD COLUMN IF NOT EXISTS description TEXT AFTER stock`,
    );

    // Create members table (replacing students)
    await connection.query(`
      CREATE TABLE IF NOT EXISTS members (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nis VARCHAR(50) UNIQUE NOT NULL,
        member_name VARCHAR(255) NOT NULL,
        class_name ENUM('7', '8', '9') NOT NULL,
        address TEXT,
        phone VARCHAR(50),
        email VARCHAR(255),
        password VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Ensure new columns exist for existing installations
    await connection.query(
      `ALTER TABLE members ADD COLUMN IF NOT EXISTS address TEXT AFTER class_name`,
    );
    await connection.query(
      `ALTER TABLE members ADD COLUMN IF NOT EXISTS phone VARCHAR(50) AFTER address`,
    );
    await connection.query(
      `ALTER TABLE members ADD COLUMN IF NOT EXISTS email VARCHAR(255) AFTER phone`,
    );

    // NOTE: do not attempt column rename automatically here because production schema may differ
    // If you need to rename borrowings.student_name -> borrowings.member_name, do it manually via migration.

    // Ensure suggestions table for kritik & saran
    await connection.query(`
      CREATE TABLE IF NOT EXISTS suggestions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nis VARCHAR(50) NOT NULL,
        member_name VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Database berhasil terkoneksi dan schema diperiksa");

    connection.release();
  } catch (error) {
    console.log("Database initialization error:", error.message);
  }
})();

module.exports = db;
