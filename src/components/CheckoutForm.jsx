import { useRef, useState } from 'react';
import { createOrder } from '../services/orders.js';

const CAMPOS = [
  { name: 'name', label: 'Nombre', autoComplete: 'given-name' },
  { name: 'lastName', label: 'Apellido', autoComplete: 'family-name' },
  { name: 'phone', label: 'Teléfono', autoComplete: 'tel', type: 'tel' },
  { name: 'address', label: 'Dirección de entrega', autoComplete: 'street-address' },
  { name: 'city', label: 'Ciudad', autoComplete: 'address-level2' },
  { name: 'zip', label: 'Código postal', autoComplete: 'postal-code' },
];

function validar(datos) {
  const errores = {};
  for (const { name, label } of CAMPOS) {
    if (!datos[name].trim()) errores[name] = `Completa el campo «${label}».`;
  }
  if (!errores.phone && !/^[0-9+()\s-]{7,20}$/.test(datos.phone.trim())) errores.phone = 'Escribe un teléfono válido (solo números, espacios o +).';
  if (!errores.zip && !/^[0-9A-Za-z\s-]{3,10}$/.test(datos.zip.trim())) errores.zip = 'Escribe un código postal válido.';
  return errores;
}

function CheckoutForm({ user, cart, total, totalQuantity, onSuccess }) {
  const [datos, setDatos] = useState({ name: '', lastName: '', phone: '', address: '', city: '', zip: '' });
  const [errores, setErrores] = useState({});
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const enviandoRef = useRef(false);

  const cambiar = (e) => setDatos((d) => ({ ...d, [e.target.name]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setError('Tu carrito está vacío.');
      return;
    }
    const encontrados = validar(datos);
    setErrores(encontrados);
    if (Object.keys(encontrados).length > 0) {
      setError('Revisa los campos marcados antes de confirmar.');
      return;
    }
    if (enviandoRef.current) return;
    enviandoRef.current = true;
    setEnviando(true);
    setError('');
    const limpio = Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, v.trim()]));
    try {
      const id = await createOrder({
        buyer: { uid: user.uid, email: user.email, name: limpio.name, lastName: limpio.lastName, phone: limpio.phone },
        shipping: { address: limpio.address, city: limpio.city, zip: limpio.zip },
        items: cart.map(({ id: productId, title, price, quantity }) => ({
          id: productId, title, price, quantity, subtotal: Math.round(price * quantity * 100) / 100,
        })),
        totalQuantity,
        total,
        status: 'generada',
      });
      onSuccess(id);
    } catch {
      setError('No pudimos registrar tu compra. Tu carrito sigue intacto: comprueba tu conexión e inténtalo de nuevo.');
      enviandoRef.current = false;
      setEnviando(false);
    }
  };

  return (
    <form className="formulario" onSubmit={enviar} noValidate>
      <h2>Datos de entrega</h2>
      <p className="formulario__nota">Comprando como <strong>{user.email}</strong></p>
      {CAMPOS.map(({ name, label, autoComplete, type }) => (
        <label key={name}>
          {label}
          <input
            name={name}
            type={type ?? 'text'}
            autoComplete={autoComplete}
            value={datos[name]}
            onChange={cambiar}
            aria-invalid={Boolean(errores[name])}
            aria-describedby={errores[name] ? `${name}-error` : undefined}
          />
          {errores[name] && <span id={`${name}-error`} className="formulario__error">{errores[name]}</span>}
        </label>
      ))}
      {error && <p className="aviso aviso--error" role="alert">{error}</p>}
      <button type="submit" className="boton" disabled={enviando}>
        {enviando ? 'Procesando compra…' : 'Confirmar compra'}
      </button>
    </form>
  );
}

export default CheckoutForm;
