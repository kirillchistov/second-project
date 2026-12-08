/** Какой путь открыт в этом браузере. Смена записывается и страница перечитывает каталог. */
export type CatalogChoice = 'react' | 'product' | 'marketing';

const KEY = 'rr-catalog';

export const CATALOG_CHOICES: { id: CatalogChoice; label: string }[] = [
  { id: 'product', label: 'Продукт' },
  { id: 'react', label: 'Разработка' },
  { id: 'marketing', label: 'Маркетинг' },
];

export function readCatalogChoice(): CatalogChoice {
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === 'react' || stored === 'product' || stored === 'marketing') return stored;
  } catch {
    // нет хранилища — остаётся каталог сборки
  }
  return import.meta.env.MODE === 'product' ? 'product' : 'react';
}

export function chooseCatalog(id: CatalogChoice): void {
  if (id === readCatalogChoice()) return;
  try {
    localStorage.setItem(KEY, id);
  } catch {
    return;
  }
  window.location.reload();
}
