// Carga los productos de la tienda en Cloud Firestore (colección "products").
// Uso: node seed/sembrar.mjs   (lee la configuración de .env.local)
import { readFileSync } from 'node:fs';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

const env = Object.fromEntries(
  readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
    .split(/\r?\n/).filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).trim()]),
);
const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app);
const fotos = JSON.parse(readFileSync(new URL('./imagenes.json', import.meta.url), 'utf8'));
const foto = (clave) => `${fotos[clave][0]}?auto=format&fit=crop&w=700&h=700&q=70`;

const productos = [
  { id: 'coctelera-boston', title: 'Coctelera Boston de acero', category: 'utensilios', price: 24.9, stock: 15, image: foto('coctelera'),
    description: 'Coctelera de dos piezas en acero inoxidable de 800 ml. Cierra hermética, enfría rápido y es la elegida por los bartenders profesionales.' },
  { id: 'jigger-japones', title: 'Jigger japonés 30/60 ml', category: 'utensilios', price: 12.5, stock: 25, image: foto('jigger'),
    description: 'Medidor doble de estilo japonés con marcas interiores de 15, 30, 45 y 60 ml para servir cada cóctel con precisión.' },
  { id: 'colador-hawthorne', title: 'Colador Hawthorne', category: 'utensilios', price: 9.9, stock: 3, image: foto('colador'),
    description: 'Colador de muelle que retiene el hielo y la pulpa al servir. Encaja en cocteleras y vasos mezcladores.' },
  { id: 'cuchara-mezcladora', title: 'Cuchara mezcladora de 40 cm', category: 'utensilios', price: 8.5, stock: 30, image: foto('cuchara'),
    description: 'Cuchara de bar trenzada y equilibrada para remover cócteles directos y crear capas sin perder el control.' },
  { id: 'mortero-madera', title: 'Mortero de madera', category: 'utensilios', price: 7.9, stock: 0, image: foto('mortero'),
    description: 'Muddler de haya natural para macerar menta, cítricos y azúcar en mojitos y caipiriñas.' },
  { id: 'vaso-old-fashioned', title: 'Vasos old fashioned tallados (2 u.)', category: 'cristaleria', price: 18.9, stock: 12, image: foto('oldfashioned'),
    description: 'Pareja de vasos bajos de 300 ml con base gruesa y tallado clásico, perfectos para whisky y old fashioned.' },
  { id: 'copa-nick-nora', title: 'Copas Nick & Nora (2 u.)', category: 'cristaleria', price: 22.5, stock: 8, image: foto('nicknora'),
    description: 'Copas de 150 ml con cáliz redondeado para martinis y cócteles servidos sin hielo.' },
  { id: 'vaso-mezclador', title: 'Vaso mezclador de cristal 600 ml', category: 'cristaleria', price: 29.9, stock: 5, image: foto('mezclador'),
    description: 'Vaso mezclador sin costuras con pico vertedor para preparar negronis, manhattans y martinis removidos.' },
  { id: 'copa-coupe', title: 'Copas coupé vintage (2 u.)', category: 'cristaleria', price: 21, stock: 10, image: foto('coupe'),
    description: 'Copas de champán de estilo años 20, ideales para daiquiris, sours y espumosos.' },
  { id: 'sirope-cana', title: 'Sirope de caña 700 ml', category: 'siropes', price: 6.9, stock: 40, image: foto('sirope'),
    description: 'Sirope de azúcar de caña para endulzar cócteles sin que quede azúcar sin disolver.' },
  { id: 'bitter-aromatico', title: 'Bitter aromático 200 ml', category: 'siropes', price: 14.9, stock: 20, image: foto('bitter'),
    description: 'Bitter de hierbas y especias para dar profundidad a un old fashioned o a un manhattan. Basta con unas gotas.' },
  { id: 'sirope-granadina', title: 'Granadina artesanal 500 ml', category: 'siropes', price: 7.5, stock: 2, image: foto('granadina'),
    description: 'Granadina elaborada con zumo de granada natural, sin colorantes. El toque rojo de un tequila sunrise.' },
];

for (const { id, ...datos } of productos) {
  await setDoc(doc(db, 'products', id), datos);
  console.log('cargado', id);
}
console.log('productos cargados:', productos.length);
process.exit(0);
