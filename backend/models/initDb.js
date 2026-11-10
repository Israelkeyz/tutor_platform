// backend/models/initDb.js
const mysql = require("mysql2/promise");
const pool = require("../config/db");
require("dotenv").config();

async function initializeDatabase() {
  try {
    // const connection = await mysql.createConnection({
    //   host: process.env.DB_HOST,
    //   user: process.env.DB_USER,
    //   password: process.env.DB_PASSWORD,
    // });
    const connection = await pool.getConnection();
    console.log(
      "[Database] Connected successfully. Initializing schema tables...",
    );

    // await connection.query(
    //   `CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\`;`,
    // );
    // console.log(
    //   `[Database] Database '${process.env.DB_NAME}' checked/created successfully.`,
    // );
    // await connection.end();

    const db = require("../config/db");

    // [UPDATED] Added reset_token and reset_token_expires columns to users table
    await db.query(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                role ENUM('student', 'parent', 'tutor', 'admin') NOT NULL,
                full_name VARCHAR(150) NOT NULL,
                email VARCHAR(150) UNIQUE NOT NULL,
                phone VARCHAR(20) NULL,
                password_hash VARCHAR(255) NOT NULL,
                country VARCHAR(100) NOT NULL,
                city VARCHAR(100) NOT NULL,
                passport_url VARCHAR(255) NULL,
                is_verified BOOLEAN DEFAULT FALSE,
                verification_token VARCHAR(255) NULL,
                reset_token VARCHAR(255) NULL,
                reset_token_expires DATETIME NULL,
                quiz_passed BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS children (
                id INT AUTO_INCREMENT PRIMARY KEY,
                parent_id INT NOT NULL,
                child_name VARCHAR(100) NOT NULL,
                age INT NOT NULL,
                FOREIGN KEY (parent_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS tutor_certifications (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tutor_id INT NOT NULL,
                document_type VARCHAR(100) NOT NULL,
                file_url VARCHAR(255) NOT NULL,
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (tutor_id) REFERENCES users(id) ON DELETE CASCADE
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS quizzes (
                id INT AUTO_INCREMENT PRIMARY KEY,
                title VARCHAR(150) NOT NULL,
                subject VARCHAR(100) NOT NULL,
                duration_minutes INT NOT NULL,
                max_attempts INT DEFAULT 3,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS quiz_questions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                quiz_id INT NOT NULL,
                question_text TEXT NOT NULL,
                question_image_url VARCHAR(255) NULL,
                option_a VARCHAR(255) NOT NULL,
                option_b VARCHAR(255) NOT NULL,
                option_c VARCHAR(255) NOT NULL,
                option_d VARCHAR(255) NOT NULL,
                correct_option ENUM('A', 'B', 'C', 'D') NOT NULL,
                FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS tutor_quiz_attempts (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tutor_id INT NOT NULL,
                quiz_id INT NOT NULL,
                score INT NOT NULL,
                total_questions INT NOT NULL,
                passed BOOLEAN NOT NULL,
                attempt_number INT NOT NULL,
                attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (tutor_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS tutor_requests (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                child_id INT NULL,
                tutor_id INT NULL,
                subject_or_exam VARCHAR(150) NOT NULL,
                city VARCHAR(100) NOT NULL,
                full_venue_address TEXT NOT NULL,
                schedule_details TEXT NOT NULL,
                payment_status ENUM('pending', 'paid_online', 'paid_cash') DEFAULT 'pending',
                appointment_status ENUM('pending_assignment', 'assigned_pending_acceptance', 'ongoing', 'completed', 'terminated') DEFAULT 'pending_assignment',
                duration_weeks INT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE SET NULL,
                FOREIGN KEY (tutor_id) REFERENCES users(id) ON DELETE SET NULL
            );
        `);

    await db.query(`
            CREATE TABLE IF NOT EXISTS weekly_assessments (
                id INT AUTO_INCREMENT PRIMARY KEY,
                tutor_request_id INT NOT NULL,
                week_number INT NOT NULL,
                tutor_notes TEXT NULL,
                student_parent_feedback TEXT NULL,
                student_performance_rating ENUM('Poor', 'Average', 'Good', 'Excellent') NULL,
                subject_taught_this_week VARCHAR(150) NULL,
                status ENUM('draft', 'submitted', 'locked') DEFAULT 'draft',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (tutor_request_id) REFERENCES tutor_requests(id) ON DELETE CASCADE
            );
        `);

    console.log("[Database] All tables successfully verified and initialized.");
  } catch (error) {
    console.error("[Database Error] Failed to initialize database:", error);
    process.exit(1);
  }
}

module.exports = initializeDatabase;
