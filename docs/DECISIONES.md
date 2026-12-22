# Decisiones

1. **No se encontró una versión anterior** del proyecto en el equipo. Se partió de cero.
2. **Marca.** `logo.webp` es el logo original sin fondo. El isotipo (sin cartel) se redibujó a partir de él. `npm run brand` los regenera.
3. **El seed parte con el Symbol guardado y el carro vacío.** Si se ingresa la misma patente, se actualiza ese auto en vez de duplicarlo.
4. **Ahorro calculado = $46.450, no $57.900.** Con las cotizaciones del seed y la regla 6.3 (mismas piezas, sin incluir las "por verificar"), ese es el resultado. $57.900 se usa solo en la historia del fundador, nunca como cálculo de la app.
5. **Vigencia de Bolomey.** Se sabe que dura 2 días, pero no la fecha de la cotización. Se muestra la duración y se pide confirmar, sin inventar un vencimiento.
6. **"Cotizado para" no es "incompatible con otros".** Las tiendas confirmaron las piezas para 2018 (y algunas para un motor). Para otro año o motor el resultado es "Por verificar". Una fase distinta sí es incompatible.
7. **Con máximo de tiendas se prioriza cubrir más piezas** y después el menor costo. Si solo se mirara el costo, ganaría comprar menos.
8. **WhatsApp solo donde hay número confirmado** (Bolomey). A las demás tiendas se les llama. Los servicios sin contacto abren WhatsApp para que la persona elija a quién enviarlo.
9. **Ofertas de Repuestos Coroca**: cuatro, con precios redondos y etiqueta de demostración. Los accesorios no muestran precio.
10. **Recordatorios sin dato** (revisión técnica, kilometraje) parten vacíos: se le piden al usuario en vez de inventarlos.
11. **Contraste**: el verde y el ámbar del brief no alcanzan AA como texto sobre blanco. Se usan en fondos e íconos, con un tono más oscuro para el texto.
12. **Al confirmar un pedido**, las piezas compradas salen de la lista y quedan las pendientes.
13. **Componentes estilo shadcn/ui** escritos en el repo sobre Radix, sin su CLI, para aplicar el estilo cartoon.
14. **Partner primero, con límite.** Repuestos Coroca encabeza la tienda si es compatible y su precio está a 5% o menos del mejor. En la compra, solo gana si empata en precio.
15. **Botón "Quedé en pana"**: en móvil se reduce a su ícono al bajar y en la compra, para no tapar los botones principales.
16. **Portada tipo tienda.** `/` muestra buscador, marcas, servicios y comparador. La explicación (pasos, historia, checklist) vive en `/ayuda`, tras el botón "?".
17. **Navegación de 3**: Inicio, Mi Garage y Carro. Reemplaza los 5 ítems del brief. Perfil y ayuda van arriba; salud y recordatorios, en Mi Garage.
18. **Marcas**: carrusel con el logo de cada una, sin contar piezas ni decir "A pedido". La lista está en `components/brand/car-brands.ts` y **el dueño debe confirmar con cuáles trabaja**. Los trazos vienen de simple-icons (CC0); los logos siguen siendo marcas registradas.
19. **Buscar para otro auto** no agrega al carro del auto activo: se ofrece guardar ese auto.
20. **Estilo garage antiguo en vez de 8 bits.** Pedido del dueño: reemplaza la sección 2 del brief. Fondo crema, rojo y petróleo junto al amarillo del logo, títulos en Alfa Slab One, detalles en Yellowtail, ilustraciones propias en `components/brand/art.tsx` y medidor análogo para la salud del auto.
21. **Sumar un negocio** (`/sumate`): el formulario arma un mensaje y abre el correo (o WhatsApp, si se llena el número). No guarda datos en la página. Los datos de contacto van en `config/contact.ts`; lo vacío no se muestra.
22. **Versión publicada sin auto de ejemplo.** En `next build` los visitantes parten sin auto ni nombre; el Symbol del fundador solo aparece en desarrollo y tests.
23. **Guardado sin registro.** Al guardar algo por primera vez se crea un usuario anónimo de Supabase. Su sesión queda en el `localStorage` del navegador: única excepción a la regla del brief, porque sin ella no se puede reconocer a la persona al volver. No se comparte entre dispositivos.
24. **Borrar mis datos** en el perfil elimina al usuario y todo lo suyo en cascada.
25. **Inicio tipo vitrina** (ideas de Knasta y SoloTodo): categorías como afiches, fila de repuestos con "Desde" y tarjetas de los partners. No hay "Hasta X%" ni "Lo más cotizado" porque no existen datos reales que lo respalden. Sin auto guardado, cada precio dice para qué auto se cotizó. Las tiendas que no son partner no salen en el inicio, solo al comparar precios.
26. **Canal de WhatsApp antes que grupo:** en un grupo todos ven los números de todos. El enlace va en `whatsappChannel` (`config/contact.ts`); mientras esté vacío, el cuadro dice "Próximamente".
27. **Modo demostración** (`/demo`, enlace discreto al final del perfil): muestra la página llena o vacía para venderla. Vive en memoria, nunca toca la base de datos ni los datos del visitante, se borra al recargar y siempre lleva un aviso.
28. **Servicios sin partner** (hoy limpieza y grúa): dicen "Pronto" y no se cotizan; invitan a ofrecerlos con el formulario ya llenado. Al sumar un partner, se cambia `SERVICES` en `features/home/home.tsx` y `OPEN_SERVICES` en `features/store/store.tsx`.
