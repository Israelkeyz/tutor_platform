import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable"; // optional; if not installed we draw tables manually
import { adminApi, assessmentApi } from "../../../services/api";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Badge from "../../../components/ui/Badge";

/**
 * Assessments Audit
 * - Select session → view weekly reports
 * - Download each week as a professional coloured PDF
 */
export default function AdminAssessments() {
  const [requests, setRequests] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await adminApi.getAllRequests();
        setRequests(
          (data.requests || []).filter((r) =>
            ["ongoing", "completed", "assigned_pending_acceptance"].includes(
              r.appointment_status,
            ),
          ),
        );
      } catch {
        toast.error("Failed to load sessions");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const loadReport = async (id) => {
    setSelectedId(id);
    try {
      const { data } = await assessmentApi.getAdminReport(id);
      setReport(data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load report");
      setReport(null);
    }
  };

  /**
   * Professional PDF for a single week.
   * Header band in primary blue, section titles, clean tables, all party + assessment data.
   */
  const downloadWeekPdf = (week) => {
    if (!report || !week) return;
    const info = report.session_info || {};
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 16;
    let y = 0;

    // --- Header band ---
    doc.setFillColor(32, 59, 106); // #203B6A
    doc.rect(0, 0, pageW, 28, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("TutorHub – Weekly Assessment Report", margin, 12);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Week ${week.week_number}  ·  Request #${selectedId}`, margin, 20);

    y = 38;
    doc.setTextColor(26, 26, 26);

    // Helper
    const sectionTitle = (title) => {
      doc.setFillColor(32, 59, 106);
      doc.rect(margin, y, pageW - margin * 2, 7, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text(title, margin + 2, y + 5);
      y += 11;
      doc.setTextColor(26, 26, 26);
      doc.setFont("helvetica", "normal");
    };

    const kv = (label, value) => {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(`${label}:`, margin, y);
      doc.setFont("helvetica", "normal");
      const lines = doc.splitTextToSize(
        String(value ?? "—"),
        pageW - margin * 2 - 40,
      );
      doc.text(lines, margin + 40, y);
      y += Math.max(6, lines.length * 4.5);
    };

    // --- Session / Parties ---
    sectionTitle("SESSION & PARTIES");
    kv("Subject / Exam", info.subject_or_exam);
    kv("Client", info.student_name);
    kv("Tutor", info.tutor_name || "Unassigned");
    kv("City", info.city);
    kv("Duration", `${info.duration_weeks || "—"} week(s)`);
    kv("Appointment status", info.appointment_status);
    kv("Payment status", info.payment_status);
    y += 4;

    // --- Tutor contribution ---
    sectionTitle("TUTOR CONTRIBUTION");
    kv("Subject taught this week", week.subject_taught_this_week);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Tutor notes / progress:", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    const tutorNotes = doc.splitTextToSize(
      week.tutor_notes || "—",
      pageW - margin * 2,
    );
    doc.text(tutorNotes, margin, y);
    y += tutorNotes.length * 4.5 + 6;

    // --- Client contribution ---
    sectionTitle("CLIENT / PARENT CONTRIBUTION");
    kv("Performance rating", week.student_performance_rating);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Feedback:", margin, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    const feedback = doc.splitTextToSize(
      week.student_parent_feedback || "—",
      pageW - margin * 2,
    );
    doc.text(feedback, margin, y);
    y += feedback.length * 4.5 + 6;

    // --- Assessment meta table-like block ---
    sectionTitle("ASSESSMENT RECORD");
    // Simple coloured row table
    const rows = [
      ["Week number", String(week.week_number)],
      ["Status", week.status || "—"],
      [
        "Created at",
        week.created_at ? new Date(week.created_at).toLocaleString() : "—",
      ],
      ["Assessment ID", String(week.id ?? "—")],
    ];
    rows.forEach(([label, val], i) => {
      if (i % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 3.5, pageW - margin * 2, 7, "F");
      }
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9);
      doc.text(label, margin + 2, y);
      doc.setFont("helvetica", "normal");
      doc.text(val, margin + 50, y);
      y += 7;
    });

    // Footer
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.text(
      `Generated by TutorHub  ·  ${new Date().toLocaleString()}`,
      margin,
      doc.internal.pageSize.getHeight() - 10,
    );

    doc.save(`assessment-week-${week.week_number}-request-${selectedId}.pdf`);
  };

  if (loading)
    return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">
          Assessments Audit
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Select a session to review weekly reports. Download each week as a
          PDF.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {requests.map((r) => (
          <button
            key={r.id}
            onClick={() => loadReport(r.id)}
            className={`px-3 py-1.5 rounded-lg text-sm border ${
              selectedId === r.id
                ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                : "bg-white border-[var(--color-border)]"
            }`}
          >
            {r.subject_or_exam} · {r.city} · {r.tutor_name || "Unassigned"}
          </button>
        ))}
        {requests.length === 0 && (
          <p className="text-sm text-[var(--color-text-muted)]">
            No sessions available.
          </p>
        )}
      </div>

      {report && (
        <div className="space-y-4">
          <div className="text-sm text-[var(--color-text-muted)]">
            {report.session_info?.subject_or_exam} —{" "}
            {report.session_info?.student_name} /{" "}
            {report.session_info?.tutor_name || "No tutor"}
          </div>

          {(report.weekly_reports || []).map((w) => (
            <Card key={w.id || w.week_number}>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <CardTitle className="text-base">
                    Week {w.week_number}
                  </CardTitle>
                  {w.student_performance_rating && (
                    <Badge variant="secondary">
                      {w.student_performance_rating}
                    </Badge>
                  )}
                  <Badge
                    variant={w.status === "submitted" ? "success" : "default"}
                  >
                    {w.status}
                  </Badge>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadWeekPdf(w)}
                >
                  <Download size={14} /> Download PDF
                </Button>
              </CardHeader>
              <CardBody className="space-y-3 text-sm">
                <div>
                  <p className="text-[var(--color-text-light)] font-medium">
                    Tutor
                  </p>
                  <p>
                    <span className="text-[var(--color-text-light)]">
                      Subject taught:{" "}
                    </span>
                    {w.subject_taught_this_week || "—"}
                  </p>
                  <p className="whitespace-pre-wrap mt-1">
                    {w.tutor_notes || "No notes yet."}
                  </p>
                </div>
                <div className="border-t border-[var(--color-border)] pt-3">
                  <p className="text-[var(--color-text-light)] font-medium">
                    Client / Parent
                  </p>
                  <p className="whitespace-pre-wrap">
                    {w.student_parent_feedback || "No feedback yet."}
                  </p>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
