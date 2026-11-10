import { useAuth } from '../../context/AuthContext';
import TutorQuizzes from './tutor/Quizzes';
import AdminQuizzes from './admin/Quizzes';

/**
 * Role-aware quizzes entry: tutors take quizzes, admins build them.
 */
export default function QuizzesRouter() {
  const { user } = useAuth();
  if (user?.role === 'admin') return <AdminQuizzes />;
  return <TutorQuizzes />;
}
