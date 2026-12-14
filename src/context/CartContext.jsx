import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const CLAVE = 'la-coctelera-carrito';

function leerCarrito() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    return Array.isArray(datos) ? datos : [];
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

  // Agrega sin superar nunca el stock. Devuelve cuántas unidades se agregaron.
  const addItem = (product, quantity) => {
    const disponible = product.stock - getQuantity(product.id);
    const cantidad = Math.min(quantity, disponible);
    if (cantidad <= 0) return 0;
    setCart((actual) => {
      if (actual.some((p) => p.id === product.id)) {
        return actual.map((p) => (p.id === product.id ? { ...p, quantity: p.quantity + cantidad } : p));
      }
      const { id, title, price, image, stock } = product;
      return [...actual, { id, title, price, image, stock, quantity: cantidad }];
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

export const useCart = () => useContext(CartContext);
