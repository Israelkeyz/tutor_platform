import { Link } from "react-router-dom";
import {
  GraduationCap,
  Users,
  ClipboardCheck,
  BookOpen,
  CalendarCheck,
  Shield,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import heroImage from "../assets/tutor-helping-kid.jpg";
import webIcon from "../assets/tutor-hub-icon.png";

/**
 * Public home / landing page at "/".
 * Describes platform roles and core features; links to Login / Register.
 */
export default function Home() {
  const { isAuthenticated } = useAuth();

  const roles = [
    {
      title: "Tutors",
      icon: GraduationCap,
      points: [
        "Take subject quizzes to unlock your profile",
        "Accept or reject assigned lessons",
        "Log weekly teaching notes and progress",
        "Manage passport and certificates",
      ],
    },
    {
      title: "Students & Parents",
      icon: Users,
      points: [
        "Submit tutor request forms (subject, venue, schedule)",
        "Track request and appointment status",
        "Leave weekly feedback and ratings",
        "Manage profile and child details (parents)",
      ],
    },
    {
      title: "Administrators",
      icon: Shield,
      points: [
        "Browse and filter tutors and clients",
        "Assign tutors and manage appointments",
        "Build quizzes and audit assessments",
        "Download professional weekly reports",
      ],
    },
  ];

  const features = [
    {
      icon: BookOpen,
      title: "Timed Quiz Engine",
      desc: "One question at a time, live countdown, auto-submit, and attempt limits for tutor qualification.",
    },
    {
      icon: CalendarCheck,
      title: "Tutor Requests & Assignments",
      desc: "Clients request tutors; admins assign; tutors accept or reject with sanitized venue details.",
    },
    {
      icon: ClipboardCheck,
      title: "Weekly Assessments",
      desc: "Tutors and clients both contribute notes and ratings each week; admins download PDF reports.",
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-bg-soft)] flex flex-col">
      {/* Top nav */}
      <header className="h-16 bg-white border-b border-[var(--color-border)] sticky top-0 z-20">
        <div className="max-w-6xl mx-auto h-full px-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {/* <div className="h-9 w-9 rounded-lg bg-[var(--color-primary)] flex items-center justify-center text-white font-bold text-sm">
              TH
            </div> */}
            <img src={webIcon} className="h-7 w-7" />
            <span className="font-semibold text-[var(--color-primary)] text-lg">
              TutorHub
            </span>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button size="sm">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Get started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      {/* <section className="relative bg-[var(--color-primary)] text-white"> */}
      <section
        className="relative bg-cover bg-center py-24"
        style={{ backgroundImage: `url(${heroImage})` }}
      >
        {/* 3. Color Overlay (e.g., a dark tint or brand color with opacity) */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary-dark/98 via-primary-dark/70 to-primary-dark/99"></div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 py-16 md:py-24">
          <div className="max-w-2xl z-50">
            <h1 className="text-3xl text-border md:text-4xl font-bold leading-tight">
              Connect learners with qualified tutors — managed end to end
            </h1>
            <p className="mt-4 text-white/85 text-base md:text-lg">
              TutorHub is a role-based platform for students, parents, tutors,
              and admins. Request tutoring, qualify tutors with assessments,
              assign lessons, and track weekly progress in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {isAuthenticated ? (
                <Link to="/dashboard">
                  <Button
                    size="lg"
                    className="bg-white text-[var(--color-primary)] hover:bg-white/90"
                  >
                    Open Dashboard <ArrowRight size={18} />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button
                      size="lg"
                      className="bg-[var(--color-secondary)] text-[var(--color-text)] hover:bg-[var(--color-secondary-light)]"
                    >
                      Create free account
                    </Button>
                  </Link>
                  <Link to="/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="border-white text-text hover:bg-white/10 hover:text-white"
                    >
                      Sign in
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="max-w-6xl mx-auto px-4 py-14 md:py-16 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl font-bold text-[var(--color-text)]">
            Built for every role
          </h2>
          <p className="mt-2 text-[var(--color-text-muted)] text-sm md:text-base">
            Each account type has a dedicated dashboard with tools that match
            how tutoring is requested, delivered, and supervised.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => (
            <div
              key={role.title}
              className="bg-white rounded-xl border border-[var(--color-border)] p-6 shadow-sm"
            >
              <div className="h-11 w-11 rounded-lg bg-[var(--color-primary)]/10 text-[var(--color-primary)] flex items-center justify-center mb-4">
                <role.icon size={22} />
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text)]">
                {role.title}
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--color-text-muted)]">
                {role.points.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span className="text-[var(--color-secondary)] mt-0.5">
                      •
                    </span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Core features */}
      <section className="bg-white border-y border-[var(--color-border)]">
        <div className="max-w-6xl mx-auto px-4 py-14 md:py-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl font-bold text-[var(--color-text)]">
              Core platform features
            </h2>
            <p className="mt-2 text-[var(--color-text-muted)] text-sm md:text-base">
              From secure registration to weekly assessment reports — the full
              tutoring workflow is covered.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((f) => (
              <div
                key={f.title}
                className="rounded-xl border border-[var(--color-border)] p-6 bg-[var(--color-bg-soft)]"
              >
                <div className="h-10 w-10 rounded-lg bg-[var(--color-primary)] text-white flex items-center justify-center mb-3">
                  <f.icon size={20} />
                </div>
                <h3 className="font-semibold text-[var(--color-text)]">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--color-text-muted)]">
                  {f.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
            {[
              "Email verification & password recovery",
              "JWT-secured role-based access",
              "Passport & multi-file certificate uploads",
              "Mobile-responsive dashboards",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-2 p-3 rounded-lg bg-[var(--color-bg-soft)] border border-[var(--color-border)]"
              >
                <span className="text-[var(--color-primary)] font-bold">✓</span>
                <span className="text-[var(--color-text-muted)]">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-6xl mx-auto px-4 py-14 md:py-16 w-full">
        <div className="rounded-2xl bg-[var(--color-primary)] text-white px-6 py-10 md:px-12 md:py-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-xl md:text-2xl font-bold">
              Ready to get started?
            </h2>
            <p className="mt-2 text-white/85 text-sm md:text-base max-w-lg">
              Register as a student, parent, or tutor. Admins manage the
              platform from a dedicated control panel.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            {isAuthenticated ? (
              <Link to="/dashboard">
                <Button
                  size="lg"
                  className="bg-white text-[var(--color-primary)] hover:bg-white/90"
                >
                  Dashboard <ArrowRight size={18} />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/register">
                  <Button
                    size="lg"
                    className="bg-[var(--color-secondary)] text-[var(--color-text)] hover:bg-[var(--color-secondary-light)]"
                  >
                    Register
                  </Button>
                </Link>
                <Link to="/login">
                  <Button
                    size="lg"
                    variant="outline"
                    className="border-white text-text hover:bg-white/10 hover:text-white"
                  >
                    Sign in
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] bg-white py-6">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-[var(--color-text-muted)]">
          <span className="font-medium text-[var(--color-primary)]">
            TutorHub
          </span>
          <a href="https://wa.me/2348126469394">
            Built by{" "}
            <span className=" text-secondary">
              Sales<span className="text-primary">Bud</span>
            </span>
          </a>
          <span>Connecting learners with qualified tutors</span>
        </div>
      </footer>
    </div>
  );
}
