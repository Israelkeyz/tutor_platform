import { useAuth } from '../../context/AuthContext';
import { Card, CardBody, CardHeader, CardTitle } from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import {
  BookOpen,
  ClipboardList,
  CalendarCheck,
  GraduationCap,
  Users,
  FileText,
} from 'lucide-react';

/**
 * Role-aware dashboard overview cards that deep-link into the relevant tabs.
 */
export default function Overview() {
  const { user } = useAuth();
  const role = user?.role;

  const tutorCards = [
    { title: 'Quiz Assessment', desc: 'Take subject quizzes to unlock your profile', icon: BookOpen, to: '/dashboard/quizzes' },
    { title: 'Assigned Lessons', desc: 'View and respond to tutoring assignments', icon: ClipboardList, to: '/dashboard/assignments' },
    { title: 'Weekly Teaching Logs', desc: 'Record progress notes for each week', icon: FileText, to: '/dashboard/teaching-logs' },
  ];

  const clientCards = [
    { title: 'Tutor Requests', desc: 'Submit a new request or track existing ones', icon: CalendarCheck, to: '/dashboard/requests' },
    { title: 'Weekly Feedback', desc: 'Rate tutors and leave feedback each week', icon: FileText, to: '/dashboard/feedback' },
  ];

  const adminCards = [
    { title: 'Tutors Directory', desc: 'Filter and view full tutor profiles', icon: GraduationCap, to: '/dashboard/tutors' },
    { title: 'Students / Parents', desc: 'Browse registered clients', icon: Users, to: '/dashboard/students' },
    { title: 'Appointments', desc: 'Manage status, payments and tutor assignment', icon: ClipboardList, to: '/dashboard/appointments' },
    { title: 'Quizzes Builder', desc: 'Create and manage assessment quizzes', icon: BookOpen, to: '/dashboard/quizzes' },
    { title: 'Assessments', desc: 'Audit weekly reports and download', icon: FileText, to: '/dashboard/assessments' },
  ];

  let cards = clientCards;
  if (role === 'tutor') cards = tutorCards;
  if (role === 'admin') cards = adminCards;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">
          Welcome, {user?.full_name?.split(' ')[0]}
        </h2>
        <p className="text-sm text-[var(--color-text-muted)] mt-1">
          You are signed in as <Badge variant="primary" className="ml-1 capitalize">{role}</Badge>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((c) => (
          <a key={c.to} href={c.to} className="block group">
            <Card className="h-full transition-shadow group-hover:shadow-md">
              <CardBody className="flex gap-4 items-start">
                <div className="h-10 w-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] shrink-0">
                  <c.icon size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                    {c.title}
                  </h3>
                  <p className="text-sm text-[var(--color-text-muted)] mt-0.5">{c.desc}</p>
                </div>
              </CardBody>
            </Card>
          </a>
        ))}
      </div>
    </div>
  );
}
