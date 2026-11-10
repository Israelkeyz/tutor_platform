// backend/controllers/tutorRequestController.js
const db = require("../config/db");
const { sendTutorAssignmentEmail } = require("../utils/email");

/**
 * [STUDENT / PARENT] Submit a Tutor Request Form (TRF)
 */
exports.createTutorRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      child_id,
      subject_or_exam,
      city,
      full_venue_address,
      schedule_details,
      duration_weeks,
    } = req.body;

    if (
      !subject_or_exam ||
      !city ||
      !full_venue_address ||
      !schedule_details ||
      !duration_weeks
    ) {
      return res
        .status(400)
        .json({ error: "Please provide all required request details." });
    }

    await db.query(
      `INSERT INTO tutor_requests (user_id, child_id, subject_or_exam, city, full_venue_address, schedule_details, duration_weeks) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        child_id || null,
        subject_or_exam,
        city,
        full_venue_address,
        schedule_details,
        duration_weeks,
      ],
    );

    res.status(201).json({
      message:
        "Tutor request submitted successfully. Awaiting admin review and assignment.",
    });
  } catch (error) {
    console.error("[Create Tutor Request Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while submitting tutor request." });
  }
};

/**
 * [ADMIN] Filter and list tutors by City and/or Subject (based on quizzes passed)
 */
exports.getFilteredTutors = async (req, res) => {
  try {
    const { city, subject } = req.query;
    let query = `
            SELECT DISTINCT u.id, u.full_name, u.email, u.country, u.city, u.passport_url, u.quiz_passed, u.created_at 
            FROM users u
            LEFT JOIN tutor_quiz_attempts tqa ON u.id = tqa.tutor_id
            LEFT JOIN quizzes q ON tqa.quiz_id = q.id
            WHERE u.role = 'tutor'
        `;
    let queryParams = [];

    // Apply City filter if provided
    if (city) {
      query += ` AND u.city LIKE ?`;
      queryParams.push(`%${city}%`);
    }

    // Apply Subject filter if provided (checking if tutor passed a quiz for that subject)
    if (subject) {
      query += ` AND q.subject LIKE ? AND tqa.passed = TRUE`;
      queryParams.push(`%${subject}%`);
    }

    query += ` ORDER BY u.created_at DESC`;

    const [tutors] = await db.query(query, queryParams);
    res.json({ tutors });
  } catch (error) {
    console.error("[Filter Tutors Error]:", error);
    res.status(500).json({ error: "Server error while filtering tutors." });
  }
};

/**
 * [ADMIN] View full tutor details including bio-data, passport, and certificates
 */
exports.getTutorDetailsAdmin = async (req, res) => {
  try {
    const { tutorId } = req.params;

    const [users] = await db.query(
      `SELECT id, full_name, email, country, city, passport_url, quiz_passed, created_at FROM users WHERE id = ? AND role = 'tutor'`,
      [tutorId],
    );

    if (users.length === 0) {
      return res.status(404).json({ error: "Tutor not found." });
    }

    const tutor = users[0];

    // Fetch all uploaded certificates for this tutor
    const [certificates] = await db.query(
      `SELECT id, document_type, file_url, uploaded_at FROM tutor_certifications WHERE tutor_id = ?`,
      [tutorId],
    );

    // Fetch quiz attempt history
    const [quizAttempts] = await db.query(
      `SELECT tqa.*, q.title as quiz_title, q.subject FROM tutor_quiz_attempts tqa 
             JOIN quizzes q ON tqa.quiz_id = q.id 
             WHERE tqa.tutor_id = ?`,
      [tutorId],
    );

    res.json({ tutor, certificates, quizAttempts });
  } catch (error) {
    console.error("[Get Tutor Details Admin Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching tutor details." });
  }
};

/**
 * [ADMIN] Manually assign a tutor to a request & notify tutor via email (Sanitized venue)
 */
exports.assignTutorToRequest = async (req, res) => {
  try {
    const { requestId } = req.params;
    const { tutor_id } = req.body;

    if (!tutor_id) {
      return res
        .status(400)
        .json({ error: "Tutor ID is required for assignment." });
    }

    // 1. Verify request exists
    const [requests] = await db.query(
      "SELECT * FROM tutor_requests WHERE id = ?",
      [requestId],
    );
    if (requests.length === 0)
      return res.status(404).json({ error: "Tutor request not found." });

    const request = requests[0];

    // 2. Verify tutor exists and has role 'tutor'
    const [tutors] = await db.query(
      'SELECT id, full_name, email FROM users WHERE id = ? AND role = "tutor"',
      [tutor_id],
    );
    if (tutors.length === 0)
      return res
        .status(404)
        .json({ error: "Assigned user is not a valid tutor." });

    const tutor = tutors[0];

    // 3. Update tutor request with assigned tutor and status
    await db.query(
      `UPDATE tutor_requests SET tutor_id = ?, appointment_status = 'assigned_pending_acceptance' WHERE id = ?`,
      [tutor_id, requestId],
    );

    // 4. Send email notification to tutor (Passing only City venue, leaving out street address)
    await sendTutorAssignmentEmail(tutor.email, tutor.full_name, {
      subject_or_exam: request.subject_or_exam,
      city: request.city, // Sanitized city only
      schedule_details: request.schedule_details,
      duration_weeks: request.duration_weeks,
    });

    res.json({
      message: "Tutor assigned successfully and notified via email.",
    });
  } catch (error) {
    console.error("[Assign Tutor Error]:", error);
    res.status(500).json({ error: "Server error while assigning tutor." });
  }
};

/**
 * [TUTOR] View assigned lessons / appointment requests
 */
exports.getTutorAssignments = async (req, res) => {
  try {
    const tutorId = req.user.id;

    // [UPDATED] Explicitly select non-sensitive fields; full_venue_address is excluded.
    const [assignments] = await db.query(
      `SELECT 
                tr.id,
                tr.subject_or_exam,
                tr.city,
                tr.schedule_details,
                tr.payment_status,
                tr.appointment_status,
                tr.duration_weeks,
                tr.created_at,
                u.full_name AS client_name,
                u.country AS client_country 
             FROM tutor_requests tr
             JOIN users u ON tr.user_id = u.id
             WHERE tr.tutor_id = ?
             ORDER BY tr.created_at DESC`,
      [tutorId],

      // const [assignments] = await db.query(
      //   `SELECT tr.*, u.full_name as client_name, u.country as client_country
      //          FROM tutor_requests tr
      //          JOIN users u ON tr.user_id = u.id
      //          WHERE tr.tutor_id = ?
      //          ORDER BY tr.created_at DESC`,
      //   [tutorId],
    );

    res.json({ assignments });
  } catch (error) {
    console.error("[Get Tutor Assignments Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching tutor assignments." });
  }
};

