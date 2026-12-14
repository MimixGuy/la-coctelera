import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';

function Cart() {
  const { cart, removeItem, clearCart, totalQuantity, totalPrice } = useCart();

  if (cart.length === 0) {
    return (
      <section className="seccion">
        <div className="vacio">
          <h1>Tu carrito está vacío</h1>
          <p>Agrega productos desde el catálogo para empezar tu compra.</p>
          <Link to="/" className="boton">Ver el catálogo</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seccion">
      <h1>Tu carrito</h1>
      <ul className="carrito">
        {cart.map((item) => (
          <li key={item.id} className="carrito__item">
            <img src={item.image} alt="" width="80" height="80" />
            <div className="carrito__info">
              <Link to={`/producto/${item.id}`} className="carrito__titulo">{item.title}</Link>
              <span className="carrito__detalle">{item.quantity} × {formatPrice(item.price)}</span>
            </div>
            <span className="carrito__subtotal">{formatPrice(item.price * item.quantity)}</span>
            <button type="button" className="boton boton--enlace" onClick={() => removeItem(item.id)} aria-label={`Eliminar ${item.title} del carrito`}>
              Eliminar
            </button>
          </li>
        ))}
      </ul>

      <div className="resumen">
        <p>Unidades: <strong>{totalQuantity}</strong></p>
        <p className="resumen__total">Total: <strong>{formatPrice(totalPrice)}</strong></p>
      </div>

      <div className="botonera">
        <button type="button" className="boton boton--secundario" onClick={clearCart}>Vaciar carrito</button>
        <Link to="/" className="boton boton--secundario">Seguir comprando</Link>
        <Link to="/checkout" className="boton">Finalizar compra</Link>
      </div>
    </section>
  );
}

export default Cart;
