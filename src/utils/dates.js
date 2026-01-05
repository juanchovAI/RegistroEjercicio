export function startOfWeek(date) {
  // Lunes como inicio de semana
  const d = new Date(date);
  const day = d.getDay(); // 0=Dom,1=Lun...
  const diff = (day === 0 ? -6 : 1) - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatYMD(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export function formatDateHuman(date) {
  const d = new Date(date);
  return d.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "short",
    day: "2-digit",
  });
}

/**
 * ISO week number (1..53) y año ISO.
 * Basado en: semana empieza lunes, y la semana 1 es la que contiene el primer jueves del año.
 */
export function getISOWeekInfo(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);

  // Thursday in current week decides the year
  const day = d.getDay(); // 0..6 (Dom..Sab)
  const isoDay = day === 0 ? 7 : day; // 1..7 (Lun..Dom)

  // mover a jueves
  d.setDate(d.getDate() + (4 - isoDay));

  const isoYear = d.getFullYear();

  // primer día del año ISO
  const yearStart = new Date(isoYear, 0, 1);
  yearStart.setHours(0, 0, 0, 0);

  const yearStartDay = yearStart.getDay();
  const yearStartIsoDay = yearStartDay === 0 ? 7 : yearStartDay;

  // primer jueves del año ISO
  const firstThursday = new Date(yearStart);
  firstThursday.setDate(yearStart.getDate() + (4 - yearStartIsoDay));

  const diffMs = d - firstThursday;
  const diffDays = Math.round(diffMs / 86400000);

  const week = 1 + Math.floor(diffDays / 7);
  return { week, isoYear };
}

export function formatWeekLabel(date) {
  const { week, isoYear } = getISOWeekInfo(date);
  return `Semana ${week-1}`;
}
