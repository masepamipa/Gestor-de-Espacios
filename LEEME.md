# ARCH Campo v15.4

## Despliegue como PWA (recomendado)
Sube TODA esta carpeta a un hosting con HTTPS (GitHub Pages, Netlify, tu servidor…).
Abre `index.html` una vez con conexión (así se guardan en caché Tailwind, ExcelJS, JSZip, pdf.js y la fuente)
y en la tablet usa "Añadir a pantalla de inicio". A partir de ahí funciona sin cobertura.

## Un solo archivo
`index-standalone.html` funciona igual que tu versión anterior (sin modo offline ni instalación).

## Estructura
- `js/utils.js`    avisos (toast), confirmaciones, ids
- `js/security.js` PIN con hash PBKDF2, tokens firmados HMAC, bloqueo por intentos
- `js/storage.js`  autoguardado IndexedDB, copias rotativas, backups, asociación PDF
- `js/app.js`      resto de la aplicación
- `sw.js`          service worker (cambia VERSION en sw.js y en index.html al publicar una versión nueva)
