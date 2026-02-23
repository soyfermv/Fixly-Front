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

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<Home />} />
          <Route path="usuarios" element={<ListadoUsuario />} />
          <Route path="roles" element={<Roles />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="bitacora" element={<Bitacora />} />
          <Route path="pagos" element={<ListadoPagos />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="reportes/seguimiento" element={<SeguimientoReporte />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;