// Comprueba las reglas publicadas: leer productos sí; escribir productos y crear órdenes sin sesión, no.
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, doc, setDoc, addDoc } from 'firebase/firestore';

const env = Object.fromEntries(readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const db = getFirestore(initializeApp({ apiKey: env.VITE_FIREBASE_API_KEY, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID }));
const prueba = async (nombre, fn) => { try { await fn(); console.log(nombre, 'PERMITIDO'); } catch (e) { console.log(nombre, 'DENEGADO', e.code); } };
await prueba('leer productos', async () => { const s = await getDocs(collection(db, 'products')); console.log('  productos:', s.size); });
await prueba('escribir producto', () => setDoc(doc(db, 'products', 'intruso'), { title: 'x' }));
await prueba('crear orden sin sesión', () => addDoc(collection(db, 'orders'), { buyer: { uid: 'x' }, items: [1], total: 1 }));
process.exit(0);
