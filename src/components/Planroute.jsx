import { Navigate } from "react-router-dom";

const PlanRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const usuario = JSON.parse(localStorage.getItem("usuario"));
  const fraccionamiento = JSON.parse(localStorage.getItem("fraccionamiento") || "{}");

  if (!token) return <Navigate to="/login" replace />;
  if (usuario?.id_rol !== 1) return <Navigate to="/login" replace />;
  if (!fraccionamiento?.id_plan) return <Navigate to="/seleccionar-plan" replace />;

  return children;
};

export default PlanRoute;