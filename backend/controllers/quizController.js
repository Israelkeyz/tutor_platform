// backend/controllers/quizController.js
const db = require("../config/db");
const { uploadToCloudinary } = require("../middleware/upload");
const { destroyCloudinaryAsset } = require("../utils/cloudinaryHelpers");

/**
 * [ADMIN] Create a new quiz
 */
exports.createQuiz = async (req, res) => {
  try {
    const { title, subject, duration_minutes, max_attempts } = req.body;

    if (!title || !subject || !duration_minutes) {
      return res.status(400).json({
        error: "Title, subject, and duration (minutes) are required.",
      });
    }

    const [result] = await db.query(
      `INSERT INTO quizzes (title, subject, duration_minutes, max_attempts) VALUES (?, ?, ?, ?)`,
      [title, subject, duration_minutes, max_attempts || 3],
    );

    res.status(201).json({
      message: "Quiz created successfully.",
      quizId: result.insertId,
    });
  } catch (error) {
    console.error("[Create Quiz Error]:", error);
    res.status(500).json({ error: "Server error while creating quiz." });
  }
};

/**
 * [ADMIN] Delete an entire quiz (cascades questions & attempts)
 */
exports.deleteQuiz = async (req, res) => {
  try {
    const { quizId } = req.params;

    const [existing] = await db.query("SELECT id FROM quizzes WHERE id = ?", [
      quizId,
    ]);
    if (existing.length === 0)
      return res.status(404).json({ error: "Quiz not found." });

    await db.query("DELETE FROM quizzes WHERE id = ?", [quizId]);
    res.json({
      message: "Quiz and all associated questions deleted successfully.",
    });
  } catch (error) {
    console.error("[Delete Quiz Error]:", error);
    res.status(500).json({ error: "Server error while deleting quiz." });
  }
};

// /**
//  * [ADMIN] Add a question to a quiz (supports optional image)
//  */
// exports.addQuestion = async (req, res) => {
//   try {
//     const { quizId } = req.params;
//     const {
//       question_text,
//       option_a,
//       option_b,
//       option_c,
//       option_d,
//       correct_option,
//     } = req.body;

//     if (
//       !question_text ||
//       !option_a ||
//       !option_b ||
//       !option_c ||
//       !option_d ||
//       !correct_option
//     ) {
//       return res.status(400).json({
//         error: "Question text, all 4 options, and correct option are required.",
//       });
//     }

//     // Check if optional question image was uploaded
//     const questionImageUrl = req.file
//       ? `/uploads/questions/${req.file.filename}`
//       : null;

//     await db.query(
//       `INSERT INTO quiz_questions (quiz_id, question_text, question_image_url, option_a, option_b, option_c, option_d, correct_option)
//              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
//       [
//         quizId,
//         question_text,
//         questionImageUrl,
//         option_a,
//         option_b,
//         option_c,
//         option_d,
//         correct_option,
//       ],
//     );

//     res.status(201).json({ message: "Question added successfully to quiz." });
//   } catch (error) {
//     console.error("[Add Question Error]:", error);
//     res.status(500).json({ error: "Server error while adding question." });
//   }
// };

// /**
//  * [ADMIN] Edit an existing quiz question
//  */
// exports.editQuestion = async (req, res) => {
//   try {
//     const { questionId } = req.params;
//     const {
//       question_text,
//       option_a,
//       option_b,
//       option_c,
//       option_d,
//       correct_option,
//     } = req.body;

//     const [existing] = await db.query(
//       "SELECT * FROM quiz_questions WHERE id = ?",
//       [questionId],
//     );
//     if (existing.length === 0) {
//       return res.status(404).json({ error: "Question not found." });
//     }

//     // Keep existing image if no new file is uploaded
//     let questionImageUrl = existing[0].question_image_url;
//     if (req.file) {
//       questionImageUrl = `/uploads/questions/${req.file.filename}`;
//     }

//     await db.query(
//       `UPDATE quiz_questions
//              SET question_text = ?, question_image_url = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ?
//              WHERE id = ?`,
//       [
//         question_text,
//         questionImageUrl,
//         option_a,
//         option_b,
//         option_c,
//         option_d,
//         correct_option,
//         questionId,
//       ],
//     );

//     res.json({ message: "Question updated successfully." });
//   } catch (error) {
//     console.error("[Edit Question Error]:", error);
//     res.status(500).json({ error: "Server error while editing question." });
//   }
// };

