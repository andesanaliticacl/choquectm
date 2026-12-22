# Plan ChoqueCTM

## Fases
1. **El núcleo que vende**: landing, guardar auto, inicio, compras (Lista → Comparar → Comprar → celebración) y servicios con tests.
2. **Personalización y retención**: garage con varios autos, ofertas por auto, recordatorios, salud, insignias.
3. **Ecosistema**: tienda con 3 pestañas, emergencia, perfil.
4. **Preparación técnica**: Supabase sin activar, interfaces de patente y pago, README.

## Rutas
| Ruta | Qué es |
|---|---|
| `/` | Portada: buscador, marcas, servicios y comparador |
| `/guardar-auto` | Onboarding en 3 pasos (`?editar=<id>` para editar) |
| `/sumate` | Formulario para sumar un servicio, tienda o colaboración |
| `/ayuda` | Cómo funciona, checklist y partners |
| `/garage` | Mis autos, salud, recordatorios e historial |
| `/recordatorios` | Fechas y mantenciones del auto activo |
| `/tienda` | Búsqueda con filtros, Servicios y Accesorios (`?tab=`, `?q=`, `?marca=`, `?categoria=`, `?tienda=`) |
| `/tienda/[partId]` | Ficha de la pieza |
| `/compras` · `/compras/comparar` · `/compras/comprar` · `/compras/listo/[id]` | Flujo de compra |
| `/emergencia` | "Quedé en pana" |
| `/perfil` | Datos, preferencias e insignias |

## Modelos (`types/index.ts`)
`Vehicle`, `Store`, `Part` (la pieza), `Offer` (el precio de una tienda para una pieza, con su `Fitment`),
`ListItem`, `Order`, `Reminder`, `Preferences`.

La compatibilidad se evalúa **por oferta**, no por pieza: dos tiendas pueden llamar "radiador" a cosas distintas.

## Flujo de datos
UI → `AppStateContext` → repositorios (interfaces) → mock en memoria o Supabase.
Los cálculos viven en `services/` y `utils/`, sin React.
