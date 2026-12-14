function Loader({ text = 'Cargando…' }) {
  return (
    <div className="cargando" role="status" aria-live="polite">
      <span className="cargando__spinner" aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

export default Loader;
