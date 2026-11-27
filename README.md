# RiftSchedule — Frontend

Aplicación web de **RiftSchedule** para organizar equipos amateur de League of Legends.

> Proyecto final del curso **JavaScript Avanzado** — Universidad Tecnológica del Perú (UTP)
> Alumno: **Fernando Loa** (U23245875) · Docente: **Iván Robles Fernández**

Backend del proyecto: repositorio `riftschedule-api` (Node.js + Express + PostgreSQL).

## Tecnologías

- **React 19** con componentes funcionales y hooks (`useState`, `useEffect`)
- **Vite** como herramienta de desarrollo y compilación
- **React Router 7** para la navegación (rutas con parámetros como `/equipos/:id`)
- **Context API** para compartir la sesión del jugador
- **Fetch API** centralizada en `src/services/api.js`

## Funcionalidades (Sprint 2)

- Registro de jugadores con validaciones (Riot ID `Nombre#TAG`, posición, servidor).
- Acceso de prueba por Riot ID verificado en la base de datos.
- Gestión de jugadores: listar, editar y eliminar.
- Gestión de equipos: crear, editar y eliminar.
- Plantilla del equipo: asignar y quitar jugadores por posición.
- Rango real del jugador obtenido de la API de Riot Games (a través del backend).

## Estructura

```
src/
├── components/   → Navbar, RangoRiot
├── context/      → PlayerContext y PlayerProvider (sesión del jugador)
├── pages/        → Home, Login, Register, Dashboard, Jugadores, Equipos, EquipoDetalle, NotFound
├── services/     → api.js (todas las peticiones al backend)
├── styles/       → variables.css y global.css
└── utils/        → validaciones.js (reglas compartidas por los formularios)
```

## Instalación

Requiere que el backend `riftschedule-api` esté en ejecución.

```bash
git clone <url-del-repositorio>
cd .02-react
npm install
cp .env.example .env
npm run dev               # http://localhost:5173
```

## Variables de entorno

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL del backend (por defecto `http://localhost:3000`) |

## Scripts

| Comando | Acción |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compilación para producción |
| `npm run preview` | Vista previa de la compilación |
| `npm run lint` | Revisión del código con ESLint |

## Rutas

| Ruta | Página |
|---|---|
| `/` | Inicio |
| `/registro` | Registro de jugador |
| `/login` | Inicio de sesión de prueba |
| `/dashboard` | Panel del jugador con su rango de Riot |
| `/jugadores` | Gestión de jugadores |
| `/equipos` | Gestión de equipos |
| `/equipos/:id` | Plantilla del equipo |

## Próximo sprint

- Autenticación con contraseña.
- Disponibilidad horaria y sesiones de entrenamiento.