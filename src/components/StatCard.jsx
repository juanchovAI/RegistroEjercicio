export default function StatCard({ title, value, subtitle }) {
  return (
    <div className="card">
      <div className="muted">{title}</div>
      <div className="big">{value}</div>
      {subtitle ? <div className="muted">{subtitle}</div> : null}
    </div>
  );
}
