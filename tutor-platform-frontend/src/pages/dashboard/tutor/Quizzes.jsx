import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { BookOpen, Clock, Award } from "lucide-react";
import { quizApi } from "../../../services/api";
import { useAuth } from "../../../context/AuthContext";
import { Card, CardBody } from "../../../components/ui/Card";
import Badge from "../../../components/ui/Badge";
import Button from "../../../components/ui/Button";

/**
 * Quiz Assessment Hub
 * - Lists quizzes with attempts_left / has_passed from backend
 * - Passed quizzes cannot be retaken
 * - "Start Assessment" goes to standalone intro page (outside dashboard)
 */
export default function TutorQuizzes() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await quizApi.getAll();
        setQuizzes(data.quizzes || data || []);
      } catch (err) {
        toast.error(err.response?.data?.error || "Failed to load quizzes");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return <p className="text-[var(--color-text-muted)]">Loading quizzes…</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[var(--color-text)]">
            Quiz Assessment Hub
          </h2>
          <p className="text-sm text-[var(--color-text-muted)] mt-0.5">
            Pass quizzes to unlock your profile for assignments.
          </p>
        </div>
        {user?.quiz_passed && <Badge variant="success">Profile Unlocked</Badge>}
      </div>

      {quizzes.length === 0 ? (
        <Card>
          <CardBody className="text-center py-10 text-[var(--color-text-muted)]">
            No quizzes available yet.
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quizzes.map((q) => {
            const passed = !!q.has_passed;
            const left = q.attempts_left ?? (q.max_attempts || 3);
            const canTake = !passed && left > 0;

            return (
              <Card key={q.id} className="hover:shadow-md transition-shadow">
                <CardBody className="flex flex-col gap-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="h-9 w-9 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)]">
                        <BookOpen size={18} />
                      </div>
                      <div>
                        <h3 className="font-semibold text-[var(--color-text)]">
                          {q.title}
                        </h3>
                        <p className="text-xs text-[var(--color-text-muted)]">
                          {q.subject}
                        </p>
                      </div>
                    </div>
                    {passed && <Badge variant="success">Passed</Badge>}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--color-text-muted)]">
                    <span className="flex items-center gap-1">
                      <Clock size={14} /> {q.duration_minutes} min
                    </span>
                    <span className="flex items-center gap-1">
                      <Award size={14} /> Max {q.max_attempts || 3} attempts
                    </span>
                    <span>
                      Attempts left:{" "}
                      <strong
                        className={
                          left === 0 ? "text-[var(--color-danger)]" : ""
                        }
                      >
                        {left}
                      </strong>
                    </span>
                  </div>

                  {canTake ? (
                    // Outside dashboard – intro page
                    <Link to={`/quiz/${q.id}/intro`}>
                      <Button size="sm" className="w-full">
                        Start Assessment
                      </Button>
                    </Link>
                  ) : (
                    <Button size="sm" className="w-full" disabled>
                      {passed ? "Already Passed" : "No Attempts Left"}
                    </Button>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
