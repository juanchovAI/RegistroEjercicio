import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  getParticipantes,
  getRegistros,
  normalizeParticipante,
  normalizeRegistro,
} from "../api/contentful";
import Loading from "../components/Loading";
import ErrorState from "../components/ErrorState";
import StatCard from "../components/StatCard";
import RecordsTable from "../components/RecordsTable";
import { formatMinutesToHM, sumMetrics, weeklyMetrics } from "../utils/metrics";
import { formatWeekLabel } from "../utils/dates";

const formatCOP = (value) =>
  new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);


export default function Participant() {
  const { id } = useParams();
  const [participante, setParticipante] = useState(null);
  const [registros, setRegistros] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const [ps, rs] = await Promise.all([
          getParticipantes(),
          getRegistros({ participanteId: id }),
        ]);

        if (!alive) return;

        const pEntry = ps.find((x) => x.sys.id === id) || null;
        setParticipante(pEntry ? normalizeParticipante(pEntry) : null);
        setRegistros(rs.map(normalizeRegistro));
      } catch (e) {
        setError(e);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  const totals = useMemo(() => (registros ? sumMetrics(registros) : null), [registros]);
  const weekly = useMemo(() => (registros ? weeklyMetrics(registros) : []), [registros]);

  if (error) return <ErrorState details={error.message || error} />;
  if (!registros) return <Loading label="Cargando participante..." />;

  const nombre = participante?.nombre ?? "Participante";
  const deuda = participante?.deuda ?? 0;

  return (
    <div className="stack">
      <div className="headerRow">
        <div className="avatarBig">
          {participante?.fotoUrl ? (
            <img src={participante.fotoUrl} alt={nombre} />
          ) : (
            <span>👤</span>
          )}
        </div>

        <div>
          <h1 style={{ margin: 0 }}>{nombre}</h1>
          <div className="muted">Resumen del progreso</div>
        </div>
      </div>

      {/* Métricas + nueva card roja de deuda */}
      <div className="grid">
        <StatCard title="Calorías" value={totals.totalCalorias} />
        <StatCard title="Tiempo" value={formatMinutesToHM(totals.totalTiempo)} />
        <StatCard title="Sesiones" value={registros.length} />

        {/* 👇 NUEVA CARD */}
       <div className={`card ${deuda > 0 ? "cardDanger" : "cardSuccess"}`}>
  <div className="cardDangerTitle">
    {deuda > 0 ? "Deuda" : "Deuda saldada"}
  </div>

  <div className="cardDangerValue">
    {formatCOP(deuda)}
  </div>

  <div className="cardDangerSub">
    {deuda > 0 ? "pendiente" : "al día"}
  </div>
</div>

      </div>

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
                  <td data-label="Tiempo">{formatMinutesToHM(w.totalTiempo)}</td>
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

      <RecordsTable registros={registros} />
    </div>
  );
}
