import { Link } from 'react-router-dom';

function NotFound() {
  return (
    <section className="seccion">
      <div className="vacio">
        <h1>Página no encontrada</h1>
        <p>La dirección que buscas no existe.</p>
        <Link to="/" className="boton">Volver a la tienda</Link>
      </div>
    </section>
  );
}

export default NotFound;
