import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Search } from 'lucide-react';
import { requestApi, getFileUrl } from '../../../services/api';
import { Card, CardBody } from '../../../components/ui/Card';
import Input from '../../../components/ui/Input';
import Badge from '../../../components/ui/Badge';
import Avatar from '../../../components/ui/Avatar';

/**
 * Tutors Directory – filter by name, city, subject (quiz passed).
 * Click opens full detail page.
 */
export default function AdminTutors() {
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ name: '', city: '', subject: '' });

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.city) params.city = filters.city;
      if (filters.subject) params.subject = filters.subject;
      const { data } = await requestApi.getFilteredTutors(params);
      let list = data.tutors || [];
      // Client-side name filter (backend does not filter by name)
      if (filters.name) {
        const q = filters.name.toLowerCase();
        list = list.filter((t) => t.full_name?.toLowerCase().includes(q));
      }
      setTutors(list);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to load tutors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">Tutors Directory</h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Filter by name, city or subject (based on quizzes passed).
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Filter by name…"
          value={filters.name}
          onChange={(e) => setFilters({ ...filters, name: e.target.value })}
        />
        <Input
          placeholder="City…"
          value={filters.city}
          onChange={(e) => setFilters({ ...filters, city: e.target.value })}
        />
        <Input
          placeholder="Subject (quiz)…"
          value={filters.subject}
          onChange={(e) => setFilters({ ...filters, subject: e.target.value })}
        />
        <ButtonLike onClick={load}>
          <Search size={16} /> Search
        </ButtonLike>
      </div>

      {loading ? (
        <p className="text-[var(--color-text-muted)]">Loading…</p>
      ) : tutors.length === 0 ? (
        <Card>
          <CardBody className="text-center py-10 text-[var(--color-text-muted)]">
            No tutors match the filters.
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tutors.map((t) => (
            <Link key={t.id} to={`/dashboard/tutors/${t.id}`}>
              <Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
                <CardBody className="flex gap-3 items-center">
                  <Avatar
                    user={{ full_name: t.full_name, passport_url: t.passport_url }}
                    size="md"
                  />
                  <div className="min-w-0">
                    <h3 className="font-semibold truncate">{t.full_name}</h3>
                    <p className="text-sm text-[var(--color-text-muted)] truncate">
                      {t.city}, {t.country}
                    </p>
                    <div className="mt-1">
                      {t.quiz_passed ? (
                        <Badge variant="success">Quiz Passed</Badge>
                      ) : (
                        <Badge variant="warning">Not Passed</Badge>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

// Small local button to avoid extra import cycle
function ButtonLike({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium hover:bg-[var(--color-primary-dark)] shrink-0"
    >
      {children}
    </button>
  );
}
