import { useContext } from "react";
import { AuthContext } from "../aut.context.jsx";
import { InterviewContext } from "../../interview/interview.context.jsx";
import { login, register, logout, verifyOtp } from "../services/auth.api.js";
import { errorMessage } from "../../../services/api.js";

/** Each action returns { ok, message } so pages can show the server's reason. */
export const useAuth = () => {
  const { user, setUser, Loading, setLoading } = useContext(AuthContext);
  const { setReports, setReport } = useContext(InterviewContext);

  const handelLogin = async ({ email, password }) => {
    setLoading(true);
    try {
      const data = await login(email, password);
      setUser(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: errorMessage(error, "Wrong email or password.") };
    } finally {
      setLoading(false);
    }
  };

  const handelRegister = async ({ username, email, password }) => {
    setLoading(true);
    try {
      const data = await register(username, email, password);
      return { ok: true, requiresOtp: data.requiresOtp, email: data.email };
    } catch (error) {
      return { ok: false, message: errorMessage(error, "That username or email may already be in use.") };
    } finally {
      setLoading(false);
    }
  };

  const handelVerifyOtp = async ({ email, otp }) => {
    setLoading(true);
    try {
      const data = await verifyOtp(email, otp);
      setUser(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, message: errorMessage(error, "That code is wrong or has expired.") };
    } finally {
      setLoading(false);
    }
  };

  const handelLogout = async () => {
    try {
      await logout();
    } catch {
      /* the token is cleared either way */
    } finally {
      setUser(null);
      setReport(null);
      setReports([]);
    }
  };

  return { user, Loading, handelLogin, handelRegister, handelVerifyOtp, handelLogout };
};
