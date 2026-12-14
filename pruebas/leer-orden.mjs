// Lee de Firestore la orden creada por la prueba, con la sesión del usuario de prueba.
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';

const env = Object.fromEntries(readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]));
const app = initializeApp({ apiKey: env.VITE_FIREBASE_API_KEY, authDomain: env.VITE_FIREBASE_AUTH_DOMAIN, projectId: env.VITE_FIREBASE_PROJECT_ID, appId: env.VITE_FIREBASE_APP_ID });
const { orderId, correo, clave } = JSON.parse(readFileSync(new URL('./ultima-orden.json', import.meta.url), 'utf8'));
const cred = await signInWithEmailAndPassword(getAuth(app), correo, clave);
const snap = await getDoc(doc(getFirestore(app), 'orders', orderId));
const o = snap.data();
console.log(JSON.stringify({
  existe: snap.exists(),
  uidCoincide: o.buyer.uid === cred.user.uid,
  buyer: { ...o.buyer, uid: o.buyer.uid.slice(0, 6) + '…' },
  shipping: o.shipping,
  items: o.items.map((i) => `${i.quantity} × ${i.title} a ${i.price} = ${i.subtotal}`),
  totalQuantity: o.totalQuantity,
  total: o.total,
  status: o.status,
  createdAt: o.createdAt?.toDate?.().toISOString(),
}, null, 1));
process.exit(0);
