import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { authApi } from "../../services/api";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";

import webIcon from "../../assets/tutor-hub-icon.png";

/**
 * Registration form supporting Student, Parent (with children) and Tutor (with certificates).
 */
export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState("student");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    country: "",
    city: "",
  });
  const [children, setChildren] = useState([{ child_name: "", age: "" }]);
  const [passport, setPassport] = useState(null);
  const [certificates, setCertificates] = useState([]);

  const update = (key, val) => setForm((p) => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append("role", role);
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (passport) fd.append("passport", passport);
      if (role === "parent") {
        fd.append(
          "children",
          JSON.stringify(children.filter((c) => c.child_name && c.age)),
        );
      }
      if (role === "tutor" && certificates.length) {
        certificates.forEach((f) => fd.append("certificates", f));
      }

      await authApi.register(fd);
      toast.success(
        "Registration successful! Please check your email to verify your account.",
      );
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.error || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-soft)] p-4 py-10">
      <div className="w-full max-w-lg">
        <div className="text-center mb-6">
          {/* <div className="inline-flex h-12 w-12 rounded-xl bg-[var(--color-primary)] items-center justify-center text-white font-bold text-lg mb-2">
            TH
          </div> */}
          <img src={webIcon} className="w-12 h-12 inline-flex" />

          <h1 className="text-2xl font-bold text-[var(--color-primary)]">
            Create Account
          </h1>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Register</CardTitle>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role selector */}
              <div>
                <label className="block text-sm font-medium mb-1">I am a</label>
                <div className="flex gap-2">
                  {["student", "parent", "tutor"].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-colors capitalize ${
                        role === r
                          ? "bg-[var(--color-primary)] text-white border-[var(--color-primary)]"
                          : "bg-white text-[var(--color-text-muted)] border-[var(--color-border)] hover:bg-gray-50"
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              <Input
                label="Full Name"
                value={form.full_name}
                onChange={(e) => update("full_name", e.target.value)}
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                required
              />
              <Input
                label="Phone"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
              />
              <Input
                label="Password"
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                required
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Country"
                  value={form.country}
                  onChange={(e) => update("country", e.target.value)}
                  required
                />
                <Input
                  label="City"
                  value={form.city}
                  onChange={(e) => update("city", e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Passport Photograph
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPassport(e.target.files?.[0] || null)}
                  className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white"
                />
              </div>

              {/* Parent children */}
              {role === "parent" && (
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Children</label>
                  {children.map((c, i) => (
                    <div key={i} className="flex gap-2">
                      <Input
                        placeholder="Child name"
                        value={c.child_name}
                        onChange={(e) => {
                          const next = [...children];
                          next[i].child_name = e.target.value;
                          setChildren(next);
                        }}
                      />
                      <Input
                        placeholder="Age"
                        type="number"
                        value={c.age}
                        onChange={(e) => {
                          const next = [...children];
                          next[i].age = e.target.value;
                          setChildren(next);
                        }}
                        className="w-24"
                      />
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setChildren([...children, { child_name: "", age: "" }])
                    }
                  >
                    + Add Child
                  </Button>
                </div>
              )}

              {/* Tutor certificates */}
              {role === "tutor" && (
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Certificates (up to 5)
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,image/*"
                    onChange={(e) =>
                      setCertificates(
                        Array.from(e.target.files || []).slice(0, 5),
                      )
                    }
                    className="block w-full text-sm file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[var(--color-primary)] file:text-white"
                  />
                </div>
              )}

              <Button type="submit" className="w-full" loading={loading}>
                Create Account
              </Button>
            </form>

            <p className="mt-4 text-center text-sm text-[var(--color-text-muted)]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="text-[var(--color-primary)] font-medium hover:underline"
              >
                Sign in
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
