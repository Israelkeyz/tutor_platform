// backend/controllers/assessmentController.js
const db = require("../config/db");

/**
 * [ALL ROLES] Get weekly assessments for a specific tutoring request
 */
exports.getAssessmentsByRequest = async (req, res) => {
  try {
    const { requestId } = req.params;

    const [assessments] = await db.query(
      `SELECT wa.*, tr.subject_or_exam, tr.duration_weeks, tr.appointment_status 
             FROM weekly_assessments wa
             JOIN tutor_requests tr ON wa.tutor_request_id = tr.id
             WHERE wa.tutor_request_id = ?
             ORDER BY wa.week_number ASC`,
      [requestId],
    );

    res.json({ assessments });
  } catch (error) {
    console.error("[Get Assessments Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching weekly assessments." });
  }
};

/**
 * [TUTOR] Fill or update tutor notes & subject taught for a specific week assessment
 */
exports.updateTutorAssessment = async (req, res) => {
  try {
    const tutorId = req.user.id;
    const { assessmentId } = req.params;
    const { tutor_notes, subject_taught_this_week } = req.body;

    // Verify assessment belongs to a request assigned to this tutor
    const [assessments] = await db.query(
      `SELECT wa.* FROM weekly_assessments wa
             JOIN tutor_requests tr ON wa.tutor_request_id = tr.id
             WHERE wa.id = ? AND tr.tutor_id = ?`,
      [assessmentId, tutorId],
    );

    if (assessments.length === 0) {
      return res
        .status(404)
        .json({
          error:
            "Weekly assessment not found or you are not assigned to this tutoring session.",
        });
    }

    await db.query(
      `UPDATE weekly_assessments SET tutor_notes = ?, subject_taught_this_week = ?, status = 'submitted' WHERE id = ?`,
      [tutor_notes, subject_taught_this_week, assessmentId],
    );

    res.json({ message: "Tutor weekly assessment updated successfully." });
  } catch (error) {
    console.error("[Update Tutor Assessment Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while updating tutor assessment." });
  }
};

/**
 * [STUDENT / PARENT] Fill or update student/parent feedback & performance rating for a specific week
 */
exports.updateClientAssessment = async (req, res) => {
  try {
    const clientId = req.user.id;
    const { assessmentId } = req.params;
    const { student_parent_feedback, student_performance_rating } = req.body;

    // Verify assessment belongs to a request owned by this student/parent
    const [assessments] = await db.query(
      `SELECT wa.* FROM weekly_assessments wa
             JOIN tutor_requests tr ON wa.tutor_request_id = tr.id
             WHERE wa.id = ? AND tr.user_id = ?`,
      [assessmentId, clientId],
    );

    if (assessments.length === 0) {
      return res
        .status(404)
        .json({ error: "Weekly assessment not found or unauthorized." });
    }

    await db.query(
      `UPDATE weekly_assessments SET student_parent_feedback = ?, student_performance_rating = ? WHERE id = ?`,
      [student_parent_feedback, student_performance_rating, assessmentId],
    );

    res.json({
      message: "Student/Parent weekly feedback submitted successfully.",
    });
  } catch (error) {
    console.error("[Update Client Assessment Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while updating client assessment." });
  }
};

/**
 * [ADMIN] Get combined weekly assessment report document for download/review
 */
exports.getAdminCombinedAssessmentReport = async (req, res) => {
  try {
    const { requestId } = req.params;

    const [requestDetails] = await db.query(
      `SELECT tr.*, s.full_name as student_name, t.full_name as tutor_name 
             FROM tutor_requests tr
             JOIN users s ON tr.user_id = s.id
             LEFT JOIN users t ON tr.tutor_id = t.id
             WHERE tr.id = ?`,
      [requestId],
    );

    if (requestDetails.length === 0) {
      return res.status(404).json({ error: "Tutor request not found." });
    }

    const [assessments] = await db.query(
      `SELECT * FROM weekly_assessments WHERE tutor_request_id = ? ORDER BY week_number ASC`,
      [requestId],
    );

    res.json({
      session_info: requestDetails[0],
      weekly_reports: assessments,
    });
  } catch (error) {
    console.error("[Admin Report Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while generating assessment report." });
  }
};
