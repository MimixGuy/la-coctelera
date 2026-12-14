import { addDoc, collection, serverTimestamp } from 'firebase/firestore/lite';
import { db } from '../firebase/config.js';

export async function createOrder(order) {
  const ref = await addDoc(collection(db, 'orders'), { ...order, createdAt: serverTimestamp() });
  return ref.id;
}
