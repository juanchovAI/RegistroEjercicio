export default function ErrorState({ title = "Ocurrió un error", details }) {
  return (
    <div className="card">
      <h3 style={{ marginTop: 0 }}>{title}</h3>
      {details ? <p className="muted">{String(details)}</p> : null}
    </div>
  );
}
