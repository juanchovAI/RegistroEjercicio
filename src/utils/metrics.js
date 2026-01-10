import { startOfWeek, formatYMD } from "./dates";

export function groupByWeek(registros) {
  const map = new Map();
  for (const r of registros) {
    const ws = startOfWeek(r.fecha);
    const key = formatYMD(ws);
    if (!map.has(key)) map.set(key, { weekStart: ws, registros: [] });
    map.get(key).registros.push(r);
  }

  // 🔥 DESC: semana más reciente primero
  return Array.from(map.entries())
    .map(([weekKey, val]) => ({ weekKey, ...val }))
    .sort((a, b) => b.weekStart - a.weekStart);
}

export function sumMetrics(registros) {
  let totalCalorias = 0;
  let totalTiempo = 0;

  for (const r of registros) {
    totalCalorias += Number(r.calorias || 0);
    totalTiempo += Number(r.tiempo || 0);
  }
 
  totalTiempo = (totalTiempo/0.60).toFixed(2)
  return { totalCalorias, totalTiempo };
}

export function weeklyMetrics(registros) {
  const grouped = groupByWeek(registros);

  return grouped.map((g) => {
    const sums = sumMetrics(g.registros);
    return {
      weekKey: g.weekKey,
      weekStart: g.weekStart,
      ...sums,
      sesiones: g.registros.length,
    };
  });
}
