import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./AppLayout";
import PrivateRoute from "./PrivateRoute";
import PlanRoute from "./Planroute";
import ReloadPrompt from '../ReloadPrompt';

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
import DocumentoLegal from "./Login/DocumentoLegal";
import ListadoPermisos from "./ViewsAdministracion/ListadoPermisos";
import CargoPago from "./ViewsFinanzas/CargoPago";
import Fraccionamiento from "./ViewsFraccionamiento/FormularioFraccionamiento";
import VerificarCorreo from "./Login/VerificarCorreo";
import CorreoVerificado from "./Login/CorreoVerificado";
import SeleccionarPlan from "./ViewPlanes/SeleccionarPlan";
import PagoSuscripcion from "./ViewPlanes/PagoSuscripcion";

// Residente
import ResidenteLayout from "./Residente/ResidenteLayout";
import HomeResidente from "./Residente/View/HomeResidente";
import ReportesResidente from "./Residente/View/Reportes/ReportesResidente";
import PagosResidente from "./Residente/View/Pagos/PagosResidente";
import PerfilResidente from "./Residente/View/Perfil/PerfilResidente";
import SeguimientoReporteResidente from "./Residente/View/Reportes/SeguimientoReporteResidente";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ── Rutas públicas (sin sesión) ──────────────────────────── */}
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/terminos-y-condiciones" element={<DocumentoLegal tipo="terminos" />} />
        <Route path="/aviso-de-privacidad" element={<DocumentoLegal tipo="privacidad" />} />
        <Route path="/verificar-correo" element={<VerificarCorreo />} />
        <Route path="/correo-verificado" element={<CorreoVerificado />} />

        {/* ── Rutas con sesión pero sin plan obligatorio ───────────── */}
        <Route path="/seleccionar-plan" element={
          <PrivateRoute soloRol={1}>
            <SeleccionarPlan />
          </PrivateRoute>
        } />
        <Route path="/pago-suscripcion" element={
          <PrivateRoute soloRol={1}>
            <PagoSuscripcion />
          </PrivateRoute>
        } />

        {/* ── Rutas ADMIN (sesión + plan activo) ───────────────────── */}
        <Route path="/" element={
          <PlanRoute soloRol={1}>
            <AppLayout />
          </PlanRoute>
        }>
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
          <Route path="reportes/seguimiento/:id" element={<SeguimientoReporte />} />
          <Route path="status" element={<ListadoStatus />} />
          <Route path="acciones" element={<AccionesPago />} />
          <Route path="fraccionamiento" element={<Fraccionamiento />} />
          <Route path="residentes" element={<ListadoResidentes />} />
          <Route path="lotes" element={<ListadoLotes />} />
        </Route>

        {/* ── Rutas RESIDENTE (solo sesión) ─────────────────────────── */}
        <Route path="/residente" element={
          <PrivateRoute soloRol={2}>
            <ResidenteLayout />
          </PrivateRoute>
        }>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<HomeResidente />} />
          <Route path="reportes" element={<ReportesResidente />} />
          <Route path="pagos" element={<PagosResidente />} />
          <Route path="perfil" element={<PerfilResidente />} />
          <Route path="reportes/:id" element={<SeguimientoReporteResidente />} />        </Route>

        {/* ── Ruta desconocida → login ──────────────────────────────── */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
      <ReloadPrompt/>
    </BrowserRouter>
  );
}

export default App;
