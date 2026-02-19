import React, { useState } from 'react';
import { AVISOS_DATA } from '../../data/mockData';

const Avisos = () => {
  const [avisos] = useState(AVISOS_DATA);

  return (
    <div className="container-fluid p-0">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold text-dark m-0">AVISOS</h2>
        <button className="btn btn-primary rounded-pill px-4" style={{ backgroundColor: '#1d3557', border: 'none' }}>
          Agregar aviso <i className="bi bi-bell-fill ms-2"></i>
        </button>
      </div>

      <div className="bg-white rounded-4 p-4 shadow-sm">
        <div className="d-flex gap-3 mb-4">
          <select className="form-select border-0 bg-light" style={{ width: '120px' }}>
            <option>Todos</option>
          </select>
          <div className="input-group">
            <input type="text" className="form-control border-0 bg-light" placeholder="Buscar..." />
            <span className="input-group-text border-0 bg-light"><i className="bi bi-search"></i></span>
          </div>
        </div>

        <div className="row g-4">
          {avisos.map(aviso => (
            <div key={aviso.id} className="col-md-6">
              <div className={`p-4 rounded-4 h-100 shadow-sm border-0 ${aviso.color}`} style={{ border: '1px solid rgba(0,0,0,0.05)' }}>
                <div className="d-flex justify-content-between">
                  <div className="d-flex align-items-center gap-2">
                    <span className="badge rounded-circle bg-primary p-1" style={{ width: '20px', height: '20px' }}>i</span>
                    <h5 className="fw-bold m-0">{aviso.titulo}</h5>
                  </div>
                  <small className="text-muted">{aviso.fecha}</small>
                </div>
                <p className="text-secondary mt-3 mb-0">{aviso.detalle}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Avisos;