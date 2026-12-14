// Comprueba que las 12 fotos del catálogo cargan de verdad (no solo que la tarjeta existe).
const BASE = (process.argv[2] || 'http://localhost:4173').replace(/\/$/, '');
const version = await (await fetch('http://127.0.0.1:9333/json/version')).json();
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((ok) => { ws.onopen = ok; });
let n = 0; const pend = new Map();
ws.onmessage = (m) => { const msg = JSON.parse(m.data); if (msg.id && pend.has(msg.id)) { pend.get(msg.id)(msg.result); pend.delete(msg.id); } };
const send = (method, params = {}, sessionId) => new Promise((ok) => { const i = ++n; pend.set(i, ok); ws.send(JSON.stringify({ id: i, method, params, ...(sessionId ? { sessionId } : {}) })); });
const { browserContextId } = await send('Target.createBrowserContext', { disposeOnDetach: true });
const { targetId } = await send('Target.createTarget', { url: BASE + '/', browserContextId });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const ev = async (e) => (await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }, sessionId)).result.value;
await new Promise((r) => setTimeout(r, 5000));
await ev(`(async () => { for (let y = 0; y < document.body.scrollHeight; y += 400) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 300)); } })()`);
await new Promise((r) => setTimeout(r, 4000));
console.log(JSON.stringify(await ev(`(() => { const imgs = [...document.querySelectorAll('.tarjeta img')]; return { total: imgs.length, cargadas: imgs.filter((i) => i.complete && i.naturalWidth > 0).length, rotas: imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.alt) }; })()`)));
await send('Target.disposeBrowserContext', { browserContextId });
ws.close();
