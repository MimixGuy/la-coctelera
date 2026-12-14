// Recorrido completo de compra contra la URL indicada, en un perfil de Chrome sin sesión (incógnito).
// Uso: node pruebas/e2e.mjs https://la-coctelera-lilac.vercel.app   (Chrome con depuración en el puerto 9333)
import { writeFileSync } from 'node:fs';

const BASE = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const CAPTURAS = new URL('./capturas/', import.meta.url);
const correo = `prueba.${Date.now()}@lacoctelera.test`;
const clave = 'Coctel2026!';
const resultados = [];
const erroresConsola = [];

const version = await (await fetch('http://127.0.0.1:9333/json/version')).json();
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
let n = 0;
const pendientes = new Map();
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data);
  if (msg.id && pendientes.has(msg.id)) { const { ok, mal } = pendientes.get(msg.id); pendientes.delete(msg.id); msg.error ? mal(new Error(JSON.stringify(msg.error))) : ok(msg.result); return; }
  if (msg.method === 'Runtime.exceptionThrown') erroresConsola.push('EXCEPCIÓN: ' + (msg.params.exceptionDetails.exception?.description || msg.params.exceptionDetails.text).slice(0, 200));
  if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) erroresConsola.push(msg.params.type.toUpperCase() + ': ' + msg.params.args.map((a) => a.value ?? a.description ?? '').join(' ').slice(0, 200));
  if (msg.method === 'Log.entryAdded' && ['error', 'warning'].includes(msg.params.entry.level)) erroresConsola.push('LOG ' + msg.params.entry.level + ': ' + (msg.params.entry.text + ' ' + (msg.params.entry.url || '')).slice(0, 200));
};
const send = (method, params = {}, sessionId) => new Promise((ok, mal) => { const i = ++n; pendientes.set(i, { ok, mal }); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

const { browserContextId } = await send('Target.createBrowserContext', { disposeOnDetach: true });
const { targetId } = await send('Target.createTarget', { url: 'about:blank', browserContextId });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const s = (m, p) => send(m, p, sessionId);
await s('Page.enable'); await s('Runtime.enable'); await s('Log.enable');
await s('Emulation.setDeviceMetricsOverride', { width: 1366, height: 900, deviceScaleFactor: 1, mobile: false });

const ev = async (expr) => {
  const r = await s('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const esperar = async (expr, ms = 10000) => {
  const fin = Date.now() + ms;
  while (Date.now() < fin) { try { if (await ev(expr)) return true; } catch {} await dormir(250); }
  return false;
};
const ir = async (ruta) => { await s('Page.navigate', { url: BASE + ruta }); await esperar(`document.readyState === 'complete' && document.querySelector('#root').children.length > 0`); };
const texto = () => ev('document.body.innerText');
const tiene = (t) => `document.body.innerText.includes(${JSON.stringify(t)})`;
const clicTexto = (t, sel = 'a,button') => ev(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((x) => x.innerText.trim() === ${JSON.stringify(t)}); if (!e) return false; e.click(); return true; })()`);
const escribir = (sel, valor) => ev(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, ${JSON.stringify(valor)}); e.dispatchEvent(new Event('input', { bubbles: true })); return true; })()`);
const contador = () => ev(`(document.querySelector('.carrito-widget__contador') || {}).innerText || '0'`);
const comprobar = (nombre, ok, detalle = '') => { resultados.push({ ok: Boolean(ok), nombre, detalle }); console.log((ok ? 'OK   ' : 'FALLO') + ' ' + nombre + (detalle ? ' · ' + detalle : '')); };
const foto = async (nombre) => { const r = await s('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); writeFileSync(new URL(nombre, CAPTURAS), Buffer.from(r.data, 'base64')); };

try {
  // Catálogo
  await ir('/');
  comprobar('el catálogo carga los 12 productos de Firestore', await esperar(`document.querySelectorAll('.tarjeta').length === 12`), String(await ev(`document.querySelectorAll('.tarjeta').length`)));
  await foto('01-inicio.jpg');
  await ev('window.__sinRecarga = true');
  await clicTexto('Cristalería');
  comprobar('filtra por categoría sin recargar la página', (await esperar(`location.pathname === '/categoria/cristaleria' && document.querySelectorAll('.tarjeta').length === 4`)) && (await ev('window.__sinRecarga === true')));
  await clicTexto('Kits de regalo');
  comprobar('categoría vacía muestra un mensaje', await esperar(tiene('Todavía no hay productos en esta categoría')));
  await ir('/categoria/inexistente');
  comprobar('categoría inexistente muestra un mensaje', await esperar(tiene('Esta categoría no existe')));
  await ir('/producto/no-existe');
  comprobar('producto inexistente muestra un mensaje', await esperar(tiene('Producto no encontrado')));

  // Detalle y stock
  await ir('/producto/colador-hawthorne');
  await esperar(`document.querySelector('.contador')`);
  for (let i = 0; i < 5; i++) await ev(`document.querySelector('[aria-label="Agregar una unidad"]').click()`);
  comprobar('el selector no pasa del stock (3)', (await ev(`document.querySelector('.contador__valor').innerText`)) === '3' && (await ev(`document.querySelector('[aria-label="Agregar una unidad"]').disabled`)));
  await clicTexto('Agregar al carrito');
  comprobar('agrega al carrito desde el detalle', (await esperar(tiene('Agregaste 3 unidades al carrito'))) && (await contador()) === '3');
  await s('Page.reload');
  await esperar(`document.readyState === 'complete'`);
  comprobar('recargar un detalle funciona y no deja pasar del stock', await esperar(tiene('Ya tienes en el carrito todas las unidades disponibles')));
  await ir('/producto/mortero-madera');
  comprobar('producto sin stock no se puede agregar', (await esperar(tiene('Sin stock por el momento'))) && !(await ev(tiene('Agregar al carrito'))));
  await ir('/producto/coctelera-boston');
  await esperar(`document.querySelector('.contador')`);
  await ev(`document.querySelector('[aria-label="Agregar una unidad"]').click()`);
  await clicTexto('Agregar al carrito');
  await esperar(tiene('Agregaste 2 unidades'));
  await foto('02-detalle.jpg');

  // Carrito
  await clicTexto('Ir al carrito');
  comprobar('el carrito muestra productos, unidades y total', (await esperar(`location.pathname === '/carrito'`)) && (await ev(tiene('Unidades: 5'))) && (await ev(tiene('79,50'))), (await texto()).match(/Total:[^\n]*/)?.[0]);
  await foto('03-carrito.jpg');
  await ev(`document.querySelector('[aria-label="Eliminar Colador Hawthorne del carrito"]').click()`);
  comprobar('eliminar un producto recalcula el total', (await esperar(tiene('Unidades: 2'))) && (await ev(tiene('49,80'))));
  await s('Page.reload');
  await esperar(`document.readyState === 'complete'`);
  comprobar('recargar /carrito funciona y conserva el carrito', await esperar(tiene('Unidades: 2')));
  await clicTexto('Vaciar carrito');
  comprobar('vaciar el carrito', (await esperar(tiene('Tu carrito está vacío'))) && (await contador()) === '0');

  // Carrito para la compra: 2 jiggers + 1 sirope = 31,90 €
  await ir('/producto/jigger-japones');
  await esperar(`document.querySelector('.contador')`);
  await ev(`document.querySelector('[aria-label="Agregar una unidad"]').click()`);
  await clicTexto('Agregar al carrito');
  await esperar(tiene('Agregaste 2 unidades'));
  await ir('/producto/sirope-cana');
  await esperar(`document.querySelector('.contador')`);
  await clicTexto('Agregar al carrito');
  await esperar(tiene('Agregaste 1 unidad'));

  // Checkout sin sesión
  await ir('/checkout');
  comprobar('checkout sin sesión pide iniciar sesión', (await esperar(tiene('Inicia sesión para finalizar la compra'))) && (await ev(`!!document.querySelector('input[type=password]')`)) && (await ev(tiene('31,90'))));
  await foto('04-checkout-sin-sesion.jpg');

  // Registro (con errores primero)
  await clicTexto('Crea una aquí');
  await esperar(`location.pathname === '/registro'`);
  await escribir('input[type=email]', correo);
  await escribir('input[autocomplete="new-password"]', clave);
  await ev(`(() => { const e = document.querySelectorAll('input[autocomplete="new-password"]')[1]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, 'otra-distinta'); e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await clicTexto('Crear cuenta', 'button');
  comprobar('registro: avisa si las contraseñas no coinciden', await esperar(tiene('Las contraseñas no coinciden')));
  await ev(`(() => { const e = document.querySelectorAll('input[autocomplete="new-password"]')[1]; const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(e, ${JSON.stringify(clave)}); e.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await clicTexto('Crear cuenta', 'button');
  comprobar('registro correcto vuelve al checkout con el formulario y el carrito intacto', (await esperar(`location.pathname === '/checkout' && document.body.innerText.includes('Datos de entrega')`, 15000)) && (await contador()) === '3');
  comprobar('la cabecera muestra el email del usuario', await ev(tiene(correo)));

  // Cerrar sesión y volver a entrar
  await clicTexto('Salir', 'button');
  comprobar('cerrar sesión', await esperar(`!document.body.innerText.includes(${JSON.stringify(correo)}) && document.body.innerText.includes('Ingresar')`));
  await ir('/checkout');
  await esperar(`!!document.querySelector('input[type=password]')`);
  await escribir('input[type=email]', correo);
  await escribir('input[type=password]', 'mala-clave');
  await clicTexto('Iniciar sesión', 'button');
  comprobar('login: avisa de credenciales incorrectas', await esperar(tiene('Email o contraseña incorrectos.')));
  await escribir('input[type=password]', clave);
  await clicTexto('Iniciar sesión', 'button');
  comprobar('login desde el checkout muestra el formulario sin perder el carrito', (await esperar(tiene('Datos de entrega'), 15000)) && (await contador()) === '3');
  await s('Page.reload');
  await esperar(`document.readyState === 'complete'`);
  comprobar('la sesión se mantiene al recargar', (await esperar(tiene('Datos de entrega'))) && (await ev(tiene(correo))));
  await foto('05-checkout-con-sesion.jpg');

  // Validación y orden
  await clicTexto('Confirmar compra', 'button');
  comprobar('no genera la orden con datos incompletos', (await esperar(tiene('Nombre es obligatorio.'))) && (await contador()) === '3');
  const datos = { name: 'Lucía', lastName: 'Prueba', phone: '+43 660 1234567', address: 'Mariahilfer Straße 1', city: 'Viena', zip: '1060' };
  for (const [k, v] of Object.entries(datos)) await escribir(`input[name=${k}]`, v);
  await clicTexto('Confirmar compra', 'button');
  const procesando = await esperar(tiene('Procesando compra…'), 3000);
  const ok = await esperar(tiene('¡Gracias por tu compra!'), 15000);
  const orderId = ok ? await ev(`document.querySelector('.confirmacion__id').innerText.trim()`) : '';
  comprobar('genera la orden y muestra su ID', ok && /^[A-Za-z0-9]{20}$/.test(orderId), orderId + (procesando ? ' (se vio «Procesando compra…»)' : ''));
  comprobar('el carrito se vacía después de la orden', (await contador()) === '0');
  await foto('06-confirmacion.jpg');
  writeFileSync(new URL('./ultima-orden.json', import.meta.url), JSON.stringify({ orderId, correo, clave }));

  // Rutas internas al recargar
  for (const ruta of ['/producto/jigger-japones', '/carrito', '/checkout', '/login', '/registro', '/categoria/siropes']) {
    await ir(ruta);
    comprobar(`la ruta ${ruta} carga al abrirla directamente`, !(await ev(tiene('404'))) && !(await ev(tiene('Página no encontrada'))) && (await ev(`document.querySelector('.cabecera') !== null`)));
  }

  // Móvil
  await s('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  for (const [ruta, nombre] of [['/', '07-movil-inicio.jpg'], ['/producto/coctelera-boston', '08-movil-detalle.jpg'], ['/checkout', '09-movil-checkout.jpg']]) {
    await ir(ruta);
    await dormir(1500);
    const ancho = await ev(`[document.documentElement.scrollWidth, window.innerWidth]`);
    comprobar(`móvil sin desbordes en ${ruta}`, ancho[0] <= ancho[1] + 1, ancho.join(' / '));
    await foto(nombre);
  }
} catch (e) {
  comprobar('el recorrido terminó sin excepciones', false, e.message);
}

console.log('\nCONSOLA:', erroresConsola.length ? erroresConsola.join('\n  ') : 'sin errores ni avisos');
console.log(`RESUMEN: ${resultados.filter((r) => r.ok).length}/${resultados.length} pruebas en verde`);
await send('Target.disposeBrowserContext', { browserContextId }).catch(() => {});
ws.close();
