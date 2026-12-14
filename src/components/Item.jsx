import { Link } from 'react-router-dom';
import { formatPrice } from '../utils/format.js';
import { getCategoryName } from '../config/categories.js';

function Item({ product }) {
  const { id, title, price, image, stock, category } = product;
  return (
    <article className="tarjeta">
      <Link to={`/producto/${id}`} className="tarjeta__imagen">
        <img src={image} alt={title} loading="lazy" width="400" height="400" />
        {stock === 0 && <span className="etiqueta etiqueta--agotado">Agotado</span>}
        {stock > 0 && stock <= 3 && <span className="etiqueta">{stock === 1 ? 'Última unidad' : `Últimas ${stock} unidades`}</span>}
      </Link>
      <div className="tarjeta__cuerpo">
        <span className="tarjeta__categoria">{getCategoryName(category)}</span>
        <h2 className="tarjeta__titulo">{title}</h2>
        <p className="tarjeta__precio">{formatPrice(price)}</p>
        <Link to={`/producto/${id}`} className="boton boton--bloque">Ver detalle</Link>
      </div>
    </article>
  );
}

export default Item;
