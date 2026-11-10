import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { requestApi, assessmentApi } from '../../../services/api';
import { Card, CardBody, CardHeader, CardTitle } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Badge from '../../../components/ui/Badge';

const RATINGS = ['Poor', 'Average', 'Good', 'Excellent'];

/**
 * Weekly Feedback & Ratings – select session, view tutor notes, submit feedback + rating.
 */
export default function ClientFeedback() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    student_parent_feedback: '',
    student_performance_rating: 'Good',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await requestApi.getMyRequests();
        const list = (data.requests || data || []).filter((r) =>
          ['ongoing', 'completed'].includes(r.appointment_status)
        );
        setRequests(list);
      } catch {
        toast.error('Failed to load sessions');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const load = async (id) => {
    setSelectedId(id);
    try {
      const { data } = await assessmentApi.getByRequest(id);
      setAssessments(data.assessments || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load weeks');
    }
  };

  const startEdit = (a) => {
    setEditing(a.id);
    setForm({
      student_parent_feedback: a.student_parent_feedback || '',
      student_performance_rating: a.student_performance_rating || 'Good',
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await assessmentApi.updateClient(editing, form);
      toast.success('Feedback submitted');
      setEditing(null);
      load(selectedId);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">Weekly Feedback & Ratings</h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Select a session, review tutor notes, and leave your rating.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {requests.map((r) => (
          <button
            key={r.id}
            onClick={() => load(r.id)}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              selectedId === r.id
                ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                : 'bg-white border-[var(--color-border)]'
            }`}
          >
            {r.subject_or_exam} · {r.city}
          </button>
        ))}
        {requests.length === 0 && (
          <p className="text-sm text-[var(--color-text-muted)]">No ongoing/completed sessions.</p>
        )}
      </div>

      {selectedId && (
        <div className="space-y-3">
          {assessments.map((a) => (
            <Card key={a.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Week {a.week_number}</CardTitle>
                {a.student_performance_rating && (
                  <Badge variant="secondary">{a.student_performance_rating}</Badge>
                )}
              </CardHeader>
              <CardBody className="space-y-3 text-sm">
                <div>
                  <p className="text-[var(--color-text-light)] mb-0.5">Tutor notes</p>
                  <p className="whitespace-pre-wrap">{a.tutor_notes || 'No notes from tutor yet.'}</p>
                  {a.subject_taught_this_week && (
                    <p className="mt-1">
                      <span className="text-[var(--color-text-light)]">Subject: </span>
                      {a.subject_taught_this_week}
                    </p>
                  )}
                </div>

                {editing === a.id ? (
                  <div className="space-y-3 border-t pt-3">
                    <Input
                      label="Your feedback"
                      as="textarea"
                      rows={3}
                      value={form.student_parent_feedback}
                      onChange={(e) =>
                        setForm({ ...form, student_parent_feedback: e.target.value })
                      }
                    />
                    <div>
                      <label className="block text-sm font-medium mb-1">Rating</label>
                      <div className="flex flex-wrap gap-2">
                        {RATINGS.map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() =>
                              setForm({ ...form, student_performance_rating: r })
                            }
                            className={`px-3 py-1 rounded-full text-xs border ${
                              form.student_performance_rating === r
                                ? 'bg-[var(--color-secondary)] border-[var(--color-secondary)] text-[var(--color-text)]'
                                : 'border-[var(--color-border)]'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" loading={saving} onClick={save}>
                        Submit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="border-t pt-3">
                    {a.student_parent_feedback ? (
                      <p className="whitespace-pre-wrap">{a.student_parent_feedback}</p>
                    ) : (
                      <p className="text-[var(--color-text-muted)]">No feedback yet.</p>
                    )}
                    <Button size="sm" variant="outline" className="mt-2" onClick={() => startEdit(a)}>
                      {a.student_parent_feedback ? 'Update Feedback' : 'Leave Feedback'}
                    </Button>
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
