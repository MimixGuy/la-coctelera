import { useState } from 'react';
import { useAuth, authErrorMessage } from '../context/AuthContext.jsx';

function LoginForm({ onSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const enviar = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Escribe tu email y tu contraseña.');
      return;
    }
    setEnviando(true);
    setError('');
    try {
      await login(email.trim(), password);
      onSuccess?.();
    } catch (err) {
      setError(authErrorMessage(err));
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <label>
        Email
        <input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Contraseña
        <input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="aviso aviso--error" role="alert">{error}</p>}
      <button type="submit" className="boton" disabled={enviando}>
        {enviando ? 'Ingresando…' : 'Iniciar sesión'}
      </button>
    </form>
  );
}

export default LoginForm;
