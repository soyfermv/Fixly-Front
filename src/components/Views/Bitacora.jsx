import React, { useState } from 'react';
import { BITACORA_DATA } from '../../data/mockData';

const Bitacora = () => {
  const [logs] = useState(BITACORA_DATA);

  return (
    <div className="container-fluid p-0">
      {/* Título y Botón de Descarga */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-dark m-0">Bitacora</h2>
        <button className="btn btn-primary rounded-pill px-4" style={{ backgroundColor: '#1d3557', border: 'none' }}>
          Descargar <i className="bi bi-download ms-2"></i>
        </button>
      </div>

      {/* Contenedor de la Tabla */}
      <div className="bg-white rounded-5 p-5 shadow-sm">
        <div className="table-responsive">
          <table className="table table-borderless align-middle text-center">
            <thead>
              <tr className="text-secondary border-bottom">
                <th className="pb-4 fw-medium">Nombre</th>
                <th className="pb-4 fw-medium">Accion</th>
                <th className="pb-4 fw-medium">Fecha</th>
              </tr>
            </thead>
            <tbody className="text-dark">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-4 fw-semibold text-start ps-5">{log.nombre}</td>
                  <td className="py-4 text-secondary">{log.accion}</td>
                  <td className="py-4">
                    <span 
                      className="px-4 py-2 rounded-pill fw-bold" 
                      style={{ backgroundColor: '#f3e5f5', color: '#7b1fa2', fontSize: '0.85rem' }}
                    >
                      {log.fecha}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Paginación (Estática por ahora) */}
        <div className="d-flex justify-content-center mt-5 gap-2">
          <button className="btn btn-success btn-sm rounded-3 px-3">1</button>
          <button className="btn btn-light btn-sm rounded-3 px-3 text-secondary">2</button>
          <button className="btn btn-light btn-sm rounded-3 px-3 text-secondary">3</button>
          <span className="align-self-end mx-1 text-secondary">...</span>
          <button className="btn btn-light btn-sm rounded-3 px-3 text-secondary">67</button>
          <button className="btn btn-light btn-sm rounded-3 px-3 text-secondary">68</button>
        </div>
      </div>
    </div>
  );
};

export default Bitacora;