import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Users,
  UserCircle,
  FileText,
  CalendarCheck,
  GraduationCap,
  MessageSquare,
  X,
} from "lucide-react";
import { cn } from "../../utils/cn";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";
import webIcon from "../../assets/tutor-hub-icon-white.png";

const tutorLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/quizzes", label: "Quiz Assessment", icon: BookOpen },
  {
    to: "/dashboard/assignments",
    label: "Assigned Lessons",
    icon: ClipboardList,
  },
  {
    to: "/dashboard/teaching-logs",
    label: "Weekly Teaching Logs",
    icon: FileText,
  },
  { to: "/dashboard/profile", label: "My Profile & Files", icon: UserCircle },
];

const clientLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/requests", label: "Tutor Requests", icon: CalendarCheck },
  { to: "/dashboard/feedback", label: "Weekly Feedback", icon: MessageSquare },
  { to: "/dashboard/profile", label: "My Profile & Files", icon: UserCircle },
];

const adminLinks = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/tutors", label: "Tutors Directory", icon: GraduationCap },
  { to: "/dashboard/students", label: "Students / Parents", icon: Users },
  { to: "/dashboard/appointments", label: "Appointments", icon: ClipboardList },
  { to: "/dashboard/quizzes", label: "Quizzes Builder", icon: BookOpen },
  { to: "/dashboard/assessments", label: "Assessments", icon: FileText },
  { to: "/dashboard/profile", label: "My Profile & Files", icon: UserCircle },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const role = user?.role;

  let links = clientLinks;
  if (role === "tutor") links = tutorLinks;
  if (role === "admin") links = adminLinks;

  const navigate = useNavigate();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 bg-[var(--color-primary)] flex flex-col transition-transform duration-200 lg:translate-x-0 lg:static lg:z-auto",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-white/15 shrink-0">
          <div className="flex items-center gap-2">
            <img
              src={webIcon}
              // className="h-6 w-6 rounded-lg color bg-white/90 flex items-center justify-center text-white font-bold text-sm"
              className="h-6 w-6  flex items-center justify-center text-white font-bold text-sm"
              onClick={() => navigate("/")}
            />
            <a
              className="font-semibold text-white hover:text-bg-soft"
              onClick={() => navigate("/")}
              style={{
                cursor: "pointer",
              }}
            >
              TutorHub
            </a>
          </div>
          <button
            className="lg:hidden p-1 rounded hover:bg-white/10 text-white"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-white text-[var(--color-primary)] shadow-sm"
                    : "text-white/80 hover:bg-white/10 hover:text-white",
                )
              }
            >
              <link.icon size={18} />
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-white/15 text-xs text-white/60">
          Logged in as{" "}
          <span className="font-medium capitalize text-white">{role}</span>
        </div>
      </aside>
    </>
  );
}
