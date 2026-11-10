import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';
import { adminApi, requestApi } from '../../../services/api';
import { Card, CardBody } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';
import Modal from '../../../components/ui/Modal';
import Input from '../../../components/ui/Input';

const APPT_STATUSES = [
  'pending_assignment',
  'assigned_pending_acceptance',
  'ongoing',
  'completed',
  'terminated',
];
const PAY_STATUSES = ['pending', 'paid_online', 'paid_cash'];

const statusVariant = {
  pending_assignment: 'warning',
  assigned_pending_acceptance: 'primary',
  ongoing: 'primary',
  completed: 'success',
  terminated: 'danger',
};

/**
 * Appointments Manager
 * - List all platform requests
 * - Update appointment status & payment status
 * - Assign / reassign tutor via paginated modal
 */
export default function AdminAppointments() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assign modal state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignRequestId, setAssignRequestId] = useState(null);
  const [tutors, setTutors] = useState([]);
  const [tutorPage, setTutorPage] = useState(1);
  const [tutorSearch, setTutorSearch] = useState('');
  const PAGE_SIZE = 10;

  const load = async () => {
    try {
      const { data } = await adminApi.getAllRequests();
      setRequests(data.requests || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id, appointment_status) => {
    try {
      await adminApi.updateAppointmentStatus(id, appointment_status);
      toast.success('Status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  const updatePayment = async (id, payment_status) => {
    try {
      await adminApi.updatePaymentStatus(id, payment_status);
      toast.success('Payment status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  const openAssign = async (requestId) => {
    setAssignRequestId(requestId);
    setTutorPage(1);
    setTutorSearch('');
    try {
      const { data } = await requestApi.getAllTutors();
      setTutors(data.tutors || data || []);
    } catch {
      // fallback to filtered
      const { data } = await requestApi.getFilteredTutors({});
      setTutors(data.tutors || []);
    }
    setAssignOpen(true);
  };

  const doAssign = async (tutorId) => {
    try {
      await requestApi.assignTutor(assignRequestId, tutorId);
      toast.success('Tutor assigned and notified');
      setAssignOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Assignment failed');
    }
  };

  // Client-side filter + pagination for tutor list
  const filteredTutors = tutors.filter((t) =>
    t.full_name?.toLowerCase().includes(tutorSearch.toLowerCase())
  );
  const totalPages = Math.max(1, Math.ceil(filteredTutors.length / PAGE_SIZE));
  const pageTutors = filteredTutors.slice(
    (tutorPage - 1) * PAGE_SIZE,
    tutorPage * PAGE_SIZE
  );

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">Appointments Manager</h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Update lifecycle status, payment status, and assign tutors.
        </p>
      </div>

      {requests.length === 0 ? (
        <Card>
          <CardBody className="text-center py-10 text-[var(--color-text-muted)]">
            No appointments yet.
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => (
            <Card key={r.id}>
              <CardBody className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">{r.subject_or_exam}</h3>
                      <Badge variant={statusVariant[r.appointment_status] || 'default'}>
                        {r.appointment_status?.replace(/_/g, ' ')}
                      </Badge>
                      <Badge variant="default">{r.payment_status}</Badge>
                    </div>
                    <p className="text-sm text-[var(--color-text-muted)] mt-1">
                      Client: {r.client_name} · Tutor: {r.tutor_name || 'Unassigned'} · {r.city} ·{' '}
                      {r.duration_weeks} wk
                    </p>
                    <p className="text-sm">{r.schedule_details}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => openAssign(r.id)}>
                    <UserPlus size={14} />{' '}
                    {r.tutor_id ? 'Reassign Tutor' : 'Assign Tutor'}
                  </Button>
                </div>

                <div className="flex flex-wrap gap-3 pt-2 border-t border-[var(--color-border)]">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[var(--color-text-light)]">Status:</span>
                    <select
                      value={r.appointment_status}
                      onChange={(e) => updateStatus(r.id, e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-sm"
                    >
                      {APPT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-[var(--color-text-light)]">Payment:</span>
                    <select
                      value={r.payment_status}
                      onChange={(e) => updatePayment(r.id, e.target.value)}
                      className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-sm"
                    >
                      {PAY_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Assign Tutor Modal (paginated) */}
      <Modal
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title="Assign Tutor"
        size="md"
      >
        <div className="space-y-3">
          <Input
            placeholder="Search tutors by name…"
            value={tutorSearch}
            onChange={(e) => {
              setTutorSearch(e.target.value);
              setTutorPage(1);
            }}
          />
          <ul className="space-y-1 max-h-64 overflow-y-auto">
            {pageTutors.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => doAssign(t.id)}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-[var(--color-bg-soft)] flex items-center justify-between text-sm"
                >
                  <span>
                    {t.full_name}{' '}
                    <span className="text-[var(--color-text-light)]">
                      · {t.city}
                    </span>
                  </span>
                  {t.quiz_passed && <Badge variant="success">Passed</Badge>}
                </button>
              </li>
            ))}
            {pageTutors.length === 0 && (
              <p className="text-sm text-[var(--color-text-muted)] py-4 text-center">
                No tutors found.
              </p>
            )}
          </ul>
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-2 border-t">
              <Button
                size="sm"
                variant="ghost"
                disabled={tutorPage <= 1}
                onClick={() => setTutorPage((p) => p - 1)}
              >
                Previous
              </Button>
              <span className="text-sm text-[var(--color-text-muted)]">
                Page {tutorPage} / {totalPages}
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={tutorPage >= totalPages}
                onClick={() => setTutorPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
