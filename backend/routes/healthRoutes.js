const express = require("express");
const healthRouter = express.Router();

// Adjust this import to match your existing mysql2 pool export
const pool = require("../config/db");

function getMaskedDbTarget() {
  const rawUri = process.env.MYSQL_ADDON_URI;
  if (rawUri) {
    try {
      const parsed = new URL(rawUri);
      return {
        source: "MYSQL_ADDON_URI",
        host: parsed.hostname,
        port: parsed.port || "3306",
        database: parsed.pathname.replace(/^\//, "") || "(none)",
        userPrefix: parsed.username
          ? `${parsed.username.slice(0, 2)}***`
          : "(none)",
      };
    } catch {
      return { source: "MYSQL_ADDON_URI", parseError: true };
    }
  }

  return {
    source: "discrete_env",
    host: process.env.DB_HOST || "(unset)",
    port: process.env.DB_PORT || "3306",
    database: process.env.DB_NAME || "(unset)",
    userPrefix: process.env.DB_USER
      ? `${process.env.DB_USER.slice(0, 2)}***`
      : "(unset)",
  };
}

healthRouter.get("/health", async (req, res) => {
  const startedAt = Date.now();
  let connection;

  try {
    // Support either a promise pool (mysql2/promise) or callback pool (mysql2)
    const isPromisePool =
      typeof pool.getConnection === "function" && pool.promise === undefined;

    if (typeof pool.promise === "function") {
      connection = await pool.promise().getConnection();
      await connection.query("SELECT 1");
      connection.release();
    } else if (isPromisePool) {
      connection = await pool.getConnection();
      await connection.query("SELECT 1");
      connection.release();
    } else {
      await new Promise((resolve, reject) => {
        pool.getConnection((err, conn) => {
          if (err) return reject(err);
          conn.query("SELECT 1", (queryErr) => {
            conn.release();
            if (queryErr) return reject(queryErr);
            resolve();
          });
        });
      });
    }

    return res.status(200).json({
      status: "ok",
      uptimeSeconds: Math.floor(process.uptime()),
      database: {
        status: "up",
        latencyMs: Date.now() - startedAt,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    // Detailed debug info stays in server logs only—never returned to the client
    console.error("[HealthCheck] Database check failed:", {
      code: err.code,
      errno: err.errno,
      syscall: err.syscall,
      address: err.address,
      port: err.port,
      target: getMaskedDbTarget(),
      message: err.message,
    });

    return res.status(503).json({
      status: "degraded",
      uptimeSeconds: Math.floor(process.uptime()),
      database: {
        status: "down",
        latencyMs: Date.now() - startedAt,
      },
      timestamp: new Date().toISOString(),
    });
  }
});

module.exports = healthRouter;
