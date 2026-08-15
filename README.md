# Slotwise

Página de reservas para negocios de un solo proveedor: define tus servicios y horarios, comparte tu link, y tus clientes reservan solos.

## Qué hace

- **Cuenta de proveedor** con registro/login (contraseña con bcrypt, sesión firmada con JWT en cookie httpOnly).
- **Servicios**: nombre, duración y precio opcional.
- **Disponibilidad semanal**: un horario por día de la semana, editable en cualquier momento.
- **Página pública de reservas** en `tudominio.com/tu-negocio`: el cliente elige servicio, fecha y horario disponible, y confirma con su nombre y correo — sin necesidad de cuenta.
- **Sin dobles reservas, garantizado por la base de datos**: la tabla de reservas tiene una restricción `EXCLUDE` de Postgres sobre el rango de tiempo de cada reserva confirmada — dos reservas que se crucen para el mismo proveedor son literalmente imposibles a nivel de base de datos, incluso ante una condición de carrera (dos clientes reservando el mismo horario al mismo tiempo).
- **Zona horaria real**: cada negocio declara su zona horaria (IANA) al registrarse. La conversión entre hora local del negocio y UTC se hace con la API `Intl` nativa del navegador/Node (sin librería externa), así que un horario "9:00 a 18:00" significa lo mismo sin importar en qué zona horaria esté el servidor o el cliente que reserva.
- **Panel del proveedor**: reservas próximas/todas, cancelar una reserva, copiar el link público.

## Por qué es real, no una demo

Este es el primer producto del portafolio que necesita backend genuino: una cita reservada por un cliente debe sobrevivir entre dispositivos y sesiones, algo que `localStorage` no puede resolver. El backend usa **Neon (Postgres serverless)** vía Vercel, con:

- Contraseñas con **bcrypt** (nunca en texto plano).
- Sesiones con **JWT firmado** (`jose`), cookie httpOnly/secure — no hay sesiones en memoria del servidor.
- Prevención de dobles reservas a nivel de **restricción de base de datos** (`EXCLUDE USING gist`), no solo validación en la aplicación — la app también verifica antes de insertar, pero la garantía real viene de la base de datos.
- Conversión de zona horaria con matemática real (`Intl.DateTimeFormat` + cálculo de offset), verificada con un caso de prueba end-to-end contra la base de datos real (no mockeada).

Verificado con un flujo completo automatizado contra la base de datos de producción: registro → crear servicio → configurar disponibilidad → reservar como cliente en un contexto de navegador separado → verificar que la reserva aparece en el panel → intentar reservar el mismo horario de nuevo (se bloquea correctamente) → cancelar → confirmar que el horario vuelve a estar disponible.

## Stack

Next.js 16 (App Router, Route Handlers), TypeScript, Tailwind CSS 4, React 19, Neon Postgres (`@neondatabase/serverless`), `bcryptjs`, `jose`.

## Estructura

- `lib/schema.sql` — esquema completo: tablas, índices, y la restricción `EXCLUDE` anti-doble-reserva.
- `lib/db.ts` — cliente de Neon.
- `lib/jwt.ts` / `lib/auth.ts` / `lib/session.ts` — sesión (JWT) y contraseñas (bcrypt), separados para que `proxy.ts` (Edge runtime) no cargue bcrypt.
- `lib/timezone.ts` — conversión de hora local ↔ UTC para una zona IANA arbitraria, sin dependencias.
- `lib/slots.ts` — cálculo de horarios disponibles: disponibilidad semanal menos reservas existentes menos horarios ya pasados.
- `proxy.ts` — protege `/dashboard/**`, redirige a `/login` sin sesión válida.
- `app/api/**` — endpoints de autenticación, servicios, disponibilidad, reservas (privados) y la API pública de reservas (`/api/public/[slug]/**`).
- `app/[slug]/page.tsx` + `components/BookingPageView.tsx` — la página pública de reservas.
- `app/dashboard/**` — panel del proveedor.

## Estado

Completo y funcional. Verificado con build, lint, y un flujo end-to-end completo contra la base de datos Neon real (no local ni mockeada), incluyendo el caso de doble-reserva y la restricción de base de datos que lo previene.

## Pendientes

Ninguno bloqueante. Posibles mejoras futuras: múltiples franjas horarias por día (turno mañana/tarde), notificaciones por correo al confirmar/cancelar, exportar reservas a CSV.
