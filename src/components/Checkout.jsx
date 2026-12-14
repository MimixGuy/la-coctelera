import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import CheckoutForm from './CheckoutForm.jsx';
import LoginForm from './LoginForm.jsx';
import Loader from './Loader.jsx';

function ResumenPedido({ cart, totalQuantity, totalPrice }) {
  return (
    <aside className="pedido" aria-label="Resumen del pedido">
      <h2>Tu pedido</h2>
      <ul>
        {cart.map((item) => (
          <li key={item.id}>
            <span>{item.quantity} × {item.title}</span>
            <span>{formatPrice(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <p>Unidades: <strong>{totalQuantity}</strong></p>
      <p className="resumen__total">Total: <strong>{formatPrice(totalPrice)}</strong></p>
    </aside>
  );
}

function Checkout() {
  const { user, loading } = useAuth();
  const { cart, totalQuantity, totalPrice, clearCart } = useCart();
  const [orderId, setOrderId] = useState('');

  // El carrito se vacía solo cuando Firestore ya confirmó la orden.
  const ordenCreada = (id) => {
    setOrderId(id);
    clearCart();
  };

  if (orderId) {
    return (
      <section className="seccion">
        <div className="vacio confirmacion">
          <h1>¡Gracias por tu compra!</h1>
          <p>Tu orden quedó registrada con el número:</p>
          <p className="confirmacion__id">{orderId}</p>
          <p>Guárdalo para cualquier consulta sobre tu pedido.</p>
          <Link to="/" className="boton">Volver a la tienda</Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return <section className="seccion"><Loader text="Comprobando tu sesión…" /></section>;
  }

  if (cart.length === 0) {
    return (
      <section className="seccion">
        <div className="vacio">
          <h1>No hay nada que pagar todavía</h1>
          <p>Tu carrito está vacío. Agrega productos para poder finalizar la compra.</p>
          <Link to="/" className="boton">Ver el catálogo</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seccion">
      <h1>Finalizar compra</h1>
      <div className="checkout">
        {user ? (
          <CheckoutForm user={user} cart={cart} total={totalPrice} totalQuantity={totalQuantity} onSuccess={ordenCreada} />
        ) : (
          <div className="checkout__login">
            <div className="aviso">
              <p><strong>Inicia sesión para finalizar la compra.</strong> Tu carrito se conserva mientras tanto.</p>
            </div>
            <LoginForm />
            <p className="formulario__nota">
              ¿Todavía no tienes cuenta? <Link to="/registro" state={{ from: '/checkout' }}>Crea una aquí</Link>.
            </p>
          </div>
        )}
        <ResumenPedido cart={cart} totalQuantity={totalQuantity} totalPrice={totalPrice} />
      </div>
    </section>
  );
}

export default Checkout;
