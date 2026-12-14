import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProducts } from '../services/products.js';
import { getCategoryName } from '../data/categories.js';
import ItemList from './ItemList.jsx';
import Loader from './Loader.jsx';

function ItemListContainer() {
  const { categoryId } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [intento, setIntento] = useState(0);
  const nombreCategoria = categoryId ? getCategoryName(categoryId) : null;
  const categoriaValida = !categoryId || Boolean(nombreCategoria);

  useEffect(() => {
    if (!categoriaValida) return;
    let activo = true;
    setLoading(true);
    setError('');
    getProducts(categoryId)
      .then((lista) => activo && setProducts(lista))
      .catch(() => activo && setError('No pudimos cargar los productos. Comprueba tu conexión e inténtalo de nuevo.'))
      .finally(() => activo && setLoading(false));
    return () => {
      activo = false;
    };
  }, [categoryId, categoriaValida, intento]);

  if (!categoriaValida) {
    return (
      <section className="seccion">
        <div className="vacio">
          <h1>Esta categoría no existe</h1>
          <p>Revisa el enlace o elige una categoría del menú.</p>
          <Link to="/" className="boton">Ver todo el catálogo</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="seccion">
      <div className="portada">
        <h1>{nombreCategoria ?? 'Todo para tu barra en casa'}</h1>
        <p>
          {nombreCategoria
            ? 'Productos seleccionados para preparar tus cócteles favoritos.'
            : 'Utensilios, cristalería, siropes y bitters para preparar cócteles como un profesional.'}
        </p>
      </div>

      {loading ? (
        <Loader text="Cargando productos…" />
      ) : error ? (
        <div className="aviso aviso--error" role="alert">
          <p>{error}</p>
          <button type="button" className="boton" onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
        </div>
      ) : products.length === 0 ? (
        <div className="vacio">
          <h2>Todavía no hay productos en esta categoría</h2>
          <p>Estamos preparando nuevos artículos. Mientras tanto, echa un vistazo al resto del catálogo.</p>
          <Link to="/" className="boton">Ver todo el catálogo</Link>
        </div>
      ) : (
        <ItemList products={products} />
      )}
    </section>
  );
}

export default ItemListContainer;
