import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../../context/AuthContext";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import {
  Card,
  CardBody,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import webIcon from "../../assets/tutor-hub-icon.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) {
      toast.success("Welcome back!");
      navigate("/dashboard");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg-soft)] p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          {/* <div className="inline-flex h-12 w-12 rounded-xl bg-[var(--color-primary)] items-center justify-center text-white font-bold text-lg mb-3">
            TH
          </div> */}
          <img src={webIcon} className="w-12 h-12 inline-flex" />
          <h1 className="text-2xl font-bold text-[var(--color-primary)]">
            TutorHub
          </h1>
          <p className="text-[var(--color-text-muted)] mt-1">
            Sign in to your account
          </p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Login</CardTitle>
          </CardHeader>
          <CardBody>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
              <Input
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-sm text-[var(--color-primary)] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Button type="submit" className="w-full" loading={loading}>
                Sign In
              </Button>
            </form>
            <p className="mt-4 text-center text-sm text-[var(--color-text-muted)]">
              Don&apos;t have an account?{" "}
              <Link
                to="/register"
                className="text-[var(--color-primary)] font-medium hover:underline"
              >
                Register
              </Link>
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
