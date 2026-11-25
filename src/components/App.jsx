import { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AppLayout from "./AppLayout";
import PrivateRoute from "./PrivateRoute";
import PlanRoute from "./Planroute";
import ReloadPrompt from '../ReloadPrompt';
import OfflineNotice from './OfflineNotice';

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
import { playSaveSound } from "../Utils/sounds";

// Residente
import ResidenteLayout from "./Residente/ResidenteLayout";
import HomeResidente from "./Residente/View/HomeResidente";
import ReportesResidente from "./Residente/View/Reportes/ReportesResidente";
import AvisosResidente from "./Residente/View/AvisosResidente";
import PagosResidente from "./Residente/View/Pagos/PagosResidente";
import PerfilResidente from "./Residente/View/Perfil/PerfilResidente";
import SeguimientoReporteResidente from "./Residente/View/Reportes/SeguimientoReporteResidente";

// ── Componente para redirigir la raíz (/) según el rol activo ──
const RootRedirect = () => {
  const token = localStorage.getItem("token");
  const usuarioGuardado = localStorage.getItem("usuario");

  if (!token || !usuarioGuardado) {
    return <Navigate to="/login" replace />;
  }

  try {
    const usuario = JSON.parse(usuarioGuardado);
    if (usuario?.id_rol === 2) {
      return <Navigate to="/residente/home" replace />;
    }
    if (usuario?.id_rol === 1) {
      return <Navigate to="/home" replace />;
    }
  } catch {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to="/login" replace />;
};

function App() {
  useEffect(() => {
    const handleSaveClick = (event) => {
      const button = event.target.closest('button, [role="button"], input[type="submit"]');
      if (!button || button.disabled || button.closest('[data-no-save-sound]')) return;
      const label = (button.innerText || button.value || button.getAttribute('aria-label') || '').trim();
      if (/\b(guardar|save)\b/i.test(label)) playSaveSound();
    };

    document.addEventListener('click', handleSaveClick, true);
    return () => document.removeEventListener('click', handleSaveClick, true);
  }, []);

  return (
    <BrowserRouter>
      <Routes>

        {/* ── Redirección inteligente de la raíz / ──────────────────── */}
        <Route path="/" element={<RootRedirect />} />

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
        <Route path="/admin" element={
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

        {/* Mantener compatibilidad con las rutas directas de admin (/home, /usuarios, etc.) */}
        <Route element={
          <PlanRoute soloRol={1}>
            <AppLayout />
          </PlanRoute>
        }>
          <Route path="/home" element={<Home />} />
          <Route path="/usuarios" element={<ListadoUsuario />} />
          <Route path="/roles" element={<Roles />} />
          <Route path="/permisos" element={<ListadoPermisos />} />
          <Route path="/avisos" element={<Avisos />} />
          <Route path="/bitacora" element={<Bitacora />} />
          <Route path="/pagos" element={<ListadoPagos />} />
          <Route path="/concepto/pagos" element={<ConceptoPagos />} />
          <Route path="/cargo/pago" element={<CargoPago />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/reportes/seguimiento/:id" element={<SeguimientoReporte />} />
          <Route path="/status" element={<ListadoStatus />} />
          <Route path="/acciones" element={<AccionesPago />} />
          <Route path="/fraccionamiento" element={<Fraccionamiento />} />
          <Route path="/residentes" element={<ListadoResidentes />} />
          <Route path="/lotes" element={<ListadoLotes />} />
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
          <Route path="avisos" element={<AvisosResidente />} />
          <Route path="perfil" element={<PerfilResidente />} />
          <Route path="reportes/:id" element={<SeguimientoReporteResidente />} />
        </Route>

        {/* ── Ruta desconocida → login ──────────────────────────────── */}
        <Route path="*" element={<Navigate to="/login" replace />} />

      </Routes>
      <ReloadPrompt/>
      <OfflineNotice />
    </BrowserRouter>
  );
}

export default App;
