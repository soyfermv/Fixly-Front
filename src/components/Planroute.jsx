import { Navigate } from "react-router-dom";

// Protege rutas que requieren sesión activa Y plan seleccionado
const PlanRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const fraccionamiento = JSON.parse(localStorage.getItem("fraccionamiento") || "{}");

  if (!token) return <Navigate to="/login" replace />;
  if (!fraccionamiento?.id_plan) return <Navigate to="/seleccionar-plan" replace />;

  return children;
};

export default PlanRoute;