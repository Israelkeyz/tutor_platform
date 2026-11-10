import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus, Trash2, HelpCircle } from 'lucide-react';
import { quizApi } from '../../../services/api';
import { Card, CardBody, CardHeader, CardTitle } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Modal from '../../../components/ui/Modal';
import Badge from '../../../components/ui/Badge';

/**
 * Quizzes Builder – create quiz, add/edit/delete questions (with optional image).
 */
export default function AdminQuizzes() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [qForm, setQForm] = useState({
    title: '',
    subject: '',
    duration_minutes: 30,
    max_attempts: 3,
  });
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [addQOpen, setAddQOpen] = useState(false);
  const [questionForm, setQuestionForm] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_option: 'A',
  });
  const [qImage, setQImage] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadQuizzes = async () => {
    try {
      const { data } = await quizApi.getAll();
      setQuizzes(data.quizzes || data || []);
    } catch {
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuizzes();
  }, []);

  const createQuiz = async () => {
    setSaving(true);
    try {
      await quizApi.create({
        ...qForm,
        duration_minutes: Number(qForm.duration_minutes),
        max_attempts: Number(qForm.max_attempts),
      });
      toast.success('Quiz created');
      setCreateOpen(false);
      setQForm({ title: '', subject: '', duration_minutes: 30, max_attempts: 3 });
      loadQuizzes();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Create failed');
    } finally {
      setSaving(false);
    }
  };

  const deleteQuiz = async (id) => {
    if (!confirm('Delete this quiz and all its questions?')) return;
    try {
      await quizApi.delete(id);
      toast.success('Quiz deleted');
      if (selectedQuiz?.id === id) {
        setSelectedQuiz(null);
        setQuestions([]);
      }
      loadQuizzes();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  const openQuiz = async (q) => {
    setSelectedQuiz(q);
    try {
      const { data } = await quizApi.getDetails(q.id);
      setQuestions(data.questions || []);
    } catch {
      toast.error('Failed to load questions');
    }
  };

  const addQuestion = async () => {
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(questionForm).forEach(([k, v]) => fd.append(k, v));
      if (qImage) fd.append('question_image', qImage);
      await quizApi.addQuestion(selectedQuiz.id, fd);
      toast.success('Question added');
      setAddQOpen(false);
      setQuestionForm({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'A',
      });
      setQImage(null);
      openQuiz(selectedQuiz);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Add failed');
    } finally {
      setSaving(false);
    }
  };

  const deleteQuestion = async (qid) => {
    if (!confirm('Delete this question?')) return;
    try {
      await quizApi.deleteQuestion(qid);
      toast.success('Question deleted');
      openQuiz(selectedQuiz);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Delete failed');
    }
  };

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[var(--color-text)]">Quizzes Builder</h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Create quizzes and manage multiple-choice questions.
          </p>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus size={16} /> New Quiz
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quiz list */}
        <div className="space-y-2">
          {quizzes.map((q) => (
            <Card
              key={q.id}
              className={`cursor-pointer transition-shadow ${
                selectedQuiz?.id === q.id ? 'ring-2 ring-[var(--color-primary)]' : 'hover:shadow-md'
              }`}
              onClick={() => openQuiz(q)}
            >
              <CardBody className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-sm">{q.title}</h3>
                  <p className="text-xs text-[var(--color-text-muted)]">
                    {q.subject} · {q.duration_minutes} min
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteQuiz(q.id);
                  }}
                  className="p-1.5 rounded hover:bg-red-50 text-[var(--color-danger)]"
                >
                  <Trash2 size={14} />
                </button>
              </CardBody>
            </Card>
          ))}
          {quizzes.length === 0 && (
            <p className="text-sm text-[var(--color-text-muted)]">No quizzes yet.</p>
          )}
        </div>

        {/* Questions panel */}
        <div className="lg:col-span-2">
          {selectedQuiz ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">
                  Questions – {selectedQuiz.title}
                </CardTitle>
                <Button size="sm" onClick={() => setAddQOpen(true)}>
                  <Plus size={14} /> Add Question
                </Button>
              </CardHeader>
              <CardBody className="space-y-3">
                {questions.length === 0 ? (
                  <p className="text-sm text-[var(--color-text-muted)]">No questions yet.</p>
                ) : (
                  questions.map((qq, idx) => (
                    <div
                      key={qq.id}
                      className="p-3 rounded-lg bg-[var(--color-bg-soft)] flex justify-between gap-3"
                    >
                      <div className="text-sm">
                        <p className="font-medium">
                          {idx + 1}. {qq.question_text}
                        </p>
                        <p className="text-[var(--color-text-muted)] mt-1">
                          Correct: <Badge variant="success">{qq.correct_option}</Badge>
                        </p>
                      </div>
                      <button
                        onClick={() => deleteQuestion(qq.id)}
                        className="p-1.5 rounded hover:bg-red-50 text-[var(--color-danger)] shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                )}
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardBody className="text-center py-16 text-[var(--color-text-muted)]">
                <HelpCircle size={32} className="mx-auto mb-2 opacity-50" />
                Select a quiz to manage its questions
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      {/* Create Quiz Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Quiz"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={createQuiz}>
              Create
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Title"
            value={qForm.title}
            onChange={(e) => setQForm({ ...qForm, title: e.target.value })}
          />
          <Input
            label="Subject"
            value={qForm.subject}
            onChange={(e) => setQForm({ ...qForm, subject: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Duration (minutes)"
              type="number"
              value={qForm.duration_minutes}
              onChange={(e) => setQForm({ ...qForm, duration_minutes: e.target.value })}
            />
            <Input
              label="Max Attempts"
              type="number"
              value={qForm.max_attempts}
              onChange={(e) => setQForm({ ...qForm, max_attempts: e.target.value })}
            />
          </div>
        </div>
      </Modal>

      {/* Add Question Modal */}
      <Modal
        open={addQOpen}
        onClose={() => setAddQOpen(false)}
        title="Add Question"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setAddQOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={addQuestion}>
              Add Question
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Question Text"
            as="textarea"
            rows={2}
            value={questionForm.question_text}
            onChange={(e) =>
              setQuestionForm({ ...questionForm, question_text: e.target.value })
            }
          />
          <div>
            <label className="block text-sm font-medium mb-1">Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setQImage(e.target.files?.[0] || null)}
              className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white"
            />
          </div>
          {['a', 'b', 'c', 'd'].map((opt) => (
            <Input
              key={opt}
              label={`Option ${opt.toUpperCase()}`}
              value={questionForm[`option_${opt}`]}
              onChange={(e) =>
                setQuestionForm({ ...questionForm, [`option_${opt}`]: e.target.value })
              }
            />
          ))}
          <div>
            <label className="block text-sm font-medium mb-1">Correct Option</label>
            <select
              value={questionForm.correct_option}
              onChange={(e) =>
                setQuestionForm({ ...questionForm, correct_option: e.target.value })
              }
              className="w-full rounded-lg border border-[var(--color-border)] px-3 py-2 text-sm"
            >
              {['A', 'B', 'C', 'D'].map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Modal>
    </div>
  );
}
