import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from "recharts";

/**
 * MODOS:
 * - "FIXED": color fijo por participante (estable por id o nombre)
 * - "GRADIENT": cada participante con un gradiente
 */
const MODE = "FIXED"; // cambia a "GRADIENT" si quieres degradados

// Resaltar el top 1 (más sesiones) con un color especial
const HIGHLIGHT_TOP1 = true;
const TOP1_COLOR = "#FFD54F"; // dorado

// Paletas base
const SOLID_COLORS = [
  "#4CAF50",
  "#2196F3",
  "#FF9800",
  "#E91E63",
  "#9C27B0",
  "#00BCD4",
  "#FFC107",
  "#795548",
  "#8BC34A",
  "#3F51B5",
];

const GRADIENTS = [
  ["#42A5F5", "#1E88E5"],
  ["#66BB6A", "#43A047"],
  ["#FFA726", "#FB8C00"],
  ["#EC407A", "#D81B60"],
  ["#AB47BC", "#8E24AA"],
  ["#26C6DA", "#00ACC1"],
  ["#FFCA28", "#F9A825"],
  ["#8D6E63", "#6D4C41"],
  ["#9CCC65", "#7CB342"],
  ["#5C6BC0", "#3949AB"],
];

/**
 * Hash estable para asignar colores fijos por participante.
 * Usa id si existe, si no nombre.
 */
function hashString(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0; // 32-bit
  }
  return Math.abs(h);
}

function getStableIndexForParticipant(d) {
  const key = String(d?.id || d?.name || "");
  return hashString(key);
}

function formatTooltip(value, name) {
  if (name === "sesiones") return [value, "Sesiones"];
  return [value, name];
}

export default function SessionsBarChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="card">
        <h3 style={{ marginTop: 0 }}>Sesiones por participante</h3>
        <div className="muted">Aún no hay datos para graficar</div>
      </div>
    );
  }

  // Asumimos que data ya viene ordenada desc por sesiones (como lo haces en Home)
  // Pero lo hacemos seguro aquí también:
  const sorted = [...data].sort((a, b) => b.sesiones - a.sesiones);
  const top1Id = sorted[0]?.id;

  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>Sesiones por participante</h3>

      <div style={{ width: "100%", height: 320 }}>
        <ResponsiveContainer>
          <BarChart
            data={sorted}
            margin={{ top: 10, right: 10, left: 0, bottom: 30 }}
          >
            {/* Definimos gradients reutilizables (si MODE="GRADIENT") */}
            <defs>
              {sorted.map((d, idx) => {
                const stable = getStableIndexForParticipant(d);
                const g = GRADIENTS[stable % GRADIENTS.length];
                const gradId = `grad-${stable}-${idx}`;
                const isTop1 = HIGHLIGHT_TOP1 && d.id === top1Id;

                // Si top1 highlight está activo, mantenemos sólido dorado para top1
                if (isTop1) return null;

                return (
                  <linearGradient
                    key={gradId}
                    id={gradId}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor={g[0]} stopOpacity={1} />
                    <stop offset="100%" stopColor={g[1]} stopOpacity={1} />
                  </linearGradient>
                );
              })}
            </defs>

            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="name"
              interval={0}
              angle={-20}
              textAnchor="end"
              height={60}
            />
            <YAxis allowDecimals={false} />
            <Tooltip formatter={formatTooltip} />

            <Bar dataKey="sesiones">
              {sorted.map((d, idx) => {
                const isTop1 = HIGHLIGHT_TOP1 && d.id === top1Id;

                // TOP 1: color especial (gana sobre FIXED/GRADIENT)
                if (isTop1) {
                  return <Cell key={`cell-${idx}`} fill={TOP1_COLOR} />;
                }

                // FIXED: color sólido estable por participante
                if (MODE === "FIXED") {
                  const stable = getStableIndexForParticipant(d);
                  const color = SOLID_COLORS[stable % SOLID_COLORS.length];
                  return <Cell key={`cell-${idx}`} fill={color} />;
                }

                // GRADIENT: gradiente estable por participante
                const stable = getStableIndexForParticipant(d);
                const gradId = `grad-${stable}-${idx}`;
                return <Cell key={`cell-${idx}`} fill={`url(#${gradId})`} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
