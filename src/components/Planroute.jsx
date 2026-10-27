import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { usePlan } from '../context/usePlan';
import { getSuscripcion } from '../services/suscripcion';

const PlanRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  const { inicializarPlan } = usePlan();
  const [estado, setEstado] = useState(null);
  const [error, setError] = useState('');
  const rol = Number(usuario?.id_rol);

  useEffect(() => {
    if (!token || rol !== 1) return;
    let activo = true;
    const consultar = () => getSuscripcion().then(({ data }) => {
      if (!activo) return;
      inicializarPlan(data.plan);
      localStorage.setItem('fraccionamiento', JSON.stringify(data.fraccionamiento));
      setEstado(data);
      setError('');
    }).catch((err) => {
      if (activo) setError(err.response?.data?.message || 'No se pudo conectar con el servidor para verificar tu plan.');
    });
    consultar();
    const timer = setInterval(consultar, 60000);
    return () => { activo = false; clearInterval(timer); };
  }, [token, rol, inicializarPlan]);

  if (!token || rol !== 1) return <Navigate to="/login" replace />;
  if (error) return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      <div role="alert" className="w-full max-w-md rounded-[2rem] border border-gray-100 bg-white p-8 text-center shadow-xl">
        <h1 className="mb-3 text-xl font-bold text-gray-800">No pudimos verificar tu plan</h1>
        <p className="mb-6 text-sm leading-relaxed text-gray-500">{error}</p>
        <button className="w-full rounded-2xl bg-[#1632A6] py-3 font-bold text-white hover:bg-[#1e40af]" onClick={() => window.location.reload()}>Reintentar</button>
      </div>
    </div>
  );
  if (!estado) return (
    <div className="flex min-h-screen bg-gray-100" role="status" aria-label="Cargando panel">
      <span className="sr-only">Cargando panel...</span>
      <div aria-hidden="true" className="hidden w-20 shrink-0 bg-[#403E3D] lg:flex flex-col items-center gap-8 py-8">
        <div className="h-8 w-8 rounded-lg bg-white/20" />
        {[0, 1, 2, 3, 4].map(item => (
          <div key={item} className="h-7 w-7 rounded-lg bg-white/10" />
        ))}
      </div>
      <div aria-hidden="true" className="min-w-0 flex-1">
        <div className="flex h-16 items-center justify-between bg-white px-4 shadow-sm md:h-20 md:px-8">
          <div className="h-4 w-32 rounded bg-gray-200" />
          <div className="h-10 w-10 rounded-full bg-gray-200" />
        </div>
        <div className="space-y-6 p-6 md:p-8 motion-safe:animate-pulse">
          <div className="h-7 w-40 rounded bg-gray-200" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map(item => (
              <div key={item} className="h-28 rounded-2xl border border-gray-200 bg-white" />
            ))}
          </div>
          <div className="h-64 rounded-2xl border border-gray-200 bg-white" />
        </div>
      </div>
    </div>
  );
  if (!estado.plan) return <Navigate to="/seleccionar-plan" replace />;
  return children;
};

export default PlanRoute;
