# Nestly

PWA para organizar las tareas de limpieza y la lista de la compra de una casa compartida. Sin login: cada casa tiene un código y un enlace/QR de invitación para que se una el resto.

## Desarrollo

```bash
pnpm install
cp .env.local.example .env.local   # rellena con tu proyecto de Supabase, ver abajo
pnpm dev
```

## Configurar Supabase (sincronización entre dispositivos)

Los datos (tareas, zonas, miembros, premios...) se sincronizan en tiempo real vía Supabase. Sin esto configurado, la app falla al arrancar.

1. Crea una cuenta y un proyecto gratis en [supabase.com](https://supabase.com).
2. En el proyecto, ve a **SQL Editor** → **New query**, pega el contenido de [`supabase/schema.sql`](supabase/schema.sql) y ejecútalo. Crea las tablas, las funciones de acceso, las políticas RLS y activa el tiempo real. Si vuelves a ejecutarlo tras un cambio, es idempotente: primero elimina las políticas antiguas y luego crea las nuevas.
3. Ve a **Authentication > Sign In / Providers** y activa **Anonymous Sign-Ins**. Sin esto, crear o unirse a una casa fallará: cada dispositivo abre una sesión anónima invisible (sin pantalla de login) que es lo que permite que Postgres compruebe "quién ha canjeado el código de esta casa".
4. Ve a **Project Settings > Data API** y copia la **Project URL** y la **anon public key**.
5. Copia `.env.local.example` a `.env.local` y rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` con esos valores.
6. Si despliegas en Vercel, añade esas mismas dos variables en la configuración del proyecto (Settings > Environment Variables).

No hay pantalla de login: el código de la casa (generado con `crypto.getRandomValues`, no adivinable) sigue siendo la única llave que necesitas pegar o escanear. Pero a nivel de base de datos ya no basta con conocer la clave pública `anon` para leer o escribir cualquier casa: crear/unirse a una casa pasa por las funciones `create_house()`/`join_house()`, que registran la sesión anónima de ese dispositivo en `house_access`; el resto de tablas (tareas, zonas, miembros, premios, canjes) solo son visibles para sesiones que aparezcan ahí. Lo único que sigue siendo público solo con la clave `anon` es el nombre de una casa dado su código exacto (necesario para la vista previa de "unirse a esta casa" antes de confirmar) — nunca sus tareas, miembros ni historial.

## Notificaciones de tareas pendientes (opcional)

Cada mañana (9:00, hora de España), quien active el interruptor en su Perfil recibe un aviso con cuántas tareas tiene pendientes hoy. Solo funciona con la PWA instalada (añadida a la pantalla de inicio) — es un requisito de las notificaciones push, no algo que se pueda evitar.

1. Genera un par de claves: `npx web-push generate-vapid-keys`.
2. Añade `VITE_VAPID_PUBLIC_KEY` (la clave pública) a `.env.local` y, si despliegas, a las variables de entorno de Vercel.
3. Instala la [CLI de Supabase](https://supabase.com/docs/guides/cli), luego `supabase login` y `supabase link --project-ref TU-PROJECT-REF`.
4. `supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:tu@email.com` (las claves del paso 1; la pública es la misma que en `.env.local`).
5. `supabase functions deploy daily-task-reminders`.
6. En el SQL Editor, ejecuta tu `supabase/cron-setup.sql` local (activa `pg_cron`/`pg_net`, guarda la `service_role` key en Vault, y programa la comprobación horaria).

El propio archivo `cron-setup.sql` trae los pasos detallados y comentados. Es la única parte de la app con un componente de servidor: una Edge Function que se despierta cada hora, comprueba si son las 9:00 en Madrid (ajustándose solo al horario de verano) y, si es así, manda el aviso a quien tenga tareas pendientes ese día.

## Comandos

- `pnpm dev` — servidor de desarrollo
- `pnpm build` — type-check (`tsc -b`) + build de producción
- `pnpm preview` — sirve el build de producción localmente
- `pnpm typecheck` — solo type-check
- `pnpm lint` — ESLint

## Estructura

```
src/
  App.tsx              Router raíz
  sw.ts                Service worker (precache + notificaciones push)
  pages/               Páginas por ruta (landing, onboarding, casa)
  components/ui/       Componentes shadcn/ui
  components/house/    Piezas de UI compartidas de la casa (tarjetas, avatares...)
  components/qr/       Generación y escaneo de QR
  lib/house/           Modelo de datos: remote.ts (Supabase), localDevice.ts (solo
                       este dispositivo: casas conocidas y perfil activo), useHouse.ts
                       (hooks React con tiempo real), stats.ts, recurrence.ts, calendar.ts
  lib/supabase/        Cliente de Supabase y sesión anónima
  lib/push/            Suscripción del navegador a notificaciones push
  index.css            Tema y estilos globales (Tailwind v4)
supabase/schema.sql       Esquema SQL a ejecutar en el proyecto de Supabase
supabase/cron-setup.sql   Programa el aviso diario de tareas pendientes
supabase/functions/       Edge Function que manda las notificaciones push
```

## Estado actual

Sincronización en tiempo real entre dispositivos vía Supabase. Lo único que vive solo en cada dispositivo es qué casas conoce (para la lista "Tus casas") y qué miembro eres tú en cada una — todo lo demás es compartido. Notificaciones push diarias opcionales (ver arriba).
