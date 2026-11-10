import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check, X, MapPin, Calendar } from 'lucide-react';
import { requestApi } from '../../../services/api';
import { Card, CardBody } from '../../../components/ui/Card';
import Badge from '../../../components/ui/Badge';
import Button from '../../../components/ui/Button';

const statusVariant = {
  assigned_pending_acceptance: 'warning',
  ongoing: 'primary',
  completed: 'success',
  terminated: 'danger',
  pending_assignment: 'default',
};

/**
 * Assigned Lessons – view assignments (sanitized venue) and Accept / Reject.
 */
export default function Assignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(null);

  const load = async () => {
    try {
      const { data } = await requestApi.getTutorAssignments();
      setAssignments(data.assignments || []);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const respond = async (requestId, action) => {
    setActing(requestId);
    try {
      await requestApi.respondToAssignment(requestId, action);
      toast.success(action === 'accept' ? 'Assignment accepted' : 'Assignment rejected');
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Action failed');
    } finally {
      setActing(null);
    }
  };

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">Assigned Lessons</h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Review private tutoring assignments. Venue shows city only until accepted.
        </p>
      </div>

      {assignments.length === 0 ? (
        <Card>
          <CardBody className="text-center py-10 text-[var(--color-text-muted)]">
            No assignments yet.
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => (
            <Card key={a.id}>
              <CardBody className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{a.subject_or_exam}</h3>
                    <Badge variant={statusVariant[a.appointment_status] || 'default'}>
                      {a.appointment_status?.replace(/_/g, ' ')}
                    </Badge>
                  </div>
                  <p className="text-sm text-[var(--color-text-muted)]">
                    Client: {a.client_name} ({a.client_country})
                  </p>
                  <div className="flex flex-wrap gap-3 text-sm text-[var(--color-text-muted)]">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} /> {a.city}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={14} /> {a.duration_weeks} week(s)
                    </span>
                  </div>
                  <p className="text-sm">{a.schedule_details}</p>
                </div>

                {a.appointment_status === 'assigned_pending_acceptance' && (
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      loading={acting === a.id}
                      onClick={() => respond(a.id, 'accept')}
                    >
                      <Check size={16} /> Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      loading={acting === a.id}
                      onClick={() => respond(a.id, 'reject')}
                    >
                      <X size={16} /> Reject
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
