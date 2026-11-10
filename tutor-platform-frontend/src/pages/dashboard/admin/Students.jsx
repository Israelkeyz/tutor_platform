import { useEffect, useState } from "react";
import { toast } from "sonner";
import { adminApi } from "../../../services/api";
import { Card, CardBody } from "../../../components/ui/Card";
import Input from "../../../components/ui/Input";
import Badge from "../../../components/ui/Badge";
import Modal from "../../../components/ui/Modal";
import Avatar from "../../../components/ui/Avatar";
import { getFileUrl } from "../../../services/api";

/**
 * Students / Parents Directory
 * - Uses GET /admin-management/clients (passport, name, city, role)
 * - Each card shows photo, name, location
 */
export default function AdminStudents() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nameQ, setNameQ] = useState("");
  const [cityQ, setCityQ] = useState("");
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const params = {};
      if (nameQ) params.name = nameQ;
      if (cityQ) params.city = cityQ;
      const { data } = await adminApi.getClients(params);
      setClients(data.clients || []);
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to load clients");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading)
    return <p className="text-[var(--color-text-muted)]">Loading…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[var(--color-text)]">
          Students & Parents
        </h2>
        <p className="text-sm text-[var(--color-text-muted)]">
          Registered clients with photos. Filter by name or city.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <Input
          placeholder="Filter by name…"
          value={nameQ}
          onChange={(e) => setNameQ(e.target.value)}
        />
        <Input
          placeholder="City…"
          value={cityQ}
          onChange={(e) => setCityQ(e.target.value)}
        />
        <button
          type="button"
          onClick={load}
          className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-white text-sm font-medium shrink-0"
        >
          Search
        </button>
      </div>

      {clients.length === 0 ? (
        <Card>
          <CardBody className="text-center py-10 text-[var(--color-text-muted)]">
            No matching clients.
          </CardBody>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {clients.map((c) => (
            <Card
              key={c.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelected(c)}
            >
              <CardBody className="flex gap-3 items-center">
                {/* Photo / initials */}
                <Avatar
                  user={{
                    full_name: c.full_name,
                    passport_url: c.passport_url,
                  }}
                  size="md"
                />
                <div className="min-w-0">
                  <h3 className="font-semibold truncate">{c.full_name}</h3>
                  <p className="text-sm text-[var(--color-text-muted)] truncate">
                    {c.city}
                    {c.country ? `, ${c.country}` : ""}
                  </p>
                  <Badge variant="default" className="mt-1 capitalize">
                    {c.role}
                  </Badge>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title="Client Details"
        size="sm"
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar
                user={{
                  full_name: selected.full_name,
                  passport_url: selected.passport_url,
                }}
                size="lg"
              />
              <div>
                <p className="font-semibold text-base">{selected.full_name}</p>
                <p className="text-[var(--color-text-muted)] capitalize">
                  {selected.role}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <p>
                <span className="text-[var(--color-text-light)]">Email: </span>
                {selected.email}
              </p>
              <p>
                <span className="text-[var(--color-text-light)]">Phone: </span>
                {selected.phone || "—"}
              </p>
              <p>
                <span className="text-[var(--color-text-light)]">
                  Location:{" "}
                </span>
                {selected.city}
                {selected.country ? `, ${selected.country}` : ""}
              </p>
            </div>
            {selected.passport_url && (
              <a
                href={getFileUrl(selected.passport_url)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={getFileUrl(selected.passport_url)}
                  alt="Passport"
                  className="h-32 w-32 object-cover rounded-lg border"
                />
              </a>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
