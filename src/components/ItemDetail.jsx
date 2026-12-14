import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { formatPrice } from '../utils/format.js';
import { getCategoryName } from '../data/categories.js';
import ItemCount from './ItemCount.jsx';

function ItemDetail({ product }) {
  const { addItem, getQuantity } = useCart();
  const [agregado, setAgregado] = useState(0);
  const enCarrito = getQuantity(product.id);
  const disponible = Math.max(product.stock - enCarrito, 0);

  const onAdd = (cantidad) => setAgregado(addItem(product, cantidad));

  return (
    <article className="detalle">
      <div className="detalle__imagen">
        <img src={product.image} alt={product.title} width="600" height="600" />
      </div>
      <div className="detalle__info">
        <Link to={`/categoria/${product.category}`} className="detalle__categoria">{getCategoryName(product.category)}</Link>
        <h1>{product.title}</h1>
        <p className="detalle__precio">{formatPrice(product.price)}</p>
        <p className="detalle__descripcion">{product.description}</p>
        <p className={`detalle__stock${product.stock === 0 ? ' detalle__stock--agotado' : ''}`}>
          {product.stock === 0 ? 'Sin stock por el momento' : `Stock disponible: ${product.stock} ${product.stock === 1 ? 'unidad' : 'unidades'}`}
          {enCarrito > 0 && ` · ${enCarrito} en tu carrito`}
        </p>

        {agregado > 0 ? (
          <div className="aviso aviso--ok" role="status">
            <p>Agregaste {agregado} {agregado === 1 ? 'unidad' : 'unidades'} al carrito.</p>
            <div className="botonera">
              <Link to="/carrito" className="boton">Ir al carrito</Link>
              <Link to="/" className="boton boton--secundario">Seguir comprando</Link>
            </div>
          </div>
        ) : product.stock === 0 ? (
          <p className="aviso">Este producto está agotado. Vuelve a consultarlo pronto.</p>
        ) : disponible === 0 ? (
          <div className="aviso">
            <p>Ya tienes en el carrito todas las unidades disponibles.</p>
            <Link to="/carrito" className="boton">Ir al carrito</Link>
          </div>
        ) : (
          <ItemCount stock={disponible} onAdd={onAdd} />
        )}
      </div>
    </article>
  );
}

export default ItemDetail;
