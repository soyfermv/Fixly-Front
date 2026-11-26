import React, { useEffect, useState } from 'react';

const MetabaseDashboard = () => {
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Petición a la API de Laravel
    fetch('http://localhost:8000/api/metabase-token') // Ajusta el puerto/URL según tu backend
      .then((res) => res.json())
      .then((data) => {
        setToken(data.token);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error al obtener el token de Metabase:', err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-4 text-gray-500">Cargando dashboard...</div>;
  if (!token) return <div className="p-4 text-red-500">No se pudo cargar el dashboard.</div>;

  return (
    <div className="w-full h-full min-h-[700px]">
      <metabase-dashboard
        token={token}
        with-title="true"
        with-downloads="true"
      ></metabase-dashboard>
    </div>
  );
};

export default MetabaseDashboard;