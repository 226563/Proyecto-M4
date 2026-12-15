# MateCode

Aplicación web para que cada persona gestione sus propias tareas. La sesión se maneja con Firebase, las tareas se guardan en Firestore y el resumen por email se envía desde una función segura de Vercel usando AWS SES. La interfaz tiene una identidad visual inspirada en MateCode, con fondo acuarelado, tarjetas color hueso y botones rosa claro.

## Preparar el proyecto en tu computadora

1. Instala las dependencias con `npm install`.
2. Copia `.env.example` y crea un archivo llamado `.env`.
3. Completa las variables `VITE_FIREBASE_*` con la configuración web de tu proyecto Firebase.
4. No completes las claves de AWS en el navegador ni agregues el prefijo `VITE_` a las variables privadas.
5. Inicia la web con `npm run dev`.

El envío de email necesita que la función de Vercel también esté activa. Para probarlo en tu computadora, inicia el proyecto con `npx vercel dev` en lugar de `npm run dev` y configura allí las variables privadas.

## Preparar el envío por email

El botón usa la sesión de Firebase para demostrar quién lo presionó. La función de Vercel comprueba esa sesión, busca las tareas de esa persona y pide a AWS SES que envíe el resumen a su propio email. Así, la pantalla no decide qué email recibe el resumen ni accede a las claves de AWS.

Configura estas variables privadas en Vercel, dentro de **Project Settings → Environment Variables**:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: contenido JSON de una cuenta de servicio de Firebase, en una sola línea. Firebase lo usa para que la función del servidor pueda comprobar la sesión y consultar las tareas.
- `AWS_REGION`: región donde está configurado AWS SES.
- `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY`: credenciales de AWS con permiso para enviar emails.
- `AWS_SES_FROM_EMAIL`: dirección remitente verificada en AWS SES.

AWS SES puede limitar inicialmente los envíos a direcciones verificadas. Antes de probar con otras direcciones, revisa si tu cuenta ya tiene permiso para enviar emails fuera de ese modo de prueba.

Las variables `VITE_FIREBASE_*` son la configuración pública que necesita la web para conectarse a Firebase. Las variables de cuenta de servicio y AWS son privadas: no las compartas, no las subas al repositorio y no les pongas el prefijo `VITE_`.

## Comprobaciones

- `npm run build`: comprueba los tipos y prepara la versión de producción.
- `npm run lint`: busca problemas de estilo y errores comunes.
- `npm test`: ejecuta las pruebas automáticas sin conectarse a Firebase ni AWS.
