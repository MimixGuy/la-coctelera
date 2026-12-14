// Solo el menú de categorías: los productos se leen siempre de Cloud Firestore.
export const categories = [
  { id: 'utensilios', name: 'Utensilios' },
  { id: 'cristaleria', name: 'Cristalería' },
  { id: 'siropes', name: 'Siropes y bitters' },
  { id: 'kits', name: 'Kits de regalo' },
];

export const getCategoryName = (id) => categories.find((c) => c.id === id)?.name;
