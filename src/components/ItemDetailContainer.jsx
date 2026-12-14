import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProductById } from '../services/products.js';
import ItemDetail from './ItemDetail.jsx';
import Loader from './Loader.jsx';

function ItemDetailContainer() {
  const { productId } = useParams();
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, product: null, error: '' });
  const clave = `${productId}#${intento}`;
  const loading = resultado.clave !== clave;

  useEffect(() => {
    let activo = true;
    getProductById(productId)
      .then((product) => activo && setResultado({ clave, product, error: '' }))
      .catch(() => activo && setResultado({ clave, product: null, error: 'No pudimos cargar este producto. Comprueba tu conexión e inténtalo de nuevo.' }));
    return () => {
      activo = false;
    };
  }, [productId, clave]);

  if (loading) return <section className="seccion"><Loader text="Cargando producto…" /></section>;

  if (resultado.error) {
    return (
      <section className="seccion">
        <div className="aviso aviso--error" role="alert">
          <p>{resultado.error}</p>
          <button type="button" className="boton" onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
        </div>
      </section>
    );
  }

  if (!resultado.product) {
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
      <ItemDetail key={resultado.product.id} product={resultado.product} />
    </section>
  );
}

export default ItemDetailContainer;
