# Hikepoint · Frontend de eventos e invitados

Aplicación web para consultar eventos e invitados e importar invitados desde un archivo CSV, con el avance de la carga en pantalla. Está construida con Next.js, TypeScript, Tailwind CSS y shadcn/ui.

Backend: [hikepoint-events-project-backend](https://github.com/GM4nn/hikepoint-events-project-backend)

## Levantar en local

### Requisitos

- Node.js 20.9 o superior (incluye npm)
- Git
- El backend corriendo en local, con su API en el puerto `8000` y el servidor SSE en el `8001`. Los pasos están en el README del backend.

### 1. Clonar el repositorio

```bash
git clone https://github.com/GM4nn/hikepoint-events-project-frontend.git
cd hikepoint-events-project-frontend
```

### 2. Instalar las dependencias

```bash
npm install
```

### 3. Variables de entorno (opcional)

Si el backend corre en las direcciones por defecto, este paso se puede omitir. Para usar otras, se crea el archivo `.env.local` en la raíz del proyecto:

```properties
API_URL=http://127.0.0.1:8000
SSE_URL=http://127.0.0.1:8001
```

Las direcciones van sin `/` al final. Después de cambiarlas se debe reiniciar el servidor.

### 4. Iniciar el servidor de desarrollo

```bash
npm run dev
```

La aplicación queda disponible en http://localhost:3000.

### Comandos útiles

| Comando | Qué hace |
|---|---|
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera la versión de producción |
| `npm run start` | Sirve la versión generada |
| `npm run lint` | Revisa el código |

## Cómo se conecta con el backend

El navegador no llama directo al backend: Next.js reenvía las peticiones según las reglas de `next.config.ts`.

| El navegador pide | Se reenvía a |
|---|---|
| `/backend/...` | `API_URL` |
| `/sse/<canal>` | `SSE_URL` |