/**
 * [TUTOR] Accept or reject an assigned tutoring appointment
 * [UPDATED] If accepted, automatically generates weekly assessment slots based on duration_weeks
 */
exports.respondToAssignment = async (req, res) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const tutorId = req.user.id;
    const { requestId } = req.params;
    const { action } = req.body; // 'accept' or 'reject'

    if (!["accept", "reject"].includes(action)) {
      return res
        .status(400)
        .json({ error: 'Invalid action. Must be "accept" or "reject".' });
    }

    const [requests] = await connection.query(
      "SELECT * FROM tutor_requests WHERE id = ? AND tutor_id = ?",
      [requestId, tutorId],
    );
    if (requests.length === 0) {
      connection.release();
      return res.status(404).json({
        error: "Assignment request not found or not assigned to you.",
      });
    }

    const request = requests[0];
    const newStatus = action === "accept" ? "ongoing" : "terminated";

    await connection.query(
      "UPDATE tutor_requests SET appointment_status = ? WHERE id = ?",
      [newStatus, requestId],
    );

    // If accepted, auto-generate weekly assessment slots
    if (action === "accept") {
      const weeks = request.duration_weeks || 1;
      for (let w = 1; w <= weeks; w++) {
        // Check if assessment for this week already exists to prevent duplicates
        const [existingAssessment] = await connection.query(
          "SELECT id FROM weekly_assessments WHERE tutor_request_id = ? AND week_number = ?",
          [requestId, w],
        );
        if (existingAssessment.length === 0) {
          await connection.query(
            'INSERT INTO weekly_assessments (tutor_request_id, week_number, status) VALUES (?, ?, "draft")',
            [requestId, w],
          );
        }
      }
    }

    await connection.commit();
    connection.release();

    res.json({
      message: `Assignment successfully ${action === "accept" ? "accepted (Status: ongoing, weekly assessment slots generated)" : "rejected (Status: terminated)"}.`,
    });
  } catch (error) {
    await connection.rollback();
    connection.release();
    console.error("[Respond Assignment Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while responding to assignment." });
  }
};

/**
 * [STUDENT / PARENT] View own submitted tutor requests and status
 */
exports.getMyRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const [requests] = await db.query(
      `SELECT tr.*, t.full_name as tutor_name, t.email as tutor_email, t.city as tutor_city
             FROM tutor_requests tr
             LEFT JOIN users t ON tr.tutor_id = t.id
             WHERE tr.user_id = ?
             ORDER BY tr.created_at DESC`,
      [userId],
    );

    res.json({ requests });
  } catch (error) {
    console.error("[Get My Requests Error]:", error);
    res.status(500).json({ error: "Server error while fetching requests." });
  }
};

/**
 * [UPDATE]
 * [ADMIN] View single tutor request details (including full address, client info, and assigned tutor info)
 */
exports.getSingleRequestDetailsAdmin = async (req, res) => {
  try {
    const { requestId } = req.params;

    const [requests] = await db.query(
      `SELECT tr.*, 
                    s.full_name as client_name, s.email as client_email, s.country as client_country, s.city as client_city, s.passport_url as client_passport,
                    t.full_name as tutor_name, t.email as tutor_email, t.city as tutor_city, t.quiz_passed as tutor_quiz_passed,
                    c.child_name, c.age as child_age
             FROM tutor_requests tr
             JOIN users s ON tr.user_id = s.id
             LEFT JOIN users t ON tr.tutor_id = t.id
             LEFT JOIN children c ON tr.child_id = c.id
             WHERE tr.id = ?`,
      [requestId],
    );

    if (requests.length === 0) {
      return res.status(404).json({ error: "Tutor request not found." });
    }

    res.json({ request: requests[0] });
  } catch (error) {
    console.error("[Get Single Request Admin Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching request details." });
  }
};

/**
 * [UPDATE]
 * [ADMIN] Get list of all registered tutors for the Manage Tutors tab
 */
exports.getAllTutorsAdmin = async (req, res) => {
  try {
    const [tutors] = await db.query(
      `SELECT u.id, u.full_name, u.email, u.phone, u.country, u.city, u.passport_url, u.quiz_passed, u.created_at,
                    (SELECT COUNT(*) FROM tutor_certifications tc WHERE tc.tutor_id = u.id) as certificate_count
             FROM users u
             WHERE u.role = 'tutor'
             ORDER BY u.created_at DESC`,
    );
    res.json({ tutors });
  } catch (error) {
    console.error("[Get All Tutors Admin Error]:", error);
    res.status(500).json({ error: "Server error while fetching tutors." });
  }
};
