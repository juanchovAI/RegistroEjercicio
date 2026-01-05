import { NavLink } from "react-router-dom";

export default function ParticipantMenu({ participantes, variant = "sidebar", onNavigate }) {
  return (
    <aside className={variant === "drawer" ? "menuList" : "sidebar"}>
      <NavLink className="navitem" to="/" onClick={onNavigate}>
        🏠 Home
      </NavLink>

      <div className="divider" />

      <div className="muted" style={{ padding: "0 10px" }}>
        Participantes
      </div>

      {participantes.map((p) => (
        <NavLink
          key={p.id}
          className="navitem"
          to={`/participante/${p.id}`}
          onClick={onNavigate}
        >
          <span className="avatar">
            {p.fotoUrl ? <img src={p.fotoUrl} alt={p.nombre} /> : <span>👤</span>}
          </span>
          <span className="truncate">{p.nombre}</span>
        </NavLink>
      ))}
    </aside>
  );
}
