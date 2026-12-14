# La Coctelera · Tienda de coctelería

E-commerce hecho con React como proyecto final del curso de React de Coderhouse.

**Demo:** https://la-coctelera-lilac.vercel.app

## Qué hace

- Catálogo y filtro por categorías, con los productos guardados en Cloud Firestore.
- Detalle de cada producto con control de stock al elegir la cantidad.
- Carrito con Context: agregar, eliminar, vaciar, unidades y total (se conserva al navegar y al recargar).
- Registro, inicio y cierre de sesión con Firebase Authentication; la sesión se mantiene al recargar.
- Checkout con renderizado condicional: sin sesión pide iniciarla; con sesión muestra el formulario.
- Al confirmar, crea la orden en la colección `orders` de Firestore y muestra su ID; el carrito se vacía solo después.

## Tecnologías

React 19 · Vite · React Router · Firebase (Firestore y Auth) · Vercel

## Cómo ejecutarlo

1. `npm install`
2. Crea un fichero `.env.local` con la configuración web de tu proyecto de Firebase:

   ```
   VITE_FIREBASE_API_KEY=
   VITE_FIREBASE_AUTH_DOMAIN=
   VITE_FIREBASE_PROJECT_ID=
   VITE_FIREBASE_STORAGE_BUCKET=
   VITE_FIREBASE_MESSAGING_SENDER_ID=
   VITE_FIREBASE_APP_ID=
   ```

3. `node seed/sembrar.mjs` carga los productos en Firestore. Ejecútalo antes de publicar `firestore.rules`, porque esas reglas no dejan escribir productos desde fuera de la consola.
4. `npm run dev`

Las reglas de seguridad de Firestore están en `firestore.rules`: los productos solo se leen y cada usuario solo puede crear y leer sus propias órdenes.
