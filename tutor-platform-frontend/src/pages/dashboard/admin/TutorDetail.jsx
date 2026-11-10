import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowLeft, ExternalLink, FileText } from 'lucide-react';
import { requestApi, getFileUrl } from '../../../services/api';
import Avatar from '../../../components/ui/Avatar';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import { Card, CardBody, CardHeader, CardTitle } from '../../../components/ui/Card';

/**
 * Full tutor detail page (bio, passport, certificates, quiz history).
 * Back button returns to Tutors Directory.
 */
export default function TutorDetail() {
  const { tutorId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data: res } = await requestApi.getTutorDetails(tutorId);
        setData(res);
      } catch (err) {
        toast.error(err.response?.data?.error || 'Failed to load tutor');
        navigate('/dashboard/tutors');
      } finally {
        setLoading(false);
      }
    })();
  }, [tutorId, navigate]);

  if (loading) return <p className="text-[var(--color-text-muted)]">Loading…</p>;
  if (!data) return null;

  const { tutor, certificates = [], quizAttempts = [] } = data;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard/tutors')}>
        <ArrowLeft size={16} /> Back to Tutors
      </Button>

      <Card>
        <CardBody className="flex flex-col sm:flex-row gap-6 items-start">
          <Avatar
            user={{ full_name: tutor.full_name, passport_url: tutor.passport_url }}
            size="xl"
          />
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">{tutor.full_name}</h2>
            <p className="text-sm text-[var(--color-text-muted)]">{tutor.email}</p>
            <p className="text-sm">
              {tutor.city}, {tutor.country}
            </p>
            {tutor.quiz_passed ? (
              <Badge variant="success">Quiz Passed</Badge>
            ) : (
              <Badge variant="warning">Quiz Not Passed</Badge>
            )}
          </div>
        </CardBody>
      </Card>

      {tutor.passport_url && (
        <Card>
          <CardHeader>
            <CardTitle>Passport</CardTitle>
          </CardHeader>
          <CardBody>
            <a href={getFileUrl(tutor.passport_url)} target="_blank" rel="noopener noreferrer">
              <img
                src={getFileUrl(tutor.passport_url)}
                alt="Passport"
                className="h-40 w-40 object-cover rounded-lg border"
              />
            </a>
          </CardBody>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Certificates ({certificates.length})</CardTitle>
        </CardHeader>
        <CardBody>
          {certificates.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">None uploaded.</p>
          ) : (
            <ul className="space-y-2">
              {certificates.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-[var(--color-bg-soft)]"
                >
                  <div className="flex items-center gap-2">
                    <FileText size={16} className="text-[var(--color-primary)]" />
                    <span className="text-sm">{c.document_type}</span>
                  </div>
                  <a
                    href={getFileUrl(c.file_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded hover:bg-white"
                  >
                    <ExternalLink size={16} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Quiz Attempt History</CardTitle>
        </CardHeader>
        <CardBody>
          {quizAttempts.length === 0 ? (
            <p className="text-sm text-[var(--color-text-muted)]">No attempts yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-[var(--color-text-light)] border-b">
                    <th className="py-2 pr-4">Quiz</th>
                    <th className="py-2 pr-4">Subject</th>
                    <th className="py-2 pr-4">Score</th>
                    <th className="py-2 pr-4">Passed</th>
                    <th className="py-2">Attempt #</th>
                  </tr>
                </thead>
                <tbody>
                  {quizAttempts.map((a) => (
                    <tr key={a.id} className="border-b border-[var(--color-border)]">
                      <td className="py-2 pr-4">{a.quiz_title}</td>
                      <td className="py-2 pr-4">{a.subject}</td>
                      <td className="py-2 pr-4">
                        {a.score}/{a.total_questions}
                      </td>
                      <td className="py-2 pr-4">
                        {a.passed ? (
                          <Badge variant="success">Yes</Badge>
                        ) : (
                          <Badge variant="danger">No</Badge>
                        )}
                      </td>
                      <td className="py-2">{a.attempt_number}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
