import { Component } from 'react';

// Si algo falla al pintar, muestra un aviso en vez de una pantalla en blanco.
class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hayError: false };
  }

  static getDerivedStateFromError() {
    return { hayError: true };
  }

  render() {
    if (this.state.hayError) {
      return (
        <main className="contenido">
          <div className="vacio">
            <h1>Algo salió mal</h1>
            <p>Recarga la página o vuelve a la tienda.</p>
            <a href="/" className="boton">Volver a la tienda</a>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
