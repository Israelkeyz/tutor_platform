import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import { Clock, Award, BookOpen, ArrowLeft } from "lucide-react";
import { quizApi } from "../../services/api";
import Button from "../../components/ui/Button";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";

/**
 * Full-page Quiz Intro (outside the dashboard shell).
 * Uses getQuizDetails.attemptStats for reliable attempts_left / has_passed.
 */
export default function QuizIntro() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await quizApi.getDetails(quizId);
        const q = data.quiz || data;
        const qs = data.questions || [];
        setQuestionCount(qs.length);

        // Prefer attemptStats from getQuizDetails (tutor-specific)
        const stats = data.attemptStats || {};
        const maxAttempts = Number(stats.max_attempts ?? q.max_attempts) || 3;
        const attempts_used = Number(stats.attempts_used) || 0;
        const has_passed = !!stats.has_passed;
        const attempts_left =
          stats.attempts_left != null
            ? Number(stats.attempts_left)
            : Math.max(0, maxAttempts - attempts_used);

        // If already passed, send back to hub
        if (has_passed) {
          toast.info("You have already passed this quiz.");
          navigate("/dashboard/quizzes");
          return;
        }

        setQuiz({
          ...q,
          max_attempts: maxAttempts,
          attempts_used,
          has_passed,
          attempts_left,
        });
      } catch (err) {
        toast.error(err.response?.data?.error || "Failed to load quiz");
        navigate("/dashboard/quizzes");
      } finally {
        setLoading(false);
      }
    })();
  }, [quizId, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-soft)]">
        <p className="text-[var(--color-text-muted)]">Loading quiz…</p>
      </div>
    );
  }

  if (!quiz) return null;

  const maxAttempts = Number(quiz.max_attempts) || 3;
  const attemptsLeft = Number(quiz.attempts_left) || 0;
  const passed = !!quiz.has_passed;
  const canStart = !passed && attemptsLeft > 0 && questionCount > 0;

  return (
    <div className="min-h-screen bg-[var(--color-bg-soft)] flex flex-col">
      <header className="h-14 bg-white border-b border-[var(--color-border)] flex items-center px-4">
        <Link
          to="/dashboard/quizzes"
          className="inline-flex items-center gap-2 text-sm text-[var(--color-text-muted)] hover:text-[var(--color-primary)]"
        >
          <ArrowLeft size={16} /> Back to Quizzes
        </Link>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-xl bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                <BookOpen size={22} />
              </div>
              <div>
                <CardTitle>{quiz.title}</CardTitle>
                <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
                  {quiz.subject}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardBody className="space-y-5">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                <Clock size={16} /> Duration:{" "}
                <strong className="text-[var(--color-text)]">
                  {quiz.duration_minutes} min
                </strong>
              </div>
              <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                <Award size={16} /> Questions:{" "}
                <strong className="text-[var(--color-text)]">
                  {questionCount}
                </strong>
              </div>
              <div className="text-[var(--color-text-muted)]">
                Max attempts:{" "}
                <strong className="text-[var(--color-text)]">
                  {maxAttempts}
                </strong>
              </div>
              <div className="text-[var(--color-text-muted)]">
                Attempts left:{" "}
                <strong
                  className={
                    attemptsLeft === 0
                      ? "text-[var(--color-danger)]"
                      : "text-[var(--color-text)]"
                  }
                >
                  {attemptsLeft}
                </strong>
              </div>
            </div>

            <div className="rounded-lg bg-[var(--color-bg-soft)] p-4 text-sm text-[var(--color-text-muted)] space-y-1">
              <p className="font-medium text-[var(--color-text)]">
                Before you start
              </p>
              <ul className="list-disc list-inside space-y-0.5">
                <li>Questions are shown one at a time.</li>
                <li>A live countdown timer runs for the full duration.</li>
                <li>The quiz auto-submits when time expires.</li>
                <li>Passing score is 50% or higher.</li>
                <li>You cannot retake a quiz you have already passed.</li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Button
                className="flex-1"
                disabled={!canStart}
                onClick={() => {
                  if (!canStart) {
                    if (passed)
                      toast.info("You have already passed this quiz.");
                    else if (questionCount === 0)
                      toast.error("This quiz has no questions yet.");
                    else if (attemptsLeft <= 0)
                      toast.error("No attempts left for this quiz.");
                    return;
                  }
                  navigate(`/quiz/${quizId}/take`);
                }}
              >
                {canStart
                  ? "Begin Quiz"
                  : passed
                    ? "Already Passed"
                    : attemptsLeft <= 0
                      ? "No Attempts Left"
                      : questionCount === 0
                        ? "No Questions"
                        : "Unavailable"}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => navigate("/dashboard/quizzes")}
              >
                Cancel
              </Button>
            </div>
          </CardBody>
        </Card>
      </main>
    </div>
  );
}
