import { useState } from "react";
import { useNavigate, Link } from "react-router";
import { AlertCircle } from "lucide-react";
import { useAuth } from "../hooks/use.auth.js";
import AuthLayout from "../components/AuthLayout";

const Login = () => {
  const navigate = useNavigate();
  const { handelLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    const result = await handelLogin({ email: email.trim(), password });
    setBusy(false);
    if (result.ok) navigate("/app");
    else setError(result.message);
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to see your reports."
      footer={<>New here? <Link to="/register">Create an account</Link></>}
    >
      <form className="stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Email</span>
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="field">
          <span>Password</span>
          <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
        <button className="btn btn--primary btn--lg" disabled={busy}>{busy ? "Logging in…" : "Log in"}</button>
      </form>
    </AuthLayout>
  );
};
export default Login;
