// // Step 4: Create Email Utility (backend/utils/email.js)
// // This utility sends account activation links to newly registered students, parents, and tutors using Brevo SMTP.
// const nodemailer = require("nodemailer");
// require("dotenv").config();

// // Create reusable transporter object using Brevo SMTP transport
// const transporter = nodemailer.createTransport({
//   host: process.env.SMTP_HOST,
//   port: process.env.SMTP_PORT,
//   secure: false, // true for 465, false for other ports like 587
//   auth: {
//     user: process.env.SMTP_USER,
//     pass: process.env.SMTP_PASS,
//   },
// });

// /**
//  * Sends an email verification link to a newly registered user
//  * @param {string} recipientEmail - User email address
//  * @param {string} recipientName - User full name
//  * @param {string} token - Unique activation token string
//  */
// const sendVerificationEmail = async (recipientEmail, recipientName, token) => {
//   try {
//     const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

//     const mailOptions = {
//       from: `"Tutor Platform Support" <${process.env.EMAIL_FROM}>`,
//       to: recipientEmail,
//       subject: "Activate Your Tutor Platform Account",
//       html: `
//                 <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
//                     <h2>Welcome to Tutor Platform, ${recipientName}!</h2>
//                     <p>Thank you for registering. Please click the button below to activate your account and start exploring:</p>
//                     <a href="${verificationUrl}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 15px;">Activate Account</a>
//                     <p style="margin-top: 20px; font-size: 12px; color: #666;">If you did not create this account, please ignore this email.</p>
//                 </div>
//             `,
//     };

//     const info = await transporter.sendMail(mailOptions);
//     console.log(
//       `[Email] Verification email sent to ${recipientEmail}: ${info.messageId}`,
//     );
//     return true;
//   } catch (error) {
//     console.error("[Email Error] Failed to send verification email:", error);
//     return false;
//   }
// };

// module.exports = { sendVerificationEmail };

// backend/utils/email.js
require("dotenv").config();

/**
 * Sends an email verification link using Brevo's HTTP REST API and BREVO_API_KEY
 * @param {string} recipientEmail - User email address
 * @param {string} recipientName - User full name
 * @param {string} token - Unique activation token string
 */
const sendVerificationEmail = async (recipientEmail, recipientName, token) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;
  const apiKey = process.env.BREVO_API_KEY;

  // Fallback console log for development if API key is missing or placeholder
  if (!apiKey || apiKey.startsWith("xkeysib-your") || apiKey === "") {
    console.warn(
      "[Email Warning] BREVO_API_KEY not configured. Falling back to console log for local testing.",
    );
    console.log("\n==================================================");
    console.log(
      `[DEV ACTIVATION LINK] For ${recipientName} (${recipientEmail}):`,
    );
    console.log(verificationUrl);
    console.log("==================================================\n");
    return false;
  }

  try {
    // Call Brevo Transactional Email API via HTTP POST
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Tutor Platform Support",
          email: process.env.EMAIL_FROM || "no-reply@tutorplatform.com",
        },
        to: [
          {
            email: recipientEmail,
            name: recipientName,
          },
        ],
        subject: "Activate Your Tutor Platform Account",
        htmlContent: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2>Welcome to Tutor Platform, ${recipientName}!</h2>
                        <p>Thank you for registering. Please click the button below to activate your account and start exploring:</p>
                        <a href="${verificationUrl}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 15px;">Activate Account</a>
                        <p style="margin-top: 20px; font-size: 12px; color: #666;">If you did not create this account, please ignore this email.</p>
                    </div>
                `,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send email via Brevo API");
    }

    console.log(
      `[Email] Verification email sent successfully to ${recipientEmail}. Message ID: ${data.messageId}`,
    );
    return true;
  } catch (error) {
    console.error("[Email Error] Brevo API request failed:", error.message);

    // Fallback printout so local development is never blocked by network/API issues
    console.log("\n==================================================");
    console.log(
      `[DEV ACTIVATION LINK] For ${recipientName} (${recipientEmail}):`,
    );
    console.log(verificationUrl);
    console.log("==================================================\n");

    return false;
  }
};

/**
 * [UPDATED] Sends assignment notification email to a tutor (Sanitized: City venue only, no personal contacts)
 * @param {string} tutorEmail
 * @param {string} tutorName
 * @param {Object} assignmentDetails
 */
const sendTutorAssignmentEmail = async (
  tutorEmail,
  tutorName,
  assignmentDetails,
) => {
  const apiKey = process.env.BREVO_API_KEY;
  const { subject_or_exam, city, schedule_details, duration_weeks } =
    assignmentDetails;

  if (!apiKey || apiKey.startsWith("xkeysib-your") || apiKey === "") {
    console.log("\n==================================================");
    console.log(
      `[DEV TUTOR ASSIGNMENT NOTIFICATION] For ${tutorName} (${tutorEmail}):`,
    );
    console.log(
      `Subject: ${subject_or_exam} | City: ${city} | Schedule: ${schedule_details} | Duration: ${duration_weeks} weeks`,
    );
    console.log("==================================================\n");
    return false;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Tutor Platform Admin",
          email: process.env.EMAIL_FROM || "no-reply@tutorplatform.com",
        },
        to: [{ email: tutorEmail, name: tutorName }],
        subject: "New Private Tutoring Assignment Available",
        htmlContent: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2>Hello ${tutorName},</h2>
                        <p>You have been assigned to a new private tutoring session by the admin.</p>
                        <div style="background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 15px 0;">
                            <p><strong>Subject / Exam:</strong> ${subject_or_exam}</p>
                            <p><strong>Venue City:</strong> ${city}</p>
                            <p><strong>Schedule:</strong> ${schedule_details}</p>
                            <p><strong>Duration:</strong> ${duration_weeks} Weeks</p>
                        </div>
                        <p>Please log in to your dashboard to accept or reject this assignment.</p>
                        <p style="font-size: 12px; color: #64748b; margin-top: 20px;">Note: Detailed contact information and full street addresses are managed offline by the admin upon acceptance.</p>
                    </div>
                `,
      }),
    });

    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to send tutor assignment email");
    return true;
  } catch (error) {
    console.error(
      "[Email Error] Tutor assignment email failed:",
      error.message,
    );
    return false;
  }
};

/**
 * [UPDATED] Sends password reset email containing reset token link
 */
const sendPasswordResetEmail = async (recipientEmail, recipientName, token) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  const apiKey = process.env.BREVO_API_KEY;

  if (!apiKey || apiKey.startsWith("xkeysib-your") || apiKey === "") {
    console.warn(
      "[Email Warning] BREVO_API_KEY not configured. Console fallback active.",
    );
    console.log("\n==================================================");
    console.log(
      `[DEV PASSWORD RESET LINK] For ${recipientName} (${recipientEmail}):`,
    );
    console.log(resetUrl);
    console.log("==================================================\n");
    return false;
  }

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "api-key": apiKey,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Tutor Platform Security",
          email: process.env.EMAIL_FROM || "no-reply@tutorplatform.com",
        },
        to: [{ email: recipientEmail, name: recipientName }],
        subject: "Reset Your Tutor Platform Password",
        htmlContent: `
                    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                        <h2>Password Reset Request</h2>
                        <p>Hello ${recipientName}, we received a request to reset your password. Click the button below to proceed:</p>
                        <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: #fff; text-decoration: none; border-radius: 5px; margin-top: 15px;">Reset Password</a>
                        <p style="margin-top: 20px; font-size: 12px; color: #666;">This link expires in 1 hour. If you did not request this, please ignore this email.</p>
                    </div>
                `,
      }),
    });

    const data = await response.json();
    if (!response.ok)
      throw new Error(data.message || "Failed to send password reset email");
    console.log(
      `[Email] Password reset email sent successfully to ${recipientEmail}`,
    );
    return true;
  } catch (error) {
    console.error("[Email Error] Password reset email failed:", error.message);
    console.log("\n==================================================");
    console.log(
      `[DEV PASSWORD RESET LINK] For ${recipientName} (${recipientEmail}):`,
    );
    console.log(resetUrl);
    console.log("==================================================\n");
    return false;
  }
};

module.exports = {
  sendVerificationEmail,
  sendTutorAssignmentEmail,
  sendPasswordResetEmail,
};

// Why this is better:
// No SMTP Headaches: It uses a standard HTTPS POST request ([https://api.brevo.com/v3/smtp/email](https://api.brevo.com/v3/smtp/email)) which works smoothly behind any local router or corporate firewall.

// Built-in Fallback: If your API key is unset during local testing, it automatically prints the verification link to your console so you can copy and paste it instantly.
