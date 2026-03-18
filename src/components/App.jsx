import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./AppLayout";

import ListadoUsuario from "./ViewsAdministracion/ListadoUsuario";
import Roles from "./ViewsAdministracion/Roles";
import Avisos from "./ViewsOperacion/Avisos";
import Bitacora from "./ViewsOperacion/Bitacora";
import ListadoPagos from "./ViewsFinanzas/ListadoPagos";
import Reportes from "./ViewsReportes/Reportes";
import Home from "../pages/Home/Home";
import SeguimientoReporte from "./ViewsReportes/SeguimientoReporte";
import ListadoStatus from "./ViewsAdministracion/ListadoStatus";
import AccionesPago from "./ViewsAdministracion/AccionesPago";
import ConceptoPagos from "./ViewsFinanzas/Concepto_pago";
import ListadoResidentes from "./ViewsFraccionamiento/ListadoResidentes";
import ListadoLotes from "./ViewsFraccionamiento/ListadoLotes";
import Login from "./Login/Login";
import Registro from "./Login/Registro";
import ListadoPermisos from "./ViewsAdministracion/ListadoPermisos";
import CargoPago from "./ViewsFinanzas/CargoPago";
import Fraccionamiento from "./ViewsFraccionamiento/FormularioFraccionamiento";
import VerificarCorreo from "./Login/VerificarCorreo";
import CorreoVerificado from "./Login/CorreoVerificado";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route path="/verificar-correo" element={<VerificarCorreo />} />
        <Route path="/correo-verificado" element={<CorreoVerificado />} />
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<Home />} />
          <Route path="usuarios" element={<ListadoUsuario />} />
          <Route path="roles" element={<Roles />} />
          <Route path="permisos" element={<ListadoPermisos />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="bitacora" element={<Bitacora />} />
          <Route path="pagos" element={<ListadoPagos />} />
          <Route path="concepto/pagos" element={<ConceptoPagos />} />
          <Route path="cargo/pago" element={<CargoPago />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="status" element={<ListadoStatus />} />
          <Route path="acciones" element={<AccionesPago />} />
          <Route path="fraccionamiento" element={<Fraccionamiento />} />
          <Route path="reportes/seguimiento" element={<SeguimientoReporte />} />
          <Route path="residentes" element={<ListadoResidentes />} />
          <Route path="lotes" element={<ListadoLotes />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;