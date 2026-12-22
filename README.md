# ChoqueCTM

El todo en uno de tu auto en Chile: guardas tu auto una vez y ves repuestos, ofertas y servicios solo para él.

## Empezar
```
npm install
npm run dev
```
Abre http://localhost:3000. Sin base de datos configurada, los datos viven en memoria y vuelven al seed al recargar.

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` / `build` / `start` | Desarrollo, compilación y producción |
| `npm test` | Tests (Vitest) |
| `npm run lint` · `npm run typecheck` | Calidad |
| `npm run brand` | Regenera los SVG de la mascota |
| `npm run seed:sql` | Regenera `supabase/seed.sql` y `setup.sql` |

## Arquitectura
```
app/          rutas
components/   UI reutilizable y marca
features/     pantallas por módulo
contexts/     estado global
services/     compatibilidad, optimizador, recordatorios, mensajes; interfaces de patente y pago
repositories/ interfaces de datos y selector mock | supabase
mock/         seed e implementación en memoria
supabase/     cliente, esquema, permisos, seed e implementación
```
La compatibilidad y el optimizador son funciones puras en `services/`, con tests. Para cambiar tiendas, precios o contactos, edita `mock/seed.ts`.

Más detalle en [PLAN](docs/PLAN.md), [DECISIONES](docs/DECISIONES.md) y [UX](docs/UX.md).

## Publicar
Cada `git push` a `main` se publica en https://choquectm.vercel.app. La versión publicada parte sin auto de ejemplo.

## Base de datos (Supabase)
Sin variables, los datos viven en memoria. Para guardarlos:
1. Crea un proyecto en Supabase.
2. En **SQL Editor**, pega y ejecuta `supabase/setup.sql` completo.
3. En **Authentication → Sign In / Providers**, activa **Anonymous sign-ins**.
4. En Vercel agrega `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y vuelve a publicar.

Con la base activa, los precios y tiendas se editan en Supabase (**Table Editor**), no en `mock/seed.ts`.

## Conectar servicios
- **Patentes**: implementa `PlateLookupService` en `services/plateLookup.ts`.
- **Pagos**: implementa `PaymentService` (`services/payment.ts`) en el servidor y recalcula ahí el monto.

## Pendiente
- Contacto, dirección y horarios de Repuestos Coroca y Garage Roberto Espinoza.
- Partners de grúa y lavado, y política de devolución.
