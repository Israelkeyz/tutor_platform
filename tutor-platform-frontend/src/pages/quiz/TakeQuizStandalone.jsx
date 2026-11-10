import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Clock, ChevronRight, CheckCircle, XCircle } from "lucide-react";
import { quizApi, getFileUrl } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";

/**
 * Timed quiz – one question at a time (full page, outside dashboard).
 * Auto-submits when timer expires.
 */
export default function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();

  // Whether profile was already unlocked before this attempt
  const wasAlreadyUnlocked = !!user?.quiz_passed;

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await quizApi.getDetails(quizId);
        const q = data.quiz || data;
        const qs = data.questions || q.questions || [];
        setQuiz(q);
        setQuestions(qs);
        setSecondsLeft((q.duration_minutes || 30) * 60);
      } catch (err) {
        toast.error(err.response?.data?.error || "Failed to load quiz");
        navigate("/dashboard/quizzes");
      } finally {
        setLoading(false);
      }
    })();
  }, [quizId, navigate]);

  const submitAnswers = useCallback(async () => {
    if (submittedRef.current || submitting || result) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const { data } = await quizApi.submit(quizId, answers);
      setResult(data);

      if (data.passed) {
        updateUser({ quiz_passed: true });
        if (!wasAlreadyUnlocked) {
          toast.success(
            "Congratulations! You passed and your profile is unlocked.",
          );
        } else {
          toast.success("Congratulations! You passed this quiz.");
        }
      } else {
        const total = data.totalQuestions ?? data.total_questions;
        toast.info(
          `Quiz failed. Score: ${data.score}/${total}. Try again if attempts remain.`,
        );
      }
    } catch (err) {
      submittedRef.current = false;
      toast.error(err.response?.data?.error || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }, [quizId, answers, submitting, result, updateUser, wasAlreadyUnlocked]);

  useEffect(() => {
    if (loading || result || secondsLeft <= 0) return;
    timerRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current);
          submitAnswers();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [loading, result, secondsLeft > 0, submitAnswers]);

  const selectOption = (option) => {
    if (result) return;
    const q = questions[currentIdx];
    setAnswers((prev) => ({ ...prev, [q.id]: option }));
  };

  const goNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      submitAnswers();
    }
  };

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-soft)]">
        <p className="text-[var(--color-text-muted)]">Loading quiz…</p>
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-soft)]">
        <p className="text-[var(--color-text-muted)]">
          No questions found for this quiz.
        </p>
      </div>
    );
  }

  if (result) {
    const total = result.totalQuestions ?? result.total_questions;
    const showUnlockMessage = result.passed && !wasAlreadyUnlocked;

    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-soft)] p-4">
        <div className="max-w-lg mx-auto w-full">
          <Card>
            <CardBody className="text-center py-10 space-y-4">
              {result.passed ? (
                <CheckCircle size={48} className="text-green-500 mx-auto" />
              ) : (
                <XCircle size={48} className="text-red-500 mx-auto" />
              )}
              <h2 className="text-xl font-semibold">
                {result.passed ? "You Passed!" : "Quiz Failed"}
              </h2>
              <p className="text-[var(--color-text-muted)]">
                Score: <strong>{result.score}</strong> / {total}
                {result.percentage != null && ` (${result.percentage}%)`}
              </p>
              {showUnlockMessage && (
                <p className="text-sm text-green-700">
                  Your profile is now unlocked for assignments.
                </p>
              )}
              {!result.passed && (
                <p className="text-sm text-[var(--color-text-muted)]">
                  You can try again if you still have attempts left.
                </p>
              )}
              <Button onClick={() => navigate("/dashboard/quizzes")}>
                Back to Quizzes
              </Button>
            </CardBody>
          </Card>
        </div>
      </div>
    );
  }

  const q = questions[currentIdx];
  const selected = answers[q.id];

  return (
    <div className="min-h-screen bg-[var(--color-bg-soft)] flex flex-col">
      <header className="h-14 bg-white border-b border-[var(--color-border)] flex items-center justify-between px-4">
        <span className="text-sm font-medium text-[var(--color-text)] truncate">
          {quiz.title}
        </span>
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-mono font-medium ${
            secondsLeft < 60
              ? "bg-red-100 text-red-700"
              : "bg-[var(--color-primary)]/10 text-[var(--color-primary)]"
          }`}
        >
          <Clock size={16} />
          {formatTime(secondsLeft)}
        </div>
      </header>

      <main className="flex-1 max-w-2xl mx-auto w-full p-4 space-y-4">
        <div>
          <p className="text-sm text-[var(--color-text-muted)]">
            Question {currentIdx + 1} of {questions.length}
          </p>
        </div>

        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--color-primary)] transition-all"
            style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-medium leading-relaxed">
              {q.question_text}
            </CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            {q.question_image_url && (
              <img
                src={getFileUrl(q.question_image_url)}
                alt="Question"
                className="max-h-48 rounded-lg border border-[var(--color-border)]"
              />
            )}
            {["A", "B", "C", "D"].map((opt) => {
              const text = q[`option_${opt.toLowerCase()}`];
              if (!text) return null;
              const isSelected = selected === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => selectOption(opt)}
                  className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                    isSelected
                      ? "border-[var(--color-primary)] bg-[var(--color-primary)]/5 text-[var(--color-primary)] font-medium"
                      : "border-[var(--color-border)] hover:bg-gray-50"
                  }`}
                >
                  <span className="font-semibold mr-2">{opt}.</span>
                  {text}
                </button>
              );
            })}
          </CardBody>
        </Card>

        <div className="flex justify-end">
          <Button onClick={goNext} disabled={!selected} loading={submitting}>
            {currentIdx < questions.length - 1 ? (
              <>
                Next <ChevronRight size={16} />
              </>
            ) : (
              "Submit Quiz"
            )}
          </Button>
        </div>
      </main>
    </div>
  );
}
