import { useEffect, useMemo, useState } from "react";
import {
  getParticipantes,
  getRegistros,
  normalizeRegistro,
  getUltimoAcomulado,
  normalizeAcomulado,
} from "../api/contentful";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";
import StatCard from "../components/StatCard";
import { formatMinutesToHM, sumMetrics, weeklyMetrics } from "../utils/metrics";
import { formatWeekLabel } from "../utils/dates";
import SessionsBarChart from "../components/SessionsBarChart";


const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);


export default function Home() {
  const [registros, setRegistros] = useState(null);
  const [participantes, setParticipantes] = useState(null);
  const [acomulado, setAcomulado] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const [ps, rs, ultimoAc] = await Promise.all([
          getParticipantes(),
          getRegistros(),
          getUltimoAcomulado(), // 👈 último registro del content model
        ]);

        if (!alive) return;

        setParticipantes(ps);
        setRegistros(rs.map(normalizeRegistro));
        setAcomulado(normalizeAcomulado(ultimoAc));
      } catch (e) {
        setError(e);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const totals = useMemo(() => (registros ? sumMetrics(registros) : null), [registros]);
  const weekly = useMemo(() => (registros ? weeklyMetrics(registros) : []), [registros]);

  const chartData = useMemo(() => {
  if (!registros || !participantes) return [];

  // id -> nombre
  const nameById = new Map(
    participantes.map((p) => [p.sys.id, p.fields?.nombre ?? "Sin nombre"])
  );

  // contar sesiones por participanteId
  const counts = new Map();
  for (const r of registros) {
    const pid = r.participanteId;
    if (!pid) continue;
    counts.set(pid, (counts.get(pid) ?? 0) + 1);
  }

  // dataset
  const data = Array.from(counts.entries()).map(([pid, sesiones]) => ({
    id: pid,
    name: nameById.get(pid) ?? "Desconocido",
    sesiones,
  }));

  // ordenar desc (más sesiones primero)
  data.sort((a, b) => b.sesiones - a.sesiones);

  return data;
}, [registros, participantes]);


  if (error) return <ErrorState details={error.message || error} />;
  if (!registros || !participantes || !acomulado) return <Loading />;

  return (
    <div className="stack">
      <h1>Progreso global</h1>

      <div className="grid">
        <StatCard title="Calorías totales" value={totals.totalCalorias} />
        <StatCard
          title="Tiempo total"
          value={ formatMinutesToHM(totals.totalTiempo)}
          subtitle="(Horas)"
        />
        <StatCard title="Sesiones" value={registros.length} />

        {/* 👇 reemplaza "Participantes" por el último acomulado */}
        <div className="card cardSuccess">
          <div className="cardDangerTitle">Acumulado</div>
          <div className="cardDangerValue">{formatCOP(acomulado.acomuladoActual)}</div>

        </div>
      </div>

      <SessionsBarChart data={chartData} />

      <div className="card">
        <h3 style={{ marginTop: 0 }}>Semana a semana</h3>
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Semana</th>
                <th>Sesiones</th>
                <th>Calorías</th>
                <th>Tiempo</th>
              </tr>
            </thead>

            <tbody>
              {weekly.map((w) => (
                <tr key={w.weekKey}>
                  <td data-label="Semana">{formatWeekLabel(w.weekStart)}</td>
                  <td data-label="Sesiones">{w.sesiones}</td>
                  <td data-label="Calorías">{w.totalCalorias}</td>
                  <td data-label="Tiempo">{ formatMinutesToHM(w.totalTiempo)}</td>
                </tr>
              ))}

              {weekly.length === 0 ? (
                <tr>
                  <td colSpan="4" className="muted">
                    Aún no hay registros
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
