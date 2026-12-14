import { useContext } from 'react';
import { CartContext } from '../context/contexts.js';

export const useCart = () => useContext(CartContext);
