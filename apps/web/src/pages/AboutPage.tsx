import { CATALOG_ID } from '../catalog/site';
import { MarketingAbout } from './MarketingAbout';
import { ProductAbout } from './ProductAbout';
import { ReactAbout } from './ReactAbout';

export function AboutPage() {
  if (CATALOG_ID === 'product') return <ProductAbout />;
  if (CATALOG_ID === 'marketing') return <MarketingAbout />;
  return <ReactAbout />;
}
