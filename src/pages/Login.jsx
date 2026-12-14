import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import LoginForm from '../components/LoginForm.jsx';
import Loader from '../components/Loader.jsx';

function Login() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const destino = useLocation().state?.from ?? '/';

  if (loading) return <section className="seccion"><Loader text="Comprobando tu sesión…" /></section>;

  return (
    <section className="seccion seccion--estrecha">
      <h1>Iniciar sesión</h1>
      {user ? (
        <div className="aviso aviso--ok">
          <p>Ya iniciaste sesión como <strong>{user.email}</strong>.</p>
          <Link to="/" className="boton">Ir a la tienda</Link>
        </div>
      ) : (
        <>
          <LoginForm onSuccess={() => navigate(destino, { replace: true })} />
          <p className="formulario__nota">
            ¿No tienes cuenta? <Link to="/registro" state={{ from: destino }}>Regístrate</Link>.
          </p>
        </>
      )}
    </section>
  );
}

export default Login;
