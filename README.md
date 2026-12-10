# Planeta de Planes

Aplicación web para encontrar planes según tu ánimo, el tiempo que tienes, tu presupuesto y la compañía. Incluye catálogo de actividades, filtros combinables, detalle paso a paso, favoritos por usuario y autenticación real con Supabase.

## Tecnologías

- React 19 + TypeScript 6
- Vite 8
- React Router 7
- Supabase (`@supabase/supabase-js`): Postgres, Auth y RLS
- Vitest y ESLint

## Puesta en marcha

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Crea un proyecto en [Supabase](https://supabase.com/dashboard).

3. En el **SQL Editor** del proyecto, ejecuta primero `supabase/schema.sql` y después `supabase/seed.sql`.

   - `schema.sql` crea las tablas `activities` y `favorites`, índices, permisos y políticas RLS.
   - `seed.sql` carga 28 actividades de ejemplo. Se puede volver a ejecutar sin duplicar planes.

4. Copia `.env.example` a `.env` y completa las credenciales públicas:

   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
   ```

   Puedes encontrarlas en **Project Settings → API**. Usa únicamente la clave `anon`; nunca la clave `service_role`.

5. Arranca la aplicación:

   ```bash
   npm run dev
   ```

Sin credenciales la app no simula datos: muestra un aviso y una guía de configuración.

## Autenticación

El registro y el inicio de sesión usan Supabase Auth con correo y contraseña.

- Si el proyecto exige confirmación por correo, el usuario deberá abrir el enlace recibido antes de entrar.
- En **Authentication → URL Configuration**, configura la URL del sitio donde ejecutes la app (por ejemplo `http://localhost:5173`) para que los enlaces de confirmación funcionen.
- Las contraseñas deben tener al menos 8 caracteres, con letras y números.

## Base de datos

### `activities`

Campos principales:

- `mood`: `creativo`, `tranquilo`, `con energía`, `social` o `curioso`
- `duration_minutes`: duración real en minutos
- `budget_level`: `gratis`, `bajo` o `flexible`
- `company_types`: array con `solo`, `amigos` y/o `familia`
- `materials` y `steps`: arrays de texto
- `adaptation_solo`, `adaptation_friends`, `adaptation_family`: adaptaciones por compañía
- `is_featured`, `is_published`: destacado y visibilidad

Cualquier usuario puede leer las actividades publicadas. La escritura queda reservada al panel de Supabase (el cliente solo tiene permiso de lectura).

### `favorites`

Guarda la relación única entre `user_id` y `activity_id`. Las políticas RLS permiten a cada persona ver, crear y eliminar únicamente sus propios favoritos.

## Scripts

```bash
npm run dev        # Servidor de desarrollo
npm run build      # TypeScript + build de producción
npm run preview    # Previsualiza el build
npm run typecheck  # Comprueba tipos
npm run lint       # ESLint
npm test           # Tests con Vitest
```

## Estructura

```text
src/
  components/      Componentes reutilizables de interfaz
  context/         Contextos de React
  hooks/           Hooks de auth, actividades, favoritos y metadatos
  lib/             Cliente de Supabase, filtros, consultas y utilidades
  pages/           Inicio, explorar, detalle, favoritos, auth y 404
  providers/       Estado compartido y acceso a Supabase
  styles/          Tokens y estilos base, componentes y páginas
supabase/
  schema.sql       Tablas, índices, permisos y RLS
  seed.sql         Actividades de ejemplo
```

## Rutas

- `/` — Inicio y explorador rápido
- `/explorar` — Catálogo con filtros sincronizados en la URL
- `/plan/:activityId` — Detalle del plan
- `/favoritos` — Favoritos (requiere sesión)
- `/entrar` — Inicio de sesión
- `/crear-cuenta` — Registro

## Solución de problemas

- **Aviso de configuración:** revisa que `.env` exista, que las variables empiecen por `VITE_` y reinicia `npm run dev`.
- **No aparecen actividades:** confirma que ejecutaste `schema.sql` y `seed.sql` y que las filas tienen `is_published = true`.
- **Error de permisos o RLS:** vuelve a ejecutar la sección de políticas y `grant` de `schema.sql`.
- **No puedo guardar favoritos:** inicia sesión; los favoritos se guardan en Supabase y no en el navegador.
- **El correo de confirmación no llega:** revisa spam y la configuración de Auth del proyecto. Para pruebas puedes desactivar temporalmente la confirmación por correo.
