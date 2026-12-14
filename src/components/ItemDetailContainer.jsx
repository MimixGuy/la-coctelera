import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../services/products.js';
import ItemDetail from './ItemDetail.jsx';
import Loader from './Loader.jsx';

function ItemDetailContainer() {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setLoading(true);
    setError('');
    getProductById(productId)
      .then((p) => activo && setProduct(p))
      .catch(() => activo && setError('No pudimos cargar este producto. Comprueba tu conexión e inténtalo de nuevo.'))
      .finally(() => activo && setLoading(false));
    return () => {
      activo = false;
    };
  }, [productId, intento]);

  if (loading) return <section className="seccion"><Loader text="Cargando producto…" /></section>;

  if (error) {
    return (
      <section className="seccion">
        <div className="aviso aviso--error" role="alert">
          <p>{error}</p>
          <button type="button" className="boton" onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
        </div>
      </section>
    );
  }

  if (!product) {
    return (
      <section className="seccion">
        <div className="vacio">
          <h1>Producto no encontrado</h1>
          <p>El producto que buscas no existe o ya no está disponible.</p>
          <Link to="/" className="boton">Volver al catálogo</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seccion">
      <ItemDetail product={product} />
    </section>
  );
}

export default ItemDetailContainer;
