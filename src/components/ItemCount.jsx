import { useState } from 'react';

function ItemCount({ stock, initial = 1, onAdd }) {
  const [count, setCount] = useState(Math.min(initial, stock));

  return (
    <div className="contador">
      <div className="contador__control" role="group" aria-label="Cantidad">
        <button type="button" onClick={() => setCount((c) => c - 1)} disabled={count <= 1} aria-label="Quitar una unidad">−</button>
        <span className="contador__valor" aria-live="polite">{count}</span>
        <button type="button" onClick={() => setCount((c) => c + 1)} disabled={count >= stock} aria-label="Agregar una unidad">+</button>
      </div>
      {count >= stock && <p className="contador__limite">Máximo disponible: {stock}</p>}
      <button type="button" className="boton" onClick={() => onAdd(count)} disabled={count < 1 || count > stock}>
        Agregar al carrito
      </button>
    </div>
  );
}

export default ItemCount;
