# Garcia's Tropical House

Página única en español con React, TanStack Start, Vite y Nitro para Node.js 24. Diseño de referencia: https://garciatropicalhouses.com/.

## Desarrollo

Requiere Node.js 24 o posterior.

```sh
npm ci
npm run dev
npm test
npx tsc --noEmit
npm run build
```

El servidor compilado se inicia con `node .output/server/index.mjs`.

## Reservas

El formulario valida en cliente y servidor y guarda las solicitudes en SQLite mediante `node:sqlite`. No requiere servicios externos. En desarrollo usa `data/reservations.sqlite` (excluido de Git).

En producción configura **RESERVATIONS_DB_PATH** en las variables de entorno de la aplicación cPanel; por ejemplo `/home/garciatropical/data/reservations.sqlite`. La ruta debe ser absoluta, privada, escribible por la aplicación y estar fuera de `public_html`, del repositorio y de `.output`. Sin esta configuración, el formulario muestra error y no indica éxito. Respalda este archivo como parte de las copias de seguridad del servidor.

El propietario puede consultar/exportar las solicitudes desde el servidor con `npm run reservations:export`, usando la misma variable de entorno. Produce JSON con los datos de contacto; guárdalo en un lugar privado. Cada solicitud guardada genera un aviso a contacto@garciatropicalhouses.com con CCO a florgarcia0406@gmail.com. Responder al aviso dirige la respuesta al huésped. Si SMTP falla, la solicitud permanece guardada, se registra su referencia y el formulario informa del fallo de notificación; no hay reintentos automáticos.

Los registros del proveedor anterior no se migran automáticamente. Deben exportarse e importarse aparte antes de cerrar la cuenta anterior.

## Despliegue cPanel

`.cpanel.yml` conserva el script de despliegue existente. Instala con `npm ci`, ejecuta las comprobaciones y genera `.output` con el preset Node. Configura la ruta de SQLite antes de desplegar. La base permanece fuera de los directorios reemplazados por cada despliegue.

Los cambios de esta copia local no publican ni desconectan integraciones externas de la cuenta o del repositorio remoto.

## Correo SMTP en cPanel

Configuración confirmada para esta cuenta: `SMTP_HOST=mail.garciatropicalhouses.com`, `SMTP_PORT=465`, `SMTP_USER=contacto@garciatropicalhouses.com` y `SMTP_FROM=contacto@garciatropicalhouses.com`. Define `SMTP_PASS` directamente en cPanel con la contraseña de ese buzón. Los destinatarios permanecen en contacto@garciatropicalhouses.com y CCO florgarcia0406@gmail.com.

Configura SMTP_HOST, SMTP_PORT (465 con TLS o 587 con STARTTLS), SMTP_USER, SMTP_PASS y SMTP_FROM en las variables de entorno de la aplicación Node. Usa los datos de la cuenta emisora en cPanel → Cuentas de correo → Connect Devices / Configurar cliente de correo. No supongas el hostname: copia el servidor saliente que indique cPanel. SMTP_FROM debe ser una dirección autorizada para esa cuenta. Nunca pongas la contraseña en Git.

Reinicia la aplicación tras guardar las variables. Con esas mismas variables disponibles en la terminal del entorno Node, ejecuta `npm run mail:verify` para comprobar conexión y autenticación, y `npm run mail:test` para enviar un mensaje identificado como prueba a ambos destinatarios. Activar el entorno virtual no garantiza que la terminal herede las variables configuradas en el panel. La aceptación SMTP no demuestra entrega: confirma la recepción en ambas bandejas.

La prueba técnica no crea una reserva. Documentación del transporte: https://nodemailer.com/smtp
