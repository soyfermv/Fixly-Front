import documentos from "../../data/documentosLegales.json";

export default function DocumentoLegal({ tipo }) {
  const titulo = tipo === "terminos" ? "Términos y Condiciones" : "Aviso de Privacidad";

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10 text-gray-800">
      <article className="mx-auto max-w-4xl rounded-2xl bg-white p-6 shadow-sm sm:p-10">
        <p className="mb-2 font-semibold text-blue-700">Fixly</p>
        <h1 className="mb-6 text-3xl font-bold">{titulo}</h1>
        <div className="space-y-4 leading-relaxed break-words">
          {documentos[tipo].map((bloque, indice) => {
            if (bloque.type === "table") {
              return (
                <div key={indice} className="overflow-x-auto" role="region" aria-label={`Tabla de ${titulo}`} tabIndex={0}>
                  <table className="w-full border-collapse text-left text-sm">
                    <thead>
                      <tr>{bloque.rows[0].map((celda, columna) => (
                        <th key={columna} scope="col" className="border border-gray-300 bg-gray-100 p-3">{celda}</th>
                      ))}</tr>
                    </thead>
                    <tbody>{bloque.rows.slice(1).map((fila, filaIndice) => (
                      <tr key={filaIndice}>{fila.map((celda, columna) => (
                        <td key={columna} className="min-w-36 whitespace-pre-line border border-gray-300 p-3 align-top">{celda}</td>
                      ))}</tr>
                    ))}</tbody>
                  </table>
                </div>
              );
            }
            return bloque.type === "heading"
              ? <h2 key={indice} className="pt-4 text-xl font-semibold">{bloque.text}</h2>
              : <p key={indice} className="whitespace-pre-line">{bloque.text}</p>;
          })}
        </div>
      </article>
    </main>
  );
}
