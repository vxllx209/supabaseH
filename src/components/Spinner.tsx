export function Spinner({ label = 'Cargando' }: { label?: string }) {
  return (
    <span className="spinner-wrap" role="status">
      <span className="spinner" aria-hidden="true" />
      <span className="visually-hidden">{label}</span>
    </span>
  );
}

export function PageLoader({ label = 'Cargando…' }: { label?: string }) {
  return (
    <div className="page-loader" role="status">
      <span className="spinner spinner--lg" aria-hidden="true" />
      <p>{label}</p>
      <span className="visually-hidden">Cargando contenido</span>
    </div>
  );
}
