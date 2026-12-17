# MateCode

MateCode es una aplicación web para que cada persona gestione sus propias tareas. Permite registrarse e iniciar sesión, crear y administrar tareas guardadas en Cloud Firestore y enviar por email un resumen con su estado.

## URL de producción

https://proyecto-m4-blush.vercel.app

## Decisiones de arquitectura

- **Interfaz:** React y TypeScript forman una SPA (una aplicación que actualiza la pantalla sin recargar cada página). Vite prepara la aplicación para desarrollo y producción.
- **Autenticación y datos:** Firebase Authentication gestiona las sesiones y Cloud Firestore guarda las tareas. Cada tarea tiene un `userId`; las consultas filtran por ese identificador para mostrar solamente las tareas de la persona autenticada.
- **Rutas privadas:** las páginas de tareas requieren una sesión iniciada. El servidor también comprueba el token de Firebase, así que no confía únicamente en las protecciones visuales del navegador.
- **Servidor:** los archivos de `api/` son funciones de Vercel. El navegador les envía el token de sesión, pero las credenciales privadas de Firebase Admin y AWS permanecen del lado del servidor.
- **Email:** Amazon SES inicia y consulta la verificación de direcciones y envía el resumen. El remitente debe estar verificado y autorizado en IAM. Mientras la cuenta SES esté en Sandbox, cada destinatario también debe verificar su dirección antes de recibir emails.
- **Pruebas:** Vitest y Testing Library cubren funciones, componentes y endpoints. Firebase y AWS se simulan en las pruebas para no depender de servicios externos.

## Cómo se usó la IA durante el desarrollo

La IA se utilizó como asistente de desarrollo, no como una función incluida en la aplicación para sus usuarios. Ayudó a entender partes del proyecto, explorar el código existente, proponer implementaciones pequeñas, redactar pruebas y analizar errores concretos de compilación, ejecución y configuración de AWS.

Fue más efectiva cuando se le proporcionaron el objetivo preciso, el archivo o el mensaje de error relevante y el contexto de la decisión. Por ejemplo, revisar el error de Vercel permitió distinguir un problema de permisos de AWS de un problema en el botón de la interfaz.

Buenas prácticas aprendidas durante su uso:

- Revisar el código sugerido y entenderlo antes de aceptarlo.
- Hacer cambios pequeños y relacionados con un único objetivo.
- Ejecutar compilación, lint y pruebas después de los cambios.
- Usar los registros reales para investigar fallos en producción, en vez de adivinar la causa.
- No pegar ni guardar en el código claves de AWS, tokens o credenciales privadas de Firebase.
- Mantener una alternativa de texto simple junto al email HTML, porque algunos lectores no muestran contenido con formato.

## Instalación y desarrollo local

Se necesita Node.js y npm.

1. Cloná el repositorio e ingresá a su carpeta:

   ```bash
   git clone https://github.com/226563/Proyecto-M4.git
   cd Proyecto-M4
   ```

2. Instalá las dependencias:

   ```bash
   npm install
   ```

3. Copiá `.env.example` a `.env` y completá las variables públicas de Firebase para el frontend. En PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   En macOS o Linux:

   ```bash
   cp .env.example .env
   ```

4. Iniciá la aplicación web:

   ```bash
   npm run dev
   ```

Para probar también las funciones de Vercel en local, vinculá el proyecto con Vercel, descargá las variables de entorno a `.env.local` y ejecutá:

```bash
npx vercel link
npx vercel env pull .env.local
npx vercel dev
```

Los archivos `.env`, `.env.local` y otros archivos de entorno están ignorados por Git. No los subas al repositorio.

## Variables de entorno

Completá `.env.example` como referencia. En producción, configurá las variables desde **Vercel → Project Settings → Environment Variables**.

### Firebase para el frontend

Estas variables se usan en el navegador para conectar la aplicación con Firebase:

- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`

La configuración web de Firebase no reemplaza las reglas de seguridad de Firestore. Las credenciales de administrador sí son privadas y nunca deben tener prefijo `VITE_`.

### Firebase Admin y AWS SES: solo servidor

- `FIREBASE_SERVICE_ACCOUNT_JSON`: JSON de la cuenta de servicio de Firebase, como una sola línea. Lo usa Firebase Admin para comprobar sesiones y acceder a Firestore desde las funciones de Vercel.
- `AWS_REGION`: región de AWS donde está configurado SES, por ejemplo `us-east-1` si esa es la región de tu cuenta.
- `AWS_ACCESS_KEY_ID`: identificador de la credencial IAM usada por el servidor.
- `AWS_SECRET_ACCESS_KEY`: secreto de esa credencial IAM.
- `AWS_SES_FROM_EMAIL`: dirección remitente verificada en SES y autorizada por la política IAM de envío.

No compartas estos valores ni los guardes en el código. En SES Sandbox, los emails solo se pueden enviar a destinatarios cuya dirección esté verificada. Para enviar a destinatarios no verificados, AWS debe habilitar el acceso de producción.

## Flujo de verificación y envío de emails

### Verificar la dirección del usuario

1. La persona inicia sesión y pulsa **Verificar correo**.
2. El frontend llama a `POST /api/email-verification` y adjunta el token de Firebase.
3. La función de Vercel comprueba el token y obtiene el correo desde la cuenta autenticada; no acepta una dirección arbitraria enviada por el navegador.
4. Si SES todavía no tiene esa identidad verificada o pendiente, la función solicita la verificación. SES envía su propio enlace al correo de la persona.
5. Al abrir el enlace, SES confirma la dirección. La interfaz consulta el estado y muestra **Validado** cuando AWS informa que la verificación se completó.

### Enviar el resumen de tareas

1. La persona pulsa **Enviar resumen por email**.
2. El frontend llama a `POST /api/send-summary` con su token de Firebase.
3. La función valida la sesión, obtiene el correo desde Firebase Admin y comprueba que esté verificado en SES.
4. Busca en Firestore las tareas cuyo `userId` coincide con la persona autenticada.
5. Construye el resumen en HTML y también en texto simple, y lo envía con SES desde `AWS_SES_FROM_EMAIL` hacia el correo de esa persona.

Los permisos IAM de verificación (`ses:VerifyEmailIdentity` y `ses:GetIdentityVerificationAttributes`) y los permisos de envío (`ses:SendEmail` y, si se usa, `ses:SendRawEmail`) deben configurarse en el usuario IAM usado por Vercel. El permiso de envío debe autorizar la identidad remitente configurada en `AWS_SES_FROM_EMAIL`.

## Comprobaciones

```bash
npm run build
npm run lint
npm test
```
