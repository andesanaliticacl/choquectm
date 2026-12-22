# ChoqueCTM

El todo en uno de tu auto en Chile: guardas tu auto una vez y ves repuestos, ofertas y servicios solo para él.

## Empezar
```
npm install
npm run dev
```
Abre http://localhost:3000. Parte en modo mock: los datos viven en memoria y vuelven al seed al recargar.

## Comandos
| Comando | Qué hace |
|---|---|
| `npm run dev` / `build` / `start` | Desarrollo, compilación y producción |
| `npm test` | Tests (Vitest) |
| `npm run lint` · `npm run typecheck` | Calidad |
| `npm run brand` | Regenera los SVG de la mascota |
| `npm run seed:sql` | Regenera `supabase/seed.sql` desde `mock/seed.ts` |

## Arquitectura
```
app/          rutas
components/   UI reutilizable y marca
features/     pantallas por módulo
contexts/     estado global
services/     compatibilidad, optimizador, recordatorios, mensajes; interfaces de patente y pago
repositories/ interfaces de datos y selector mock | supabase
mock/         seed e implementación en memoria
supabase/     cliente, esquema, seed e implementación (sin activar)
```
La compatibilidad y el optimizador son funciones puras en `services/`, con tests. Para cambiar tiendas, precios o contactos, edita `mock/seed.ts`.

Más detalle en [PLAN](docs/PLAN.md), [DECISIONES](docs/DECISIONES.md) y [UX](docs/UX.md).

## Publicar en Netlify
La configuración está en `netlify.toml`. No necesita variables: sin `NEXT_PUBLIC_DATA_SOURCE` usa el modo mock.
```
npx netlify-cli login
npx netlify-cli deploy --prod
```
El plan gratis de Vercel es solo para uso no comercial; por eso se eligió Netlify.
La versión publicada parte sin auto de ejemplo. Para revisarla: `npm run build` y `npm start`.

## Pasar de mock a Supabase
La implementación compila, pero **no se ha probado contra un proyecto real**.
1. Crea un proyecto y ejecuta `supabase/schema.sql` y luego `supabase/seed.sql`.
2. Construye el inicio de sesión: las políticas RLS exigen un usuario autenticado.
3. Copia `.env.example` a `.env.local`, completa la URL y la anon key, y pon `NEXT_PUBLIC_DATA_SOURCE=supabase`.
4. Prueba las políticas RLS con dos usuarios distintos.

## Conectar servicios
- **Patentes**: implementa `PlateLookupService` en `services/plateLookup.ts`.
- **Pagos**: implementa `PaymentService` (`services/payment.ts`) en el servidor y recalcula ahí el monto.

## Pendiente
- Contacto, dirección y horarios de Repuestos Coroca y Garage Roberto Espinoza.
- Partners de grúa y lavado, y política de devolución.
