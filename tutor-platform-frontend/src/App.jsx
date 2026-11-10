// import { Routes, Route, Navigate } from "react-router-dom";
// import { useAuth } from "./context/AuthContext";
// import ProtectedRoute from "./components/ProtectedRoute";
// import DashboardLayout from "./components/layout/DashboardLayout";
// import Login from "./pages/auth/Login";
// import Register from "./pages/auth/Register";
// import ForgotPassword from "./pages/auth/ForgotPassword";
// import ResetPassword from "./pages/auth/ResetPassword";
// import Overview from "./pages/dashboard/Overview";
// import Profile from "./pages/dashboard/Profile";
// import QuizzesRouter from "./pages/dashboard/QuizzesRouter";
// import Assignments from "./pages/dashboard/tutor/Assignments";
// import TeachingLogs from "./pages/dashboard/tutor/TeachingLogs";
// import ClientRequests from "./pages/dashboard/client/Requests";
// import ClientFeedback from "./pages/dashboard/client/Feedback";
// import AdminTutors from "./pages/dashboard/admin/Tutors";
// import TutorDetail from "./pages/dashboard/admin/TutorDetail";
// import AdminStudents from "./pages/dashboard/admin/Students";
// import AdminAppointments from "./pages/dashboard/admin/Appointments";
// import AdminAssessments from "./pages/dashboard/admin/Assessments";
// // Standalone quiz pages (outside dashboard shell)
// import QuizIntro from "./pages/quiz/QuizIntro";
// import TakeQuizStandalone from "./pages/quiz/TakeQuizStandalone";

// function HomeRedirect() {
//   const { isAuthenticated } = useAuth();
//   return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
// }

// export default function App() {
//   return (
//     <Routes>
//       <Route path="/" element={<HomeRedirect />} />
//       <Route path="/login" element={<Login />} />
//       <Route path="/register" element={<Register />} />
//       <Route path="/forgot-password" element={<ForgotPassword />} />
//       <Route path="/reset-password" element={<ResetPassword />} />

//       {/* Quiz flow – outside dashboard layout */}
//       <Route element={<ProtectedRoute />}>
//         <Route path="/quiz/:quizId/intro" element={<QuizIntro />} />
//         <Route path="/quiz/:quizId/take" element={<TakeQuizStandalone />} />
//       </Route>

//       <Route element={<ProtectedRoute />}>
//         <Route path="/dashboard" element={<DashboardLayout />}>
//           <Route index element={<Overview />} />
//           <Route path="profile" element={<Profile />} />

//           <Route path="quizzes" element={<QuizzesRouter />} />

//           {/* Tutor */}
//           <Route path="assignments" element={<Assignments />} />
//           <Route path="teaching-logs" element={<TeachingLogs />} />

//           {/* Student / Parent */}
//           <Route path="requests" element={<ClientRequests />} />
//           <Route path="feedback" element={<ClientFeedback />} />

//           {/* Admin */}
//           <Route path="tutors" element={<AdminTutors />} />
//           <Route path="tutors/:tutorId" element={<TutorDetail />} />
//           <Route path="students" element={<AdminStudents />} />
//           <Route path="appointments" element={<AdminAppointments />} />
//           <Route path="assessments" element={<AdminAssessments />} />
//         </Route>
//       </Route>

//       <Route path="*" element={<Navigate to="/" replace />} />
//     </Routes>
//   );
// }

import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/layout/DashboardLayout";
import Home from "./pages/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import Overview from "./pages/dashboard/Overview";
import Profile from "./pages/dashboard/Profile";
import QuizzesRouter from "./pages/dashboard/QuizzesRouter";
import Assignments from "./pages/dashboard/tutor/Assignments";
import TeachingLogs from "./pages/dashboard/tutor/TeachingLogs";
import ClientRequests from "./pages/dashboard/client/Requests";
import ClientFeedback from "./pages/dashboard/client/Feedback";
import AdminTutors from "./pages/dashboard/admin/Tutors";
import TutorDetail from "./pages/dashboard/admin/TutorDetail";
import AdminStudents from "./pages/dashboard/admin/Students";
import AdminAppointments from "./pages/dashboard/admin/Appointments";
import AdminAssessments from "./pages/dashboard/admin/Assessments";
import QuizIntro from "./pages/quiz/QuizIntro";
// import TakeQuiz from './pages/quiz/TakeQuiz';
import TakeQuizStandalone from "./pages/quiz/TakeQuizStandalone";

export default function App() {
  return (
    <Routes>
      {/* Public home / landing page */}
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/quiz/:quizId/intro" element={<QuizIntro />} />
        <Route path="/quiz/:quizId/take" element={<TakeQuizStandalone />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="profile" element={<Profile />} />
          <Route path="quizzes" element={<QuizzesRouter />} />
          <Route path="assignments" element={<Assignments />} />
          <Route path="teaching-logs" element={<TeachingLogs />} />
          <Route path="requests" element={<ClientRequests />} />
          <Route path="feedback" element={<ClientFeedback />} />
          <Route path="tutors" element={<AdminTutors />} />
          <Route path="tutors/:tutorId" element={<TutorDetail />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="appointments" element={<AdminAppointments />} />
          <Route path="assessments" element={<AdminAssessments />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
