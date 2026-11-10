// backend/controllers/adminManagementController.js
const db = require("../config/db");

/**
 * [ADMIN] Update appointment status (e.g., ongoing, completed, terminated, or reactivate)
 */
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { appointment_status } = req.body;

    const validStatuses = [
      "pending_assignment",
      "assigned_pending_acceptance",
      "ongoing",
      "completed",
      "terminated",
    ];
    if (!validStatuses.includes(appointment_status))
      return res
        .status(400)
        .json({ error: "Invalid appointment status value." });

    const [existing] = await db.query(
      "SELECT id FROM tutor_requests WHERE id = ?",
      [requestId],
    );
    if (existing.length === 0)
      return res.status(404).json({ error: "Tutor request not found." });

    await db.query(
      "UPDATE tutor_requests SET appointment_status = ? WHERE id = ?",
      [appointment_status, requestId],
    );

    res.json({
      message: `Appointment status successfully updated to '${appointment_status}'.`,
    });
  } catch (error) {
    console.error("[Update Appointment Status Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while updating appointment status." });
  }
};

/**
 * [ADMIN] Update payment status (e.g., pending, paid_online, paid_cash)
 */
exports.updatePaymentStatus = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { payment_status } = req.body;

    const validPayments = ["pending", "paid_online", "paid_cash"];
    if (!validPayments.includes(payment_status))
      return res.status(400).json({ error: "Invalid payment status value." });

    const [existing] = await db.query(
      "SELECT id FROM tutor_requests WHERE id = ?",
      [requestId],
    );
    if (existing.length === 0)
      return res.status(404).json({ error: "Tutor request not found." });

    await db.query(
      "UPDATE tutor_requests SET payment_status = ? WHERE id = ?",
      [payment_status, requestId],
    );

    res.json({
      message: `Payment status successfully updated to '${payment_status}'.`,
    });
  } catch (error) {
    console.error("[Update Payment Status Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while updating payment status." });
  }
};

/**
 * [ADMIN] View all platform tutor requests / appointments
 */
exports.getAllPlatformRequests = async (req, res) => {
  try {
    const [requests] = await db.query(
      `SELECT tr.*, s.full_name as client_name, t.full_name as tutor_name 
             FROM tutor_requests tr
             JOIN users s ON tr.user_id = s.id
             LEFT JOIN users t ON tr.tutor_id = t.id
             ORDER BY tr.created_at DESC`,
    );

    res.json({ requests });
  } catch (error) {
    console.error("[Get All Requests Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching platform requests." });
  }
};

/**
 * [UPDATE]
 * [ADMIN] List all students and parents with passport photos
 * Supports optional name / city filters via query string
 */
exports.getAllClients = async (req, res) => {
  try {
    const { name, city } = req.query;

    let query = `
      SELECT id, role, full_name, email, phone, country, city, passport_url, created_at
      FROM users
      WHERE role IN ('student', 'parent')
    `;
    const params = [];

    if (name) {
      query += ` AND full_name LIKE ?`;
      params.push(`%${name}%`);
    }
    if (city) {
      query += ` AND city LIKE ?`;
      params.push(`%${city}%`);
    }

    query += ` ORDER BY created_at DESC`;

    const [clients] = await db.query(query, params);
    res.json({ clients });
  } catch (error) {
    console.error("[Get All Clients Error]:", error);
    res.status(500).json({ error: "Server error while fetching clients." });
  }
};
