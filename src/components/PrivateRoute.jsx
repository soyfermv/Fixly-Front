import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children, soloRol }) => {
  const token = localStorage.getItem("token");
  const usuario = JSON.parse(localStorage.getItem("usuario"));

  if (!token) return <Navigate to="/login" replace />;

  if (soloRol && usuario?.id_rol !== soloRol) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default PrivateRoute;