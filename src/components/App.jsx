import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./AppLayout";

import ListadoUsuario from "./ViewsAdministracion/ListadoUsuario";
import Roles from "./ViewsAdministracion/Roles";
import Avisos from "./ViewsOperacion/Avisos";
import Bitacora from "./ViewsOperacion/Bitacora";
import ListadoPagos from "./ViewsFinanzas/ListadoPagos";
import Reportes from "./ViewsReportes/Reportes";
//import Residentes from "./ViewsFraccionamientos/Residentes";
//import Lotes from "./ViewsFraccionamientos/Lotes";
import Home from "../pages/Home/Home";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          {/* ADMINISTRACIÓN-el nombre que ponga en path es el que va en la parte del menu */}
          <Route path="home" element={< Home/>}/>
          <Route path="usuarios" element={<ListadoUsuario />} />
          <Route path="roles" element={<Roles />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="bitacora" element={<Bitacora />} />
          <Route path="pagos" element={<ListadoPagos />} />
          <Route path="reportes" element={<Reportes />} />

          {/* FRACCIONAMIENTOS 
          <Route path="residentes" element={<Residentes />} />
          <Route path="lotes" element={<Lotes />} />*/}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;