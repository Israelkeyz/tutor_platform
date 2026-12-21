# TutorHub — Full-Stack Tutoring Management Platform

A role-based tutoring operations platform connecting **Admins**, **Tutors**, and **Clients (Parents/Students)**: covering onboarding, email verification, tutor assessment quizzes, request-to-assignment workflows, weekly teaching/feedback logs, and cloud-backed document/passport management.

Built with **React + Vite**, **Node.js + Express**, **MySQL (Clever Cloud / Local)**, and **Cloudinary**, deployed on **Vercel** with a serverless-safe backend and zero-disk upload pipeline.

---

## Overview & Problem Solved

Private tutoring agencies and exam-prep operators often coordinate tutors, parents, students, and weekly progress reports across spreadsheets, chats, and local file folders. **TutorHub** centralizes those workflows in one authenticated application with clear role boundaries:

| Role                          | What They Do in TutorHub                                                                                                                                          | Key Screens / Flows                                                                       |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- | :---------------------------------------------------------------------------------------- |
| **Admin**                     | Reviews tutors and clients, manages quizzes & questions, assigns tutors to requests, tracks appointment/payment statuses, and inspects weekly assessment reports. | `Overview`, `Tutors`, `TutorDetail`, `Students`, `Quizzes`, `Appointments`, `Assessments` |
| **Tutor**                     | Registers with passport + certificates, takes verification/subject quizzes, accepts or responds to assignments, and submits weekly teaching logs.                 | `Assignments`, `Quizzes`, `TakeQuiz`, `TeachingLogs`, `Profile`                           |
| **Client (Parent / Student)** | Registers (with parent-child profile support), submits tutoring/exam requests, reviews weekly progress, and submits feedback.                                     | `Requests`, `Feedback`, `Profile`                                                         |

---

## Core Features & Architecture

```text
tutor_platform/
├── tutor-platform-frontend/   # React + Vite SPA (role dashboards, quiz runner, auth flows)
│   └── src/
│       ├── context/           # AuthContext (session, roles, profile refresh)
│       ├── services/          # Axios client, interceptors, getFileUrl(), API modules
│       ├── components/        # ProtectedRoute, DashboardLayout, Sidebar, TopNavbar, UI kit
│       └── pages/             # auth/, dashboard/{admin,client,tutor}/, quiz/, Home.jsx
└── backend/                   # Express API + Vercel serverless entry (backend/vercel.json)
    ├── config/                # db.js (pool + URI/env + SSL), cloudinary.js
    ├── routes/                # auth, quiz, tutorRequest, assessment, adminManagement, health
    ├── controllers/           # Business logic, transactions, Cloudinary upload/cleanup
    ├── middleware/            # JWT auth/RBAC, multer memoryStorage (500 KB limit)
    ├── models/                # initDb.js (idempotent schema creation)
    └── utils/                 # cloudinaryHelpers.js, email.js (Brevo verification/reset)
```

### Highlights Across the Stack

- **Auth & RBAC:** JWT-based authentication, email verification, forgot/reset password flows, `ProtectedRoute` guards, and role-scoped API routes.

- **Quiz & Assessment Engine:** Admin CRUD for quizzes and image-backed questions; standalone and dashboard quiz-taking flows; attempt tracking.

- **Tutor Request Lifecycle:** Request intake, tutor filtering/assignment, tutor acceptance flow, and admin appointment/payment tracking.

- **Weekly Reporting:** Structured weekly teaching logs and parent/student feedback tied to active requests.

- **Cloud Media Pipeline:** Multipart uploads handled in memory (`multer.memoryStorage()`), streamed to Cloudinary, with old-asset cleanup on replace/delete.

## Tech Stack

- **Frontend:** React, Vite, Axios, Lucide Icons, Sonner (toasts), CSS/utility styling (`cn.js`, `App.css`, `index.css`).

- **Backend:** Node.js, Express, `mysql2/promise`, Multer (memory storage), Cloudinary SDK, Brevo (transactional email).

- **Database:** MySQL (Local MySQL for development; Clever Cloud MySQL for production).

- **Deployment:** Vercel (frontend SPA + `backend/` rooted with `backend/vercel.json` for serverless Node routing).

---

## Local Setup Guide

**Prerequisites**

- Node.js (v18+ recommended) and npm
- MySQL 8.x (local instance) or a Clever Cloud MySQL add-on
- Cloudinary account (for passport, certificate, and quiz image uploads)

1. **Database Setup**
   Create a local database (skip if using a pre-provisioned Clever Cloud database):

```SQL
CREATE DATABASE IF NOT EXISTS tutor_platform;
```

2. **Backend Server**

```Bash
cd backend
npm install
```

Create backend/.env:

```env
PORT=5000
NODE_ENV=development

# Local MySQL (or set MYSQL_ADDON_URI for Clever Cloud)
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=tutor_platform

JWT_SECRET=replace_with_a_strong_secret
FRONTEND_URL=http://localhost:5173

# Cloudinary (500 KB max per file enforced in upload middleware)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (Brevo)
BREVO_API_KEY=your_brevo_key
EMAIL_FROM=no-reply@yourdomain.com
```

Start the backend (runs initDb.js schema initialization on startup):

```Bash
npm run dev
# or: node server.js
```

3. **Frontend Dev Server**

```Bash
cd ../tutor-platform-frontend
npm install
```

Create `tutor-platform-frontend/.env` (and point services/api.js to env vars for local vs. deployed switching):

```env
VITE_API_URL=http://localhost:5000/api
VITE_UPLOADS_URL=http://localhost:5000
```

Start Vite:

```Bash
npm run dev
```

## Engineering Highlights & Challenges Solved

1. **Zero-Disk Serverless Uploads (500 KB Cap & Cleanup):** Replaced local disk writes (`backend/uploads/` remains in the repo for historical reference) with `multer.memoryStorage()`, MIME/size validation, stream uploads to Cloudinary (`passports`, `certificates`, `questions`), and `public_id` extraction for asset deletion on update/remove.

2. **Dual-Environment MySQL & Idempotent Schema Init:** Configured `config/db.js` to support both local MySQL credentials and cloud URI/SSL connections (`rejectUnauthorized: false` when required), while keeping `models/initDb.js` focused on `CREATE TABLE IF NOT EXISTS` so managed hosts never fail on `CREATE DATABASE`.

3. **Subdirectory Vercel Routing & CORS Preflight:** Anchored `backend/vercel.json` inside the `backend/` root directory for @vercel/node routing and aligned Express CORS + `OPTIONS` handling with credentialed Axios requests from Vite and production origins.

---

## Visual Feedback

### 1. Landing & Auth:

![Landing Page](/docs/screenshots/01-home.png)
![Registration Page](/docs/screenshots/01-registration.png)

### 2. Admin Dashboard:

![Admin Overview](/docs/screenshots/02-admin-overview.png)
![Tutor Appointments Management](/docs/screenshots/02-tutor-appointments.png)
![Quiz Interface](/docs/screenshots/02-quiz-interface.png)

### 3. Tutor Workspace:

![Active Assignments](/docs/screenshots/03-active-assignments.png)
![Weekly Teaching Logs](/docs/screenshots/03-teaching-log.png)

### 4. Client Portal & Profile:

![Tutor Requests](/docs/screenshots/04-tutor-requests.png)
![Feedback Submission](/docs/screenshots/04-feedback-submission.png)
