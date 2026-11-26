import { useEffect, useState } from "react";
import { BadgeCheck, BriefcaseBusiness, ChevronLeft, ChevronRight, MapPin, RefreshCw, Star, UserRound, UsersRound } from "lucide-react";
import api from "../../services/Api";
import CargaReportes from "./CargarReportes";

function FotoProfesional({ nombre, foto }) {
  const [fallo, setFallo] = useState(false);
  return (
    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-blue-50 text-[#1632A6]">
      {foto && !fallo ? (
        <img src={foto} alt={nombre} loading="lazy" referrerPolicy="no-referrer"
          onError={() => setFallo(true)} className="h-full w-full object-cover" />
      ) : <UserRound size={28} aria-hidden="true" />}
    </div>
  );
}

export default function Profesionales() {
  const [pagina, setPagina] = useState(1);
  const [revision, setRevision] = useState(0);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState({ data: [], meta: { current_page: 1, last_page: 1, total: 0 } });

  useEffect(() => {
    const controller = new AbortController();
    // La clave de Fixit se utiliza únicamente en Laravel; aquí viaja la sesión de Fixly.
    api.get("/profesionales", { params: { page: pagina }, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) setResultado(data);
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          setError(err.response?.data?.message || "No se pudo cargar el listado de profesionales. Intenta de nuevo.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });
    return () => controller.abort();
  }, [pagina, revision]);

  const actualizar = (nuevaPagina = pagina) => {
    setError("");
    setCargando(true);
    if (nuevaPagina === pagina) setRevision(valor => valor + 1);
    else setPagina(nuevaPagina);
  };

  return (
    <section aria-labelledby="profesionales-titulo" aria-busy={cargando}
      className="py-2">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="rounded-2xl bg-blue-50 p-3 text-[#1632A6]"><UsersRound size={24} aria-hidden="true" /></div>
          <div>
            <h2 id="profesionales-titulo" className="text-xl font-bold text-slate-800 md:text-2xl">Profesionales de reparación</h2>
            <p className="mt-1 text-sm text-slate-500">Conoce los perfiles de profesionales de Fixit.</p>
          </div>
        </div>
        <button type="button" onClick={() => actualizar()} disabled={cargando}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50">
          <RefreshCw size={16} aria-hidden="true" />Actualizar listado
        </button>
      </div>

      {cargando ? (
        <CargaReportes mensaje="Cargando profesionales…" />
      ) : error ? (
        <div role="alert" className="rounded-2xl border border-amber-100 bg-amber-50 p-6 text-sm text-amber-900">
          <p>{error}</p>
          <button type="button" onClick={() => actualizar()}
            className="mt-3 rounded-lg border border-amber-300 px-4 py-2 font-semibold hover:bg-amber-100">Reintentar</button>
        </div>
      ) : resultado.data.length === 0 ? (
        <p role="status" className="rounded-2xl bg-slate-50 px-6 py-12 text-center text-sm text-slate-500">
          No hay profesionales para mostrar en esta página.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {resultado.data.map(profesional => {
            const ubicacion = [profesional.city, profesional.state].filter(Boolean).join(", ");
            const experiencia = profesional.experience_years;
            const calificacion = profesional.average_rating;
            return (
              <article key={profesional.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5">
                <div className="flex items-start gap-4">
                  <FotoProfesional key={profesional.profile_photo_url || profesional.id}
                    nombre={profesional.name} foto={profesional.profile_photo_url} />
                  <div className="min-w-0">
                    <h3 className="break-words font-bold text-slate-800">{profesional.name}</h3>
                    {profesional.verified && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                        <BadgeCheck size={14} aria-hidden="true" />Verificado en Fixit
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-4 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">
                  {profesional.description || "Este profesional aún no ha agregado una descripción."}
                </p>
                <div className="mt-auto space-y-2 pt-5 text-sm text-slate-500">
                  <p className="flex items-center gap-2"><BriefcaseBusiness size={16} className="shrink-0" aria-hidden="true" />
                    {experiencia > 0 ? `${experiencia} ${experiencia === 1 ? "año" : "años"} de experiencia` : "Experiencia no indicada"}
                  </p>
                  <p className="flex items-center gap-2"><Star size={16} className="shrink-0 text-amber-500" aria-hidden="true" />
                    {calificacion > 0 ? `${Number(calificacion).toLocaleString("es-MX", { maximumFractionDigits: 1 })} / 5` : "Sin calificación"}
                  </p>
                  <p className="flex items-center gap-2"><MapPin size={16} className="shrink-0" aria-hidden="true" />{ubicacion || "Ubicación no indicada"}</p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!cargando && !error && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 text-sm text-slate-500">
          <p>{resultado.meta.total} {resultado.meta.total === 1 ? "profesional" : "profesionales"} · Página {resultado.meta.current_page} de {resultado.meta.last_page}</p>
          {resultado.meta.last_page > 1 && (
            <nav aria-label="Páginas de profesionales" className="flex gap-2">
              <button type="button" onClick={() => actualizar(pagina - 1)} disabled={pagina <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-40">
                <ChevronLeft size={16} aria-hidden="true" />Anterior
              </button>
              <button type="button" onClick={() => actualizar(pagina + 1)} disabled={pagina >= resultado.meta.last_page}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-40">
                Siguiente<ChevronRight size={16} aria-hidden="true" />
              </button>
            </nav>
          )}
        </div>
      )}
    </section>
  );
}
