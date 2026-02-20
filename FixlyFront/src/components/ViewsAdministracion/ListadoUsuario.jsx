const ListadoUsuario = () => {
  return (
    <div className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-700">
          Listado de Usuarios
        </h1>

        <button className="bg-[#7A4F2C] text-white px-4 py-2 rounded-lg shadow hover:opacity-90 transition">
          + Nuevo Usuario
        </button>
      </div>

      {/* CARD TABLA */}
      <div className="bg-white rounded-2xl shadow-md overflow-hidden">

        {/* BUSCADOR */}
        <div className="p-4 border-b flex flex-col sm:flex-row sm:justify-between gap-3">
          <input
            type="text"
            placeholder="Buscar usuario..."
            className="border rounded-lg px-3 py-2 w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#7A4F2C]"
          />

          <select className="border rounded-lg px-3 py-2 w-full sm:w-48 focus:outline-none">
            <option>Todos</option>
            <option>Activo</option>
            <option>Inactivo</option>
          </select>
        </div>

        {/* TABLA */}
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-gray-600">
            <thead className="bg-gray-100 text-gray-700 uppercase text-xs">
              <tr>
                <th className="px-6 py-3 text-left">Nombre</th>
                <th className="px-6 py-3 text-left">Correo</th>
                <th className="px-6 py-3 text-left">Rol</th>
                <th className="px-6 py-3 text-left">Estado</th>
                <th className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              <tr className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 font-medium text-gray-800">
                  Laura Pech
                </td>
                <td className="px-6 py-4">laura@email.com</td>
                <td className="px-6 py-4">Admin</td>
                <td className="px-6 py-4">
                  <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                    Activo
                  </span>
                </td>
                <td className="px-6 py-4 text-center space-x-2">
                  <button className="text-blue-600 hover:underline">
                    Editar
                  </button>
                  <button className="text-red-600 hover:underline">
                    Eliminar
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
};

export default ListadoUsuario;