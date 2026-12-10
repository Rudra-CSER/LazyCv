import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { AlertCircle, MailCheck } from "lucide-react";
import { useAuth } from "../hooks/use.auth.js";
import AuthLayout from "../components/AuthLayout";

const Register = () => {
  const navigate = useNavigate();
  const { handelRegister, handelVerifyOtp } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [otp, setOtp] = useState("");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onRegister = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const result = await handelRegister({ ...form, username: form.username.trim(), email: form.email.trim() });
    setBusy(false);
    if (result.ok && result.requiresOtp) setPendingEmail(result.email || form.email.trim());
    else setError(result.message || "Registration failed. Please try again.");
  };

  const onVerify = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const result = await handelVerifyOtp({ email: pendingEmail, otp });
    setBusy(false);
    if (result.ok) navigate("/app");
    else setError(result.message);
  };

  if (pendingEmail) {
    return (
      <AuthLayout
        title="Check your email"
        subtitle={<>We sent a 6-digit code to <strong>{pendingEmail}</strong>. It works for 10 minutes.</>}
        footer={
          <>Wrong email?{" "}
            <button className="link" type="button" onClick={() => { setPendingEmail(""); setOtp(""); setError(""); }}>Go back</button>
          </>
        }
      >
        <form className="stack" onSubmit={onVerify}>
          <label className="field">
            <span><MailCheck className="inline-icon" /> Verification code</span>
            <input
              className="input input--code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
              autoFocus
            />
          </label>
          {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
          <button className="btn btn--primary btn--lg" disabled={busy || otp.length !== 6}>{busy ? "Checking…" : "Verify and continue"}</button>
        </form>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Free, and it takes a minute."
      footer={<>Already have an account? <Link to="/login">Log in</Link></>}
    >
      <form className="stack" onSubmit={onRegister}>
        <label className="field">
          <span>Username</span>
          <input className="input" autoComplete="username" required value={form.username} onChange={set("username")} />
        </label>
        <label className="field">
          <span>Email</span>
          <input className="input" type="email" autoComplete="email" required value={form.email} onChange={set("email")} />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="input" type="password" autoComplete="new-password" required value={form.password} onChange={set("password")} />
        </label>
        {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
        <button className="btn btn--primary btn--lg" disabled={busy}>{busy ? "Sending code…" : "Create account"}</button>
      </form>
    </AuthLayout>
  );
};
export default Register;
