import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Jugadores from './pages/Jugadores.jsx'
import Equipos from './pages/Equipos.jsx'
import EquipoDetalle from './pages/EquipoDetalle.jsx'
import Entrenamientos from './pages/Entrenamientos.jsx'
import EntrenamientoDetalle from './pages/EntrenamientoDetalle.jsx'
import Reportes from './pages/Reportes.jsx'
import Disponibilidad from './pages/Disponibilidad.jsx'
import Coincidencias from './pages/Coincidencias.jsx'
import NotFound from './pages/NotFound.jsx'

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Register />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/jugadores" element={<Jugadores />} />
          <Route path="/equipos" element={<Equipos />} />
          <Route path="/equipos/:id" element={<EquipoDetalle />} />
          <Route path="/entrenamientos" element={<Entrenamientos />} />
          <Route path="/entrenamientos/:id" element={<EntrenamientoDetalle />} />
          <Route path="/reportes" element={<Reportes />} />
          <Route path="/disponibilidad" element={<Disponibilidad />} />
          <Route path="/coincidencias" element={<Coincidencias />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  )
}

export default App