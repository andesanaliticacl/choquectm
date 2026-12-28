# Conectar la base de datos (una sola vez)

1. Entra a https://supabase.com, crea tu cuenta y un proyecto nuevo.
2. En el proyecto: **SQL Editor** > New query. Pega todo `supabase/schema.sql` y presiona **Run**.
3. Ve a **Project Settings > API** y copia la **URL del proyecto** y la clave **publishable** (o **anon**).
   Nunca uses la clave **secret / service_role**: con ella cualquiera podría leer tu base.
4. Abre `.env.local` y pégalas después del signo `=`:
   - `NEXT_PUBLIC_SUPABASE_URL=`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY=`
5. Reinicia la app (`npm run dev`). Si usas `npm run start`, primero `npm run build`.
6. Prueba: pide una grúa e inscríbete en Mi Garage. Deben aparecer en **Table Editor**
   en las tablas `solicitudes` y `pilotos`.

## Qué se guarda
- `solicitudes`: cada pedido de grúa, traslado o lavado, con nombre, teléfono, dirección y auto.
- `pilotos`: quienes se inscriben en el club (nombre, contacto, comuna y auto; sin patente ni VIN).

## Pendiente antes de publicar
- Política de privacidad y un correo donde pedir el borrado de datos (Ley 21.719).
- Protección contra envíos falsos (por ejemplo, un captcha): hoy cualquiera puede llenar el formulario.