// /**
//  * [ADMIN] Delete a specific single question (Explicitly requested)
//  */
// exports.deleteQuestion = async (req, res) => {
//   try {
//     const { questionId } = req.params;

//     const [existing] = await db.query(
//       "SELECT id FROM quiz_questions WHERE id = ?",
//       [questionId],
//     );
//     if (existing.length === 0) {
//       return res.status(404).json({ error: "Question not found." });
//     }

//     await db.query("DELETE FROM quiz_questions WHERE id = ?", [questionId]);
//     res.json({ message: "Question deleted successfully." });
//   } catch (error) {
//     console.error("[Delete Question Error]:", error);
//     res.status(500).json({ error: "Server error while deleting question." });
//   }
// };

/**
 * [ADMIN] Add a question to a quiz (supports optional image)
 */
exports.addQuestion = async (req, res) => {
  try {
    const { quizId } = req.params;
    const {
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
    } = req.body;

    if (
      !question_text ||
      !option_a ||
      !option_b ||
      !option_c ||
      !option_d ||
      !correct_option
    ) {
      return res.status(400).json({
        error: "Question text, all 4 options, and correct option are required.",
      });
    }

    // Upload optional question image to Cloudinary if present
    let questionImageUrl = null;
    if (req.file) {
      const uploadedImage = await uploadToCloudinary(
        req.file.buffer,
        "tutor_platform/questions",
        "image",
      );
      questionImageUrl = uploadedImage.secure_url;
    }

    await db.query(
      `INSERT INTO quiz_questions (quiz_id, question_text, question_image_url, option_a, option_b, option_c, option_d, correct_option) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        quizId,
        question_text,
        questionImageUrl,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
      ],
    );

    res.status(201).json({ message: "Question added successfully to quiz." });
  } catch (error) {
    console.error("[Add Question Error]:", error);
    res.status(500).json({ error: "Server error while adding question." });
  }
};

/**
 * [ADMIN] Edit an existing quiz question
 */
exports.editQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;
    const {
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
    } = req.body;

    const [existing] = await db.query(
      "SELECT * FROM quiz_questions WHERE id = ?",
      [questionId],
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: "Question not found." });
    }

    const currentQuestion = existing[0];
    const previousImageUrl = currentQuestion.question_image_url;

    // Upload replacement image to Cloudinary if provided; otherwise keep existing
    let questionImageUrl = previousImageUrl;
    let imageReplaced = false;

    if (req.file) {
      const uploadedImage = await uploadToCloudinary(
        req.file.buffer,
        "tutor_platform/questions",
        "image",
      );
      questionImageUrl = uploadedImage.secure_url;
      imageReplaced = true;
    }

    await db.query(
      `UPDATE quiz_questions 
             SET question_text = ?, question_image_url = ?, option_a = ?, option_b = ?, option_c = ?, option_d = ?, correct_option = ? 
             WHERE id = ?`,
      [
        question_text ?? currentQuestion.question_text,
        questionImageUrl,
        option_a ?? currentQuestion.option_a,
        option_b ?? currentQuestion.option_b,
        option_c ?? currentQuestion.option_c,
        option_d ?? currentQuestion.option_d,
        correct_option ?? currentQuestion.correct_option,
        questionId,
      ],
    );

    if (imageReplaced && previousImageUrl) {
      await destroyCloudinaryAsset(previousImageUrl, "image");
    }

    res.json({ message: "Question updated successfully." });
  } catch (error) {
    console.error("[Edit Question Error]:", error);
    res.status(500).json({ error: "Server error while editing question." });
  }
};

/**
 * [ADMIN] Delete a specific single question (Explicitly requested)
 */
exports.deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const [existing] = await db.query(
      "SELECT id, question_image_url FROM quiz_questions WHERE id = ?",
      [questionId],
    );
    if (existing.length === 0) {
      return res.status(404).json({ error: "Question not found." });
    }

    const imageUrl = existing[0].question_image_url;

    await db.query("DELETE FROM quiz_questions WHERE id = ?", [questionId]);

    if (imageUrl) {
      await destroyCloudinaryAsset(imageUrl, "image");
    }

    res.json({ message: "Question deleted successfully." });
  } catch (error) {
    console.error("[Delete Question Error]:", error);
    res.status(500).json({ error: "Server error while deleting question." });
  }
};

/**
 * [UPDATED]
 * [PUBLIC/ALL] Get all quizzes list
 */
// exports.getAllQuizzes = async (req, res) => {
//   try {
//     const [quizzes] = await db.query(
//       "SELECT * FROM quizzes ORDER BY created_at DESC",
//     );
//     res.json({ quizzes });
//   } catch (error) {
//     console.error("[Get Quizzes Error]:", error);
//     res.status(500).json({ error: "Server error while fetching quizzes." });
//   }
// };
exports.getAllQuizzes = async (req, res) => {
  try {
    const [quizzes] = await db.query(
      "SELECT * FROM quizzes ORDER BY created_at DESC",
    );

    // For tutors: attach attempt stats and hide quizzes already passed
    if (req.user && req.user.role === "tutor") {
      const tutorId = req.user.id;

      const [attempts] = await db.query(
        `SELECT quiz_id,
                COUNT(*) AS attempts_used,
                MAX(CASE WHEN passed = 1 OR passed = TRUE THEN 1 ELSE 0 END) AS has_passed
         FROM tutor_quiz_attempts
         WHERE tutor_id = ?
         GROUP BY quiz_id`,
        [tutorId],
      );

      const attemptMap = {};
      attempts.forEach((a) => {
        const key = Number(a.quiz_id);
        const used = Number(a.attempts_used) || 0;
        const passed = Number(a.has_passed) === 1;
        attemptMap[key] = { attempts_used: used, has_passed: passed };
      });

      const enriched = quizzes
        .map((q) => {
          const id = Number(q.id);
          const stats = attemptMap[id] || {
            attempts_used: 0,
            has_passed: false,
          };
          const maxAttempts = Number(q.max_attempts) || 3;
          const attempts_used = stats.attempts_used;
          return {
            ...q,
            id,
            attempts_used,
            has_passed: stats.has_passed,
            attempts_left: Math.max(0, maxAttempts - attempts_used),
          };
        })
        // Do not show quizzes the tutor has already passed
        .filter((q) => !q.has_passed);

      return res.json({ quizzes: enriched });
    }

    res.json({ quizzes });
  } catch (error) {
    console.error("[Get Quizzes Error]:", error);
    res.status(500).json({ error: "Server error while fetching quizzes." });
  }
};
/**
 * [UPDATED]
 * [TUTOR/ADMIN] Get single quiz details with questions
 * Note: For tutors taking tests, we strip out 'correct_option' so answers can't be inspected via browser network inspection.
 */
// exports.getQuizDetails = async (req, res) => {
//   try {
//     const { quizId } = req.params;
//     const isAdmin = req.user.role === "admin";

//     const [quizzes] = await db.query("SELECT * FROM quizzes WHERE id = ?", [
//       quizId,
//     ]);
//     if (quizzes.length === 0) {
//       return res.status(404).json({ error: "Quiz not found." });
//     }

//     const quiz = quizzes[0];
//     let [questions] = await db.query(
//       "SELECT * FROM quiz_questions WHERE quiz_id = ?",
//       [quizId],
//     );

//     // If user is a tutor taking the test, remove correct answers from payload for security
//     if (!isAdmin) {
//       questions = questions.map((q) => ({
//         id: q.id,
//         question_text: q.question_text,
//         question_image_url: q.question_image_url,
//         option_a: q.option_a,
//         option_b: q.option_b,
//         option_c: q.option_c,
//         option_d: q.option_d,
//       }));
//     }

//     res.json({ quiz, questions });
//   } catch (error) {
//     console.error("[Get Quiz Details Error]:", error);
//     res
//       .status(500)
//       .json({ error: "Server error while fetching quiz details." });
//   }
// };
exports.getQuizDetails = async (req, res) => {
  try {
    const { quizId } = req.params;
    const isAdmin = req.user.role === "admin";
    const isTutor = req.user.role === "tutor";

    const [quizzes] = await db.query("SELECT * FROM quizzes WHERE id = ?", [
      quizId,
    ]);
    if (quizzes.length === 0) {
      return res.status(404).json({ error: "Quiz not found." });
    }

    const quiz = quizzes[0];
    let [questions] = await db.query(
      "SELECT * FROM quiz_questions WHERE quiz_id = ?",
      [quizId],
    );

    // Tutors taking the test must not see correct answers
    if (!isAdmin) {
      questions = questions.map((q) => ({
        id: q.id,
        question_text: q.question_text,
        question_image_url: q.question_image_url,
        option_a: q.option_a,
        option_b: q.option_b,
        option_c: q.option_c,
        option_d: q.option_d,
      }));
    }

    // For tutors, attach this tutor's attempt stats for this quiz
    let attemptStats = null;
    if (isTutor) {
      const tutorId = req.user.id;
      const [rows] = await db.query(
        `SELECT COUNT(*) AS attempts_used,
                MAX(CASE WHEN passed = 1 OR passed = TRUE THEN 1 ELSE 0 END) AS has_passed
         FROM tutor_quiz_attempts
         WHERE tutor_id = ? AND quiz_id = ?`,
        [tutorId, quizId],
      );
      const attempts_used = Number(rows[0]?.attempts_used) || 0;
      const has_passed = Number(rows[0]?.has_passed) === 1;
      const maxAttempts = Number(quiz.max_attempts) || 3;
      attemptStats = {
        attempts_used,
        has_passed,
        attempts_left: Math.max(0, maxAttempts - attempts_used),
        max_attempts: maxAttempts,
      };
    }

    res.json({
      quiz,
      questions,
      attemptStats,
    });
  } catch (error) {
    console.error("[Get Quiz Details Error]:", error);
    res
      .status(500)
      .json({ error: "Server error while fetching quiz details." });
  }
};

/**
 * [TUTOR] Submit quiz attempt and automatically grade results
 */
exports.submitQuizAttempt = async (req, res) => {
  try {
    const tutorId = req.user.id;
    const { quizId } = req.params;
    const { answers } = req.body; // Expected format: { questionId: 'A', questionId2: 'C', ... }

    if (!answers || typeof answers !== "object") {
      return res
        .status(400)
        .json({ error: "Invalid answers submission format." });
    }

    // 1. Fetch quiz info & max attempts allowed
    const [quizzes] = await db.query("SELECT * FROM quizzes WHERE id = ?", [
      quizId,
    ]);
    if (quizzes.length === 0) {
      return res.status(404).json({ error: "Quiz not found." });
    }
    const quiz = quizzes[0];

    // 2. Check how many attempts this tutor has already made for this quiz
    const [attempts] = await db.query(
      "SELECT COUNT(*) as count FROM tutor_quiz_attempts WHERE tutor_id = ? AND quiz_id = ?",
      [tutorId, quizId],
    );
    const currentAttemptNumber = attempts[0].count + 1;

    if (currentAttemptNumber > quiz.max_attempts) {
      return res.status(400).json({
        error: `Maximum attempt limit (${quiz.max_attempts}) reached for this quiz.`,
      });
    }

    // 3. Fetch correct answers from database for grading
    const [questions] = await db.query(
      "SELECT id, correct_option FROM quiz_questions WHERE quiz_id = ?",
      [quizId],
    );
    if (questions.length === 0) {
      return res
        .status(400)
        .json({ error: "This quiz has no questions configured yet." });
    }

    let score = 0;
    const totalQuestions = questions.length;

    // 4. Grade answers
    questions.forEach((q) => {
      const tutorAnswer = answers[q.id];
      if (tutorAnswer && tutorAnswer.toUpperCase() === q.correct_option) {
        score += 1;
      }
    });

    // 5. Determine if tutor passed (e.g., >= 50% score threshold)
    const percentage = (score / totalQuestions) * 100;
    const passed = percentage >= 50;

    // 6. Record attempt in database
    await db.query(
      `INSERT INTO tutor_quiz_attempts (tutor_id, quiz_id, score, total_questions, passed, attempt_number) 
             VALUES (?, ?, ?, ?, ?, ?)`,
      [tutorId, quizId, score, totalQuestions, passed, currentAttemptNumber],
    );

    // 7. If passed, update tutor's overall profile `quiz_passed` status to true
    if (passed) {
      await db.query("UPDATE users SET quiz_passed = TRUE WHERE id = ?", [
        tutorId,
      ]);
    }

    res.json({
      message: "Quiz submitted successfully.",
      score,
      totalQuestions,
      percentage: percentage.toFixed(2),
      passed,
      attemptNumber: currentAttemptNumber,
      maxAttempts: quiz.max_attempts,
    });
  } catch (error) {
    console.error("[Quiz Submission Error]:", error);
    res.status(500).json({ error: "Server error while grading quiz attempt." });
  }
};
