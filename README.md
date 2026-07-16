# Nestly

PWA para organizar las tareas de limpieza y la lista de la compra de una casa compartida. Sin login: cada casa tiene un código y un enlace/QR de invitación para que se una el resto.

## Desarrollo

```bash
pnpm install
pnpm dev
```

## Comandos

- `pnpm dev` — servidor de desarrollo
- `pnpm build` — type-check (`tsc -b`) + build de producción
- `pnpm preview` — sirve el build de producción localmente
- `pnpm typecheck` — solo type-check

## Estructura

```
src/
  app/App.tsx        Router raíz
  pages/              Páginas por ruta (landing, onboarding, casa)
  components/ui/      Componentes shadcn/ui
  components/qr/      Generación y escaneo de QR
  lib/house/          Capa de datos local (houses, members, tasks, compra)
  styles/             Tema y estilos globales (Tailwind v4)
```

## Estado actual

Los datos de cada casa (tareas, compra, miembros) se guardan en `localStorage` de cada dispositivo — todavía no hay sincronización en tiempo real entre los miembros de una casa. El código/QR de invitación ya funciona para entrar sin registro; la sincronización entre dispositivos es el siguiente paso.
