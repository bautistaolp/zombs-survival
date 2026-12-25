# Survival — prototipo 2D

Primer prototipo jugable inspirado en los juegos .io de supervivencia 2D.

## Qué incluye
- Mapa 2D verde con cámara que sigue al personaje.
- Personaje circular.
- Movimiento con WASD o flechas.
- Joystick táctil en celulares.
- Árboles y piedras como recursos.
- Recolección con E en PC o botón táctil.
- Contador de madera y piedra.

## Cómo ejecutarlo en tu computadora
1. Instalá Node.js LTS desde https://nodejs.org/
2. Descomprimí el ZIP.
3. Abrí una terminal dentro de la carpeta `zombs-survival`.
4. Ejecutá:
   ```bash
   npm install
   npm run dev
   ```
5. Abrí en el navegador la dirección local que muestra Vite.

## Publicarlo en Vercel
1. Subí esta carpeta a un repositorio nuevo de GitHub.
2. En Vercel, importá ese repositorio.
3. Framework preset: Vite.
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Deploy.

## Importante
Esta es solamente la primera etapa: todavía no incluye multijugador, cuentas, clanes, bases, oleadas ni guardado online. Esas funciones se agregarán progresivamente.
