import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getProducts } from '../services/products.js';
import { getCategoryName } from '../config/categories.js';
import ItemList from './ItemList.jsx';
import Loader from './Loader.jsx';

function ItemListContainer() {
  const { categoryId } = useParams();
  const [intento, setIntento] = useState(0);
  const [resultado, setResultado] = useState({ clave: null, products: [], error: '' });
  const nombreCategoria = categoryId ? getCategoryName(categoryId) : null;
  const categoriaValida = !categoryId || Boolean(nombreCategoria);
  // La carga se deriva de la consulta en curso: si el resultado guardado no es de esta consulta, está cargando.
  const clave = `${categoryId ?? ''}#${intento}`;
  const loading = resultado.clave !== clave;

  useEffect(() => {
    if (!categoriaValida) return undefined;
    let activo = true;
    getProducts(categoryId)
      .then((products) => activo && setResultado({ clave, products, error: '' }))
      .catch(() => activo && setResultado({ clave, products: [], error: 'No pudimos cargar los productos. Comprueba tu conexión e inténtalo de nuevo.' }));
    return () => {
      activo = false;
    };
  }, [categoryId, categoriaValida, clave]);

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
            ? 'Elige lo que necesitas para tu barra.'
            : 'Utensilios, cristalería, siropes y bitters para preparar cócteles como un profesional.'}
        </p>
      </div>

      {loading ? (
        <Loader text="Cargando productos…" />
      ) : resultado.error ? (
        <div className="aviso aviso--error" role="alert">
          <p>{resultado.error}</p>
          <button type="button" className="boton" onClick={() => setIntento((n) => n + 1)}>Reintentar</button>
        </div>
      ) : resultado.products.length === 0 ? (
        <div className="vacio">
          <h2>{categoryId ? 'Todavía no hay productos en esta categoría' : 'Todavía no hay productos en el catálogo'}</h2>
          {categoryId && (
            <>
              <p>Echa un vistazo al resto del catálogo.</p>
              <Link to="/" className="boton">Ver todo el catálogo</Link>
            </>
          )}
        </div>
      ) : (
        <ItemList products={resultado.products} />
      )}
    </section>
  );
}

export default ItemListContainer;
