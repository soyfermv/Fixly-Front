import AppLayout from "../AppLayout";
import Avisos from './Avisos';
import Bitacora from './Bitacora';

function App() {
  return (
    <AppLayout titulo="Avisos">
      {/* <h3>Contenido aquí</h3> */}
      <Avisos />
    </AppLayout>
  );
}

export default App;
