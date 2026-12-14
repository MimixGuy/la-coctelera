import { collection, doc, getDoc, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase/config.js';

const productsRef = collection(db, 'products');

export async function getProducts(categoryId) {
  const consulta = categoryId ? query(productsRef, where('category', '==', categoryId)) : productsRef;
  const snapshot = await getDocs(consulta);
  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => a.title.localeCompare(b.title, 'es'));
}

export async function getProductById(productId) {
  const snapshot = await getDoc(doc(db, 'products', productId));
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
}
