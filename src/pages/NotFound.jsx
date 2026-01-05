import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="stack">
      <h1>404</h1>
      <p className="muted">Página no encontrada</p>
      <Link to="/">Volver al Home</Link>
    </div>
  );
}
