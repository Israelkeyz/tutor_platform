# TutorHub Frontend

Modern React (JavaScript) + Vite + Tailwind CSS v4 frontend for the Tutor Platform.

## Features

- **Auth**: Register (Student / Parent / Tutor with children & certificates), Login, Forgot & Reset password
- **Role dashboards** with fixed sidebar + scrollable content + mobile hamburger
- **User avatar** (passport photo or initials) in navbar → Profile tab
- **Profile & Files**: bio data, passport preview, certificates, update modal
- **Tutor**: Quiz Assessment Hub (one-question-at-a-time + live timer + auto-submit), Assigned Lessons (accept/reject), Weekly Teaching Logs
- **Student/Parent**: Tutor Request Form + status tracking, Weekly Feedback & Ratings
- **Admin**: Tutors Directory (filter name/city/subject + full detail page with back), Students/Parents, Appointments (status + payment + paginated tutor assign/reassign modal), Quizzes Builder, Assessments audit + text download
- Centralized theme colors in `src/index.css` `@theme`
- Context-based auth state, Axios API layer, Lucide icons, Sonner toasts

## Setup

```bash
cd tutor-platform-frontend
npm install
cp .env.example .env
npm run dev
```

Backend should be running on port 5000.

## Tech

- React 19 + Vite
- Tailwind CSS v4
- React Router 7
- React Context (Auth)
- Axios, Lucide-React, Sonner, React Hook Form, clsx + tailwind-merge
