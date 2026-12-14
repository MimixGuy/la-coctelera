import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { authErrorMessage, emailValido } from '../utils/authErrors.js';
import Loader from '../components/Loader.jsx';

function Register() {
  const { user, loading, register } = useAuth();
  const navigate = useNavigate();
  const destino = useLocation().state?.from ?? '/';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repetida, setRepetida] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) return setError('Completa el email y la contraseña.');
    if (!emailValido(email.trim())) return setError('El email no tiene un formato válido.');
    if (password.length < 6) return setError('La contraseña debe tener al menos 6 caracteres.');
    if (password !== repetida) return setError('Las contraseñas no coinciden.');
    setEnviando(true);
    setError('');
    try {
      await register(email.trim(), password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
      setEnviando(false);
    }
  };

  if (loading) return <section className="seccion"><Loader text="Comprobando tu sesión…" /></section>;

  return (
    <section className="seccion seccion--estrecha">
      <h1>Crear cuenta</h1>
      {user ? (
        <div className="aviso aviso--ok">
          <p>Ya iniciaste sesión como <strong>{user.email}</strong>.</p>
          <Link to="/" className="boton">Ir a la tienda</Link>
        </div>
      ) : (
        <>
          <form className="formulario" onSubmit={enviar} noValidate>
            <label>
              Email
              <input type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label>
              Contraseña (mínimo 6 caracteres)
              <input type="password" name="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label>
              Repite la contraseña
              <input type="password" name="password-repeat" autoComplete="new-password" value={repetida} onChange={(e) => setRepetida(e.target.value)} />
            </label>
            {error && <p className="aviso aviso--error" role="alert">{error}</p>}
            <button type="submit" className="boton" disabled={enviando}>
              {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
            </button>
          </form>
          <p className="formulario__nota">
            ¿Ya tienes cuenta? <Link to="/login" state={{ from: destino }}>Inicia sesión</Link>.
          </p>
        </>
      )}
    </section>
  );
}

export default Register;
