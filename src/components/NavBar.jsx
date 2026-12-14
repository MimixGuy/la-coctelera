import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { categories } from '../data/categories.js';
import { useAuth } from '../context/AuthContext.jsx';
import CartWidget from './CartWidget.jsx';

function NavBar() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [saliendo, setSaliendo] = useState(false);
  const [error, setError] = useState('');

  const cerrarSesion = async () => {
    setSaliendo(true);
    setError('');
    try {
      await logout();
      navigate('/');
    } catch {
      setError('No se pudo cerrar la sesión. Inténtalo de nuevo.');
    } finally {
      setSaliendo(false);
    }
  };

  return (
    <header className="cabecera">
      <div className="cabecera__fila">
        <Link to="/" className="marca" aria-label="La Coctelera, ir al inicio">
          <span className="marca__icono" aria-hidden="true">🍸</span>
          <span className="marca__texto">La Coctelera</span>
        </Link>

        <div className="cabecera__acciones">
          {loading ? (
            <span className="sesion sesion--cargando">Comprobando sesión…</span>
          ) : user ? (
            <div className="sesion">
              <span className="sesion__email" title={user.email}>{user.email}</span>
              <button type="button" className="boton boton--enlace" onClick={cerrarSesion} disabled={saliendo}>
                {saliendo ? 'Saliendo…' : 'Salir'}
              </button>
            </div>
          ) : (
            <div className="sesion">
              <NavLink to="/login" className="enlace-sesion">Ingresar</NavLink>
              <NavLink to="/registro" className="enlace-sesion enlace-sesion--destacado">Crear cuenta</NavLink>
            </div>
          )}
          <CartWidget />
        </div>
      </div>

      {error && <p className="aviso aviso--error cabecera__error" role="alert">{error}</p>}

      <nav className="categorias" aria-label="Categorías">
        <NavLink to="/" end className="categorias__enlace">Todo</NavLink>
        {categories.map((c) => (
          <NavLink key={c.id} to={`/categoria/${c.id}`} className="categorias__enlace">
            {c.name}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default NavBar;
