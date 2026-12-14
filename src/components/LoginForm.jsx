import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';
import { authErrorMessage, emailValido } from '../utils/authErrors.js';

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
    if (!emailValido(email.trim())) {
      setError('El email no tiene un formato válido.');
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
        <input type="email" name="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      </label>
      <label>
        Contraseña
        <input type="password" name="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      {error && <p className="aviso aviso--error" role="alert">{error}</p>}
      <button type="submit" className="boton" disabled={enviando}>
        {enviando ? 'Iniciando sesión…' : 'Iniciar sesión'}
      </button>
    </form>
  );
}

export default LoginForm;
