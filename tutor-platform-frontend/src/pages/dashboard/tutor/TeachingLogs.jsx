import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { requestApi, assessmentApi } from '../../../services/api';
import { Card, CardBody, CardHeader, CardTitle } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Badge from '../../../components/ui/Badge';

/**
 * Weekly Teaching Logs – select ongoing session, pick week, fill notes + subject taught.
 */
export default function TeachingLogs() {
  const [assignments, setAssignments] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(null);
  const [assessments, setAssessments] = useState([]);
  const [editing, setEditing] = useState(null); // assessment id
  const [form, setForm] = useState({ tutor_notes: '', subject_taught_this_week: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await requestApi.getTutorAssignments();
        const ongoing = (data.assignments || []).filter(
          (a) => a.appointment_status === 'ongoing' || a.appointment_status === 'completed'
        );
        setAssignments(ongoing);
      } catch (err) {
        toast.error('Failed to load sessions');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadAssessments = async (requestId) => {
    setSelectedRequestId(requestId);
    try {
      const { data } = await assessmentApi.getByRequest(requestId);
      setAssessments(data.assessments || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load weekly logs');
    }
  };

  const startEdit = (a) => {
    setEditing(a.id);
    setForm({
      tutor_notes: a.tutor_notes || '',
      subject_taught_this_week: a.subject_taught_this_week || '',
    });
  };

  const save = async () => {
    setSaving(true);
    try {
      await assessmentApi.updateTutor(editing, form);
      toast.success('Teaching log saved');
      setEditing(null);
      loadAssessments(selectedRequestId);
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
        <h2 className="text-xl font-semibold text-[var(--color-text)]">Weekly Teaching Logs</h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Select an ongoing session and fill notes for each week.
        </p>
      </div>

      {/* Session picker */}
      <div className="flex flex-wrap gap-2">
        {assignments.map((a) => (
          <button
            key={a.id}
            onClick={() => loadAssessments(a.id)}
            className={`px-3 py-1.5 rounded-lg text-sm border transition-colors ${
              selectedRequestId === a.id
                ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)]'
                : 'bg-white border-[var(--color-border)] hover:bg-gray-50'
            }`}
          >
            {a.subject_or_exam} · {a.city}
          </button>
        ))}
        {assignments.length === 0 && (
          <p className="text-sm text-[var(--color-text-muted)]">No ongoing sessions.</p>
        )}
      </div>

      {selectedRequestId && (
        <div className="space-y-3">
          {assessments.map((a) => (
            <Card key={a.id}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base">Week {a.week_number}</CardTitle>
                <Badge variant={a.status === 'submitted' ? 'success' : 'default'}>
                  {a.status}
                </Badge>
              </CardHeader>
              <CardBody>
                {editing === a.id ? (
                  <div className="space-y-3">
                    <Input
                      label="Subject taught this week"
                      value={form.subject_taught_this_week}
                      onChange={(e) =>
                        setForm({ ...form, subject_taught_this_week: e.target.value })
                      }
                    />
                    <Input
                      label="Tutor notes / progress"
                      as="textarea"
                      rows={4}
                      value={form.tutor_notes}
                      onChange={(e) => setForm({ ...form, tutor_notes: e.target.value })}
                    />
                    <div className="flex gap-2">
                      <Button size="sm" loading={saving} onClick={save}>
                        Save
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <p>
                      <span className="text-[var(--color-text-light)]">Subject: </span>
                      {a.subject_taught_this_week || '—'}
                    </p>
                    <p className="whitespace-pre-wrap">{a.tutor_notes || 'No notes yet.'}</p>
                    <Button size="sm" variant="outline" onClick={() => startEdit(a)}>
                      {a.tutor_notes ? 'Update' : 'Fill Log'}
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
