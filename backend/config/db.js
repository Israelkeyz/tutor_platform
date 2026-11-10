// backend/config/db.js
const mysql = require("mysql2/promise");
require("dotenv").config();

// Create connection pool without specifying database first (in case it needs to be created)
// UPDATED - for connections to Clever Cloud
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 2, // Keeps connection count extremely low for serverless/free-tier constraints
  queueLimit: 0,
  ssl: {
    rejectUnauthorized: false, // Required for secure cloud database handshakes
  },
});
// const pool = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0,
// });

module.exports = pool;
