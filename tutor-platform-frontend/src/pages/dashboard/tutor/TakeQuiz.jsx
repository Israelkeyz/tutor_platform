import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Clock, ChevronRight, CheckCircle } from 'lucide-react';
import { quizApi, getFileUrl } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import Button from '../../../components/ui/Button';
import { Card, CardBody, CardHeader, CardTitle } from '../../../components/ui/Card';

/**
 * Timed quiz – one question at a time.
 * Auto-submits when timer expires. Moves to next question on answer selection + Next.
 */
export default function TakeQuiz() {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const { updateUser } = useAuth();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // { questionId: 'A'|'B'|'C'|'D' }
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const timerRef = useRef(null);

  // Load quiz details (includes questions)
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
        toast.error(err.response?.data?.error || 'Failed to load quiz');
        navigate('/dashboard/quizzes');
      } finally {
        setLoading(false);
      }
    })();
  }, [quizId, navigate]);

  const submitAnswers = useCallback(async () => {
    if (submitting || result) return;
    setSubmitting(true);
    try {
      const { data } = await quizApi.submit(quizId, answers);
      setResult(data);
      if (data.passed) {
        updateUser({ quiz_passed: true });
        toast.success('Congratulations! You passed and your profile is unlocked.');
      } else {
        toast.info(`Score: ${data.score}/${data.total_questions}. Try again if attempts remain.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  }, [quizId, answers, submitting, result, updateUser]);

  // Countdown timer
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
    return `${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading quiz…</p>;
  if (!quiz || questions.length === 0) {
    return <p className="text-[var(--color-text-muted)]">No questions found for this quiz.</p>;
  }

  // Result screen
  if (result) {
    return (
      <div className="max-w-lg mx-auto">
        <Card>
          <CardBody className="text-center py-10 space-y-4">
            <CheckCircle
              size={48}
              className={result.passed ? 'text-green-500 mx-auto' : 'text-amber-500 mx-auto'}
            />
            <h2 className="text-xl font-semibold">
              {result.passed ? 'You Passed!' : 'Quiz Completed'}
            </h2>
            <p className="text-[var(--color-text-muted)]">
              Score: <strong>{result.score}</strong> / {result.total_questions}
            </p>
            {result.passed && (
              <p className="text-sm text-green-700">Your profile is now unlocked for assignments.</p>
            )}
            <Button onClick={() => navigate('/dashboard/quizzes')}>Back to Quizzes</Button>
          </CardBody>
        </Card>
      </div>
    );
  }

  const q = questions[currentIdx];
  const selected = answers[q.id];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header with timer */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-[var(--color-text)]">{quiz.title}</h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Question {currentIdx + 1} of {questions.length}
          </p>
        </div>
        <div
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-mono font-medium ${
            secondsLeft < 60
              ? 'bg-red-100 text-red-700'
              : 'bg-[var(--color-primary)]/10 text-[var(--color-primary)]'
          }`}
        >
          <Clock size={16} />
          {formatTime(secondsLeft)}
        </div>
      </div>

      {/* Progress bar */}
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

          {['A', 'B', 'C', 'D'].map((opt) => {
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
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/5 text-[var(--color-primary)] font-medium'
                    : 'border-[var(--color-border)] hover:bg-gray-50'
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
            'Submit Quiz'
          )}
        </Button>
      </div>
    </div>
  );
}
