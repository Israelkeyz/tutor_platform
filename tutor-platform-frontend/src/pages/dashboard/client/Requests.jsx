import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { requestApi } from '../../../services/api';
import { Card, CardBody, CardHeader, CardTitle } from '../../../components/ui/Card';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Modal from '../../../components/ui/Modal';
import Badge from '../../../components/ui/Badge';

const statusVariant = {
  pending_assignment: 'warning',
  assigned_pending_acceptance: 'primary',
  ongoing: 'primary',
  completed: 'success',
  terminated: 'danger',
};

/**
 * Tutor Requests (TRF) – submit new request + track status of existing ones.
 */
export default function ClientRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    subject_or_exam: '',
    city: '',
    full_venue_address: '',
    schedule_details: '',
    duration_weeks: 4,
    child_id: '',
  });

  const load = async () => {
    try {
      const { data } = await requestApi.getMyRequests();
      setRequests(data.requests || data || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await requestApi.create({
        ...form,
        duration_weeks: Number(form.duration_weeks),
        child_id: form.child_id || null,
      });
      toast.success('Tutor request submitted');
      setOpen(false);
      setForm({
        subject_or_exam: '',
        city: '',
        full_venue_address: '',
        schedule_details: '',
        duration_weeks: 4,
        child_id: '',
      });
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Submission failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-[var(--color-text)]">Tutor Requests</h2>
          <p className="text-sm text-[var(--color-text-muted)]">
            Submit a new request or track the status of existing ones.
          </p>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus size={16} /> New Request
        </Button>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardBody className="text-center py-10 text-[var(--color-text-muted)]">
            No requests yet. Click “New Request” to get started.
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <Card key={r.id}>
              <CardBody className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{r.subject_or_exam}</h3>
                    <Badge variant={statusVariant[r.appointment_status] || 'default'}>
                      {r.appointment_status?.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)] mt-1">
                    {r.city} · {r.duration_weeks} week(s) · Payment: {r.payment_status}
                  </p>
                  <p className="text-sm mt-0.5">{r.schedule_details}</p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="New Tutor Request"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button loading={saving} onClick={submit}>
              Submit Request
            </Button>
          </>
        }
      >
        <form className="space-y-3" onSubmit={submit}>
          <Input
            label="Subject or Exam"
            value={form.subject_or_exam}
            onChange={(e) => setForm({ ...form, subject_or_exam: e.target.value })}
            required
            placeholder="e.g. WAEC Mathematics"
          />
          <Input
            label="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            required
          />
          <Input
            label="Full Venue Address"
            as="textarea"
            rows={2}
            value={form.full_venue_address}
            onChange={(e) => setForm({ ...form, full_venue_address: e.target.value })}
            required
          />
          <Input
            label="Schedule Details"
            as="textarea"
            rows={2}
            value={form.schedule_details}
            onChange={(e) => setForm({ ...form, schedule_details: e.target.value })}
            required
            placeholder="e.g. Mon & Wed 4–6pm"
          />
          <Input
            label="Duration (weeks)"
            type="number"
            min={1}
            value={form.duration_weeks}
            onChange={(e) => setForm({ ...form, duration_weeks: e.target.value })}
            required
          />
        </form>
      </Modal>
    </div>
  );
}
