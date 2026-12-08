import { CATALOG_ID } from '../catalog/site';
import { MarketingHome } from './MarketingHome';
import { ProductHome } from './ProductHome';
import { ReactHome } from './ReactHome';

export function HomePage() {
  if (CATALOG_ID === 'product') return <ProductHome />;
  if (CATALOG_ID === 'marketing') return <MarketingHome />;
  return <ReactHome />;
}
