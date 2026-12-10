import { Navigate } from "react-router";
import { useAuth } from "../hooks/use.auth";
import Spinner from "../../../components/Spinner";

const Protected = ({ children }) => {
  const { Loading, user } = useAuth();
  if (Loading) return <Spinner screen label="Loading your account" />;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

export default Protected;
