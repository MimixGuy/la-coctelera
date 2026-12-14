import { useEffect, useState } from 'react';
import { CartContext } from './contexts.js';

const CLAVE = 'la-coctelera-carrito';

const lineaValida = (p) =>
  p && typeof p.id === 'string' && typeof p.title === 'string' && Number.isFinite(p.price) && Number.isInteger(p.quantity) && p.quantity > 0;

function leerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    return Array.isArray(datos) ? datos.filter(lineaValida) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(leerCarrito);

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(cart));
    } catch {
      // Sin almacenamiento del navegador el carrito sigue funcionando en memoria.
    }
  }, [cart]);

  const getQuantity = (id) => cart.find((p) => p.id === id)?.quantity ?? 0;

  // Agrega sin superar nunca el stock (el tope se recalcula sobre el estado más reciente).
  // Devuelve cuántas unidades se agregaron.
  const addItem = (product, quantity) => {
    const cantidad = Math.max(0, Math.min(quantity, product.stock - getQuantity(product.id)));
    if (cantidad === 0) return 0;
    setCart((actual) => {
      const previo = actual.find((p) => p.id === product.id);
      const suma = Math.min(cantidad, product.stock - (previo?.quantity ?? 0));
      if (suma <= 0) return actual;
      if (previo) return actual.map((p) => (p.id === product.id ? { ...p, quantity: p.quantity + suma } : p));
      const { id, title, price, image } = product;
      return [...actual, { id, title, price, image, quantity: suma }];
    });
    return cantidad;
  };

  const removeItem = (id) => setCart((actual) => actual.filter((p) => p.id !== id));
  const clearCart = () => setCart([]);

  const totalQuantity = cart.reduce((acc, p) => acc + p.quantity, 0);
  const totalPrice = Math.round(cart.reduce((acc, p) => acc + p.price * p.quantity, 0) * 100) / 100;

  return (
    <CartContext.Provider value={{ cart, addItem, removeItem, clearCart, getQuantity, totalQuantity, totalPrice }}>
      {children}
    </CartContext.Provider>
  );
}
