import { Component } from 'react'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hayError: false }
  }

  static getDerivedStateFromError() {
    return { hayError: true }
  }

  componentDidCatch(error, info) {
    console.error('[RiftSchedule] Error en la interfaz:', error, info.componentStack)
  }

  render() {
    if (this.state.hayError) {
      return (
        <section className="container page">
          <div className="card form-card estado estado-error">
            <div className="estado-icono" aria-hidden="true">!</div>
            <h2>Algo salió mal</h2>
            <p className="muted">
              Ocurrió un error inesperado en la pantalla. Tus datos están a salvo en el servidor.
            </p>
            <button type="button" className="btn btn-gold" onClick={() => window.location.assign('/')}>
              Volver al inicio
            </button>
          </div>
        </section>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary