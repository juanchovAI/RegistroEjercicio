import { useMemo } from "react";
import { formatDateHuman } from "../utils/dates";
import { formatMinutesToHM } from "../utils/metrics";

export default function RecordsTable({ registros }) {
  const sorted = useMemo(() => {
    return [...registros].sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
  }, [registros]);

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Registros</h3>

      <div style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Calorías</th>
              <th>Tiempo</th>
            </tr>
          </thead>

          <tbody>
            {sorted.map((r) => (
              <tr key={r.id}>
                <td data-label="Fecha">{formatDateHuman(r.fecha)}</td>
                <td data-label="Calorías">{r.calorias}</td>
                <td data-label="Tiempo">{formatMinutesToHM(r.tiempo)}</td>
              </tr>
            ))}

            {sorted.length === 0 ? (
              <tr>
                <td colSpan="3" className="muted">
                  Sin registros todavía
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
