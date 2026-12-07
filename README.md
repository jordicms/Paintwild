# Paintwild

Juego de dibujar para el navegador. Sin instalación ni dependencias: abre `index.html`.

## Qué trae

- **44 plantillas**: 33 dibujos para colorear y 11 generadores infinitos (mandala, vidriera, laberinto, ciudad, monstruo sorpresa…) que dan un dibujo distinto cada vez que pulsas el dado.
- **10 lienzos en blanco**: blanco, crema, cuaderno, cartón, negro, cielo nocturno, atardecer, pizarra, plano azul y «rasca y descubre».
- **62 pinceles**, entre ellos 26 animados (los 6 de abajo más chispas, electricidad, lava, cometas, corazones que laten, hormigas, telaraña viva, agua, hierba al viento, viento, nube de lluvia, nieve, burbujas que suben, luciérnagas, peces, olas, humo, hojas de otoño, mariposas y aurora boreal) y 8 de tela (lana, escocesa, vaquera, estampado, seda, encaje, punto de cruz, costura) y 6 pinturas animadas que siguen moviéndose en el lienzo (río de color, luces, desfile, serpiente, latido de neón, llamas). Además: tinta, caligrafía, acuarela, tiza, spray, neón, cinta arcoíris, tubo 3D, telaraña, pelo, enredadera que crece sola, lluvia de flores, fuego, rayo, pintura que gotea, fuegos artificiales, burbujas, estrellas, corazones, pegatinas, purpurina, galaxia, píxeles, confeti, ojos saltones que siguen al puntero, dedo, goma y cubo mágico.
- **Simetrías**: espejo, cuatro esquinas, molinillo y caleidoscopio de 6, 8 y 12.
- **Sin salirse**: en las plantillas el pincel se queda dentro de la zona donde empiezas.
- **Colorear solo**: rellena todo el dibujo con una paleta al azar.
- **Locuras**: derretir, remolino, caleidoscopio, explosión, psicodelia, glitch, espejo, mosaico y ondas.
- **Música**: pintar toca notas según la altura del trazo.
- **Reto** con cuenta atrás, **modo caos**, **repetición** a cámara rápida (con grabación en vídeo) y **galería** guardada en el dispositivo.
- **Guardar y compartir**: imagen PNG o **animación GIF** (bucle de las pinturas animadas, o cámara rápida de cómo se pintó), con botón de compartir (WhatsApp, etc.) y de descargar.
- **Aprende a dibujar**: 29 lecciones para peques de 3 a 8 años (trazos, formas, dibujos con formas y paso a paso), explicadas con voz y con una guía animada sobre el lienzo.

## Como app

Es una PWA: desde el móvil se puede añadir a la pantalla de inicio y abre a pantalla completa, también sin conexión (`manifest.webmanifest` y `sw.js`). Al publicar cambios, sube el número de `CACHE` en `sw.js`.

## Estructura

- `js/icons.js` iconos vectoriales de la interfaz

- `js/core.js` utilidades y estado
- `js/templates.js` dibujos, generadores y papeles
- `js/brushes.js` pinceles
- `js/app.js` motor de trazo, relleno, efectos e interfaz
