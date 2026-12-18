// backend/config/db.js
const mysql = require("mysql2/promise");
require("dotenv").config();

let poolConfig;

// Check if a full Clever Cloud URI is provided in environment variables
if (process.env.MYSQL_ADDON_URI) {
  console.log("Clever Cloud URI provided");
  const uri = new URL(process.env.MYSQL_ADDON_URI);
  poolConfig = {
    host: uri.hostname,
    user: uri.username,
    password: uri.password,
    database: uri.pathname.replace(/^\//, ""),
    port: uri.port || 3306,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0,
    connectTimeout: 30000,
    ssl: {
      rejectUnauthorized: false,
    },
  };
  console.log(poolConfig.host, poolConfig.user);
} else {
  // Fallback to local or individual environment variables
  poolConfig = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "tutor_platform",
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 2,
    queueLimit: 0,
    connectTimeout: 30000,
    ssl:
      process.env.DB_HOST && process.env.DB_HOST !== "localhost"
        ? { rejectUnauthorized: false }
        : false,
  };
}

const pool = mysql.createPool(poolConfig);

module.exports = pool;
