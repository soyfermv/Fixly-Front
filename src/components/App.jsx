import { BrowserRouter, Routes, Route } from "react-router-dom";
import AppLayout from "./AppLayout";

import ListadoUsuario from "./ViewsAdministracion/ListadoUsuario";
import Roles from "./ViewsAdministracion/Roles";
import Avisos from "./ViewsAdministracion/Avisos";
import Bitacora from "./ViewsAdministracion/Bitacora";

//import Residentes from "./ViewsFraccionamientos/Residentes";
//import Lotes from "./ViewsFraccionamientos/Lotes";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          {/* ADMINISTRACIÓN-el nombre que ponga en path es el que va en la parte del menu */}
          
          <Route path="usuarios" element={<ListadoUsuario />} />
          <Route path="roles" element={<Roles />} />
          <Route path="avisos" element={<Avisos />} />
          <Route path="bitacora" element={<Bitacora />} />


          {/* FRACCIONAMIENTOS 
          <Route path="residentes" element={<Residentes />} />
          <Route path="lotes" element={<Lotes />} />*/}
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;