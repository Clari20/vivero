# Inicio — Raíz, Vivero & Botánica

Guía para encender la página en tu computadora (Windows, CMD).

## 1. Preparación (una sola vez en cada computadora)

1. Abrí CMD (tecla Windows, escribí `cmd`, Enter).
2. Instalá fnm, el programa que maneja las versiones de Node:
   `winget install Schniz.fnm`
3. Cerrá CMD y abrilo de nuevo.
4. Instalá Node 24:
   `fnm install 24`

## 2. Descomprimir el proyecto

- **Primera vez:** clic derecho en el ZIP, **Extraer todo**, destino
  `D:\Clara\Documents\Paginas\vivero-completo`
- **Actualizar:** apagá la página (Ctrl + C), extraé el ZIP nuevo en esa misma carpeta y elegí
  **reemplazar los archivos**. Tus datos (`vivero.db` y la carpeta `media`) no vienen en el ZIP,
  así que se conservan. No borres la carpeta anterior.

## 3. Encender la página (cada vez)

Escribí los comandos de a uno:

1. `cd /d D:\Clara\Documents\Paginas\vivero-completo`
2. `FOR /f "tokens=*" %i IN ('fnm env --use-on-cd') DO CALL %i`
3. `fnm use 24`
4. `node -v` (tiene que empezar con `v24`)
5. `npx pnpm@10 install` (la primera vez y después de cada actualización; si pregunta, escribí `y`)
6. `npx pnpm@10 run local`

Cuando aparezca **Ready**, abrí en Chrome: http://127.0.0.1:3002

Dejá la ventana de CMD abierta. La primera carga demora un poco.

**Apagar:** Ctrl + C en la ventana de CMD.

## 4. Panel de administración

- Dirección: http://127.0.0.1:3002/panel
- Email: `admin@admin.com`
- Contraseña: `admin123`
- También podés entrar desde el ícono de usuario de la tienda (http://127.0.0.1:3002/cuenta):
  con esta cuenta te lleva directo al panel.
- Con la sesión iniciada, abajo de la tienda aparece la barra de administración
  (Panel, Editar productos, Cerrar sesión). Podés recorrer y comprar de prueba como un cliente.
- La cuenta se crea sola al encender la página. Si deja de entrar, apagá y volvé a encender:
  restablece la contraseña y la desbloquea.
- La sesión dura 8 horas. El botón con el ojo muestra u oculta la contraseña.
- **Editar productos** abre el editor con la misma sesión.
- **Cargar pedidos de ejemplo** agrega datos inventados para ver los gráficos. Se pueden borrar.

Esta cuenta es solo para probar en tu computadora. La contraseña es muy fácil de adivinar:
la página publicada no la crea: ahí el administrador sale de `ADMIN_EMAIL` y `ADMIN_PASSWORD` (sección 10).

### Pedidos y estados

En **Pedidos y estados** cambiás cada pedido a Preparando, Enviado (o "Listo para retirar" /
"Enviado al punto") o Entregado. Se puede filtrar por estado y se muestran los últimos 25.
El cliente ve el avance en su cuenta, dentro de **Mis pedidos**.

### Stock

- En **Control de stock** escribís la cantidad y tocás **Guardar** (uno por producto).
- Arriba del panel aparece una alerta cuando quedan 5 unidades o menos, o ninguna.
- Cada compra de prueba descuenta stock. Sin unidades, la tienda no deja comprar.
- Al actualizar, todos los productos existentes arrancan con **20 unidades**.
- Borrar un pedido desde el editor **no** devuelve las unidades: corregí el número a mano.
- Para pausar un producto sin tocar el stock, destildá **Disponible** en el editor.
- Los pedidos de ejemplo no descuentan stock.

## 5. Problemas comunes

| Mensaje | Qué hacer |
|---|---|
| `fnm no se reconoce` | Cerrá CMD y abrilo de nuevo. Si sigue, reiniciá la compu |
| `Missing script: local` | Estás en otra carpeta. Revisá el paso 3.1 |
| `Unsupported engine` o `node -v` muestra v22 | Repetí los pasos 3.2 y 3.3 en esa ventana |
| La tienda muestra productos viejos | Apagá, borrá la carpeta `.next` y volvé a encender |
| El inicio u otra página se ve rota después de actualizar | Apagá, borrá la carpeta `.next`, repetí los pasos 3.5 y 3.6 y recargá con Ctrl + F5 |
| `EADDRINUSE ... 3002` | Ya hay una página encendida. Cerrá la otra ventana de CMD |
| `No email adapter provided` | Es esperable: el envío de emails todavía no está configurado |

## 6. Archivos privados (no compartir ni subir a internet)

`vivero.db`, `media/`, `.secret` y cualquier archivo `.env` (por ejemplo `.env.local`).
El ZIP no los incluye, así que al actualizar se conservan.

## 7. Qué tiene hoy

- Tienda con 38 productos (interior, exterior, plantines, semillas, enredaderas, macetas y
  accesorios), buscador, filtros, favoritos, carrito y test verde
- Envíos a todo el país: se calculan por código postal en cada producto, en el carrito y en la compra.
  Domicilio (Correo Argentino o Andreani), 2 puntos de retiro por provincia o retiro en el local
- Cuentas de clientes, direcciones, historial de pedidos y contacto
- Panel con gráficos, editor de productos, estados de pedidos y control de stock
- Recuperar contraseña (falta configurar el envío de emails)
- Pagos con Mercado Pago en modo de prueba (aparece solo si cargás la clave, sección 9)
- Chatbot con Gemini, abajo a la derecha (aparece solo si cargás la clave, sección 9)
- Lista para publicar en Vercel (sección 10)

Los pagos, pedidos y envíos son de demostración. Las imágenes de los productos nuevos son
ilustraciones de muestra.

## 8. Envíos: qué es de ejemplo y cómo cambiarlo

- Precios, plazos, dirección del local y puntos de retiro son **inventados**. No consultan
  a Correo Argentino ni a Andreani.
- Envío gratis desde $60.000 solo en CABA y GBA (CP 1000 a 1899).
- La provincia se estima por los 4 números del código postal; puede fallar cerca de los límites.
- Todo se cambia en el archivo `src/lib/shipping.ts`.

## 9. Chatbot (Gemini) y pagos (Mercado Pago): claves

Las claves se guardan en un archivo privado llamado `.env.local`. Sin claves, la tienda anda igual:
simplemente no aparecen el chatbot ni la opción de Mercado Pago.

**Crear el archivo (una sola vez):**

1. En CMD, dentro de la carpeta del proyecto: `copy env.ejemplo .env.local`
2. Abrilo con `notepad .env.local`
3. Pegá cada clave después del signo `=`, sin espacios ni comillas. Guardá y cerrá.
4. Apagá la página (Ctrl + C) y encendela de nuevo (sección 3, pasos 5 y 6).

**Clave de Gemini (`GEMINI_API_KEY`):**

1. Entrá a https://aistudio.google.com/apikey con tu cuenta de Google.
2. Tocá **Create API key** y copiá la clave.
3. Si el chatbot dice que no encuentra un modelo, escribí en `GEMINI_MODEL` el nombre de uno
   que figure en https://ai.google.dev/gemini-api/docs/models (por ejemplo `gemini-2.5-flash`).

**Clave de Mercado Pago (`MP_ACCESS_TOKEN`):**

1. Entrá a https://www.mercadopago.com.ar/developers e **Ingresá** con tu cuenta de Mercado Pago.
2. Abrí **Tus integraciones** y creá una aplicación (para esta tienda, **Checkout Pro**).
3. Dentro de la aplicación, en el menú de la izquierda: **Pruebas > Credenciales de prueba**.
4. Copiá el **Access Token** de prueba. Se genera solo al crear la aplicación y también empieza
   con `APP_USR`: fijate de copiarlo de la sección de **prueba**.

**Cómo probar un pago:**

1. En **Tus integraciones > Cuentas de prueba** creá una cuenta de prueba **compradora**.
2. Abrí la tienda en una **ventana de incógnito**, comprá y elegí **Mercado Pago**.
3. En Mercado Pago entrá con la cuenta de prueba compradora (no con tu cuenta real) y pagá con
   una de las tarjetas de prueba de la documentación de Mercado Pago ("Tarjetas de prueba").
4. Al volver a la tienda, el pedido figura como **pagado**. Si cerrás la ventana antes de volver,
   queda **pendiente** y lo podés pagar de nuevo desde **Mi cuenta > Mis pedidos**.

Las claves son privadas: no las mandes por chat ni las subas a internet.

**Cosas para saber:**

- Un pedido de Mercado Pago sin pagar ya descontó stock (se corrige a mano desde el panel) y no
  cuenta como venta en los gráficos hasta que se paga.
- En tu computadora no hay avisos automáticos de Mercado Pago: el estado se confirma cuando
  el cliente vuelve a la tienda.
- El chatbot responde con el catálogo y los datos de envío de la tienda, y limita a 20 mensajes
  cada 10 minutos por visitante. Sus respuestas pueden fallar.

## 10. Publicar en internet con Vercel

Resumen de cómo queda: el código en **GitHub**, la página en **Vercel**, la base de datos en
**Turso** y las fotos en **Vercel Blob**. Todo tiene plan gratis. Según las condiciones de Vercel,
el plan gratis (Hobby) es para uso personal y sin fines comerciales: para un portfolio o una demo
sirve; si algún día vendés de verdad, hay que pasar a un plan pago.

Qué cambia al publicar: la base de datos de la página publicada **arranca vacía**, con los 38
productos de base. Lo que cargaste en tu computadora (productos nuevos, pedidos, cuentas) no se
copia. Los pedidos y cuentas de la página publicada son independientes de los de tu computadora.

### A. Preparar los datos (en un bloc de notas, privado)

1. **PAYLOAD_SECRET:** en CMD (con Node 24 activo, como en la sección 3) escribí:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   y copiá el texto largo que aparece.
2. **ADMIN_EMAIL:** tu email real. **ADMIN_PASSWORD:** una contraseña fuerte de al menos
   10 caracteres (no uses `admin123`). Con estos datos entrás al panel de la página publicada.

### B. Subir el código a GitHub

1. Instalá Git si no lo tenés: `winget install Git.Git`. Cerrá CMD y abrilo de nuevo.
2. Una sola vez: `git config --global user.name "Tu nombre"` y
   `git config --global user.email "tu@email.com"`
3. En https://github.com/new creá un repositorio **privado** llamado `vivero-raiz`, sin README ni
   otros archivos.
4. En CMD, dentro de la carpeta del proyecto (sección 3, paso 1), de a uno:
   - `git init`
   - `git add .`
   - `git status` (revisá que **no** aparezcan `vivero.db`, `.secret`, `.env.local` ni `media/`;
     si aparecen, frená y avisame)
   - `git commit -m "Vivero Raiz"`
   - `git branch -M main`
   - `git remote add origin https://github.com/TU-USUARIO/vivero-raiz.git`
   - `git push -u origin main` (se abre el navegador para iniciar sesión en GitHub)
5. **Si las fotos se ven rotas en la página publicada:** puede que Git las haya guardado con
   Git LFS (pasa si existe un archivo `.gitattributes`). Se arregla así, en CMD y en la carpeta
   del proyecto, de a uno:
   - `del .gitattributes`
   - `git rm -r --cached . -q`
   - `git add .`
   - `git cat-file -s :public/images/sansevieria.webp` (tiene que mostrar `22794`; si muestra
     `130`, todavía se guarda con LFS)
   - `git commit -m "Imagenes reales"`
   - `git push`

   Después Vercel vuelve a publicar y repara solo las fotos del catálogo.
6. **Para actualizar más adelante:** extraé el ZIP nuevo sobre la carpeta y corré
   `git add .`, `git commit -m "Actualizacion"` y `git push`. Vercel vuelve a publicar solo.

### C. Crear la base de datos en Turso

1. Entrá a https://turso.tech con tu cuenta de GitHub y creá una base de datos nueva
   (por ejemplo `vivero-raiz`). Elegí la región más cercana (São Paulo si aparece).
2. En la página de la base de datos copiá la **URL** (empieza con `libsql://`) y creá un
   **token** de acceso (con permisos de lectura y escritura). Anotá los dos.
   Los nombres de los botones pueden variar un poco: si no los encontrás, mandame una captura
   (sin mostrar el token).

### D. Crear el proyecto en Vercel

1. Entrá a https://vercel.com con tu cuenta de GitHub, tocá **Add New > Project** e importá
   `vivero-raiz`. Vercel detecta Next.js y pnpm solo: no cambies el comando de build.
2. Antes de tocar **Deploy**, abrí **Environment Variables** y cargá estas (nombre y valor):
   - `DATABASE_URL`: la URL de Turso
   - `DATABASE_AUTH_TOKEN`: el token de Turso
   - `PAYLOAD_SECRET`: la clave larga del paso A
   - `ADMIN_EMAIL` y `ADMIN_PASSWORD`: los del paso A
3. Tocá **Deploy**. **El primer intento va a fallar a propósito** con el mensaje
   "Falta el almacenamiento de imágenes": todavía no creaste el Blob. Es lo esperado.
4. En el proyecto, abrí **Settings > Build and Deployment** y en **Node.js Version** elegí
   **24.x**. Guardá.

### E. Crear el almacenamiento de imágenes (Blob)

1. En el proyecto, abrí la pestaña **Storage** y creá un **Blob**.
2. Elegí acceso **Public** (con acceso privado las imágenes no se ven en la tienda).
3. Dejá tildada la opción **Add a read-write token env var** (agrega `BLOB_READ_WRITE_TOKEN`)
   y los ambientes **Production** y **Preview**. Tocá **Create**.
4. Abrí **Deployments**, el último intento, y tocá **Redeploy**. Esta vez tiene que terminar bien:
   crea las tablas, carga los 38 productos con sus fotos y crea tu administrador.

### F. Primer ingreso y cierre

1. Abrí la dirección que muestra Vercel (termina en `.vercel.app`). Tiene que verse la tienda.
2. Entrá a `/panel` con `ADMIN_EMAIL` y `ADMIN_PASSWORD`.
3. Ya con el administrador creado, en **Settings > Environment Variables** podés borrar
   `ADMIN_PASSWORD` (ya no hace falta) y volver a publicar.
4. Agregá la variable `NEXT_PUBLIC_SITE_URL` con la dirección de la página
   (por ejemplo `https://vivero-raiz.vercel.app`, sin barra al final) y publicá de nuevo.
5. Si querés el **chatbot** y **Mercado Pago**, agregá `GEMINI_API_KEY` y `MP_ACCESS_TOKEN`
   (sección 9) y publicá de nuevo (**Redeploy**). Las variables nuevas valen desde la
   publicación siguiente.

### Cosas para saber

- **Fotos del editor:** subí imágenes de hasta 4 MB (límite de Vercel para cada subida).
- **Si el build falla:** abrí el intento fallido en **Deployments** y mandame las últimas líneas
  del registro (sin claves).
- **Emails:** recuperar contraseña no funciona en la página publicada hasta configurar Resend
  (variables `RESEND_API_KEY`, `EMAIL_FROM`; hace falta un dominio propio).
- **Compras simultáneas:** el control de stock y el límite de mensajes del chatbot viven en la
  memoria de cada instancia de Vercel. Para una demo está bien; con muchas ventas a la vez
  podrían pasarse del stock.
- **Cambiar campos de las colecciones** (por ejemplo agregar un dato a los productos) en el
  futuro necesita una migración: pedímelo y la genero, o corré
  `npx pnpm@10 run migrate:create` y subí el resultado con `git`.
- **Mercado Pago publicado:** la compra vuelve sola a la tienda al aprobarse el pago. Sigue en
  modo de prueba mientras uses el Access Token de prueba.
- **Dominio propio:** en el proyecto, **Settings > Domains**.

## 11. Trabajos pendientes

- [x] 1. Estados del pedido: preparando, enviado, entregado
- [x] 2. Control de stock por cantidad, con alertas
- [ ] 3. Cupones de descuento
- [ ] 4. Opiniones reales en lugar del puntaje fijo
- [ ] 5. Exportar ventas a Excel
- [ ] 6. Calendario de riego para cada cliente
- [x] 7. Pagos con Mercado Pago en modo de prueba
- [x] 8. Chatbot con la API de Gemini
- [x] 9. Preparada para publicar en Vercel
