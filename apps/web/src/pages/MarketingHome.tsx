import { Link } from 'react-router';
import { IconArrowRight, Logo } from '../components/Icons';
import { SITE_NAME } from '../catalog/site';

export function MarketingHome() {
  return (
    <>
      <title>{SITE_NAME}</title>
      <section className="hero">
        <div className="hero__logo"><Logo size={72} /></div>
        <h1 className="hero__title">{SITE_NAME}</h1>
        <p className="hero__subtitle">
          Путь маркетинга на том же движке, что продукт и разработка. Вопросы этого пути ещё собираются.
        </p>
        <div className="hero__actions">
          <Link to="/account" className="btn btn--primary">
            Сменить путь <IconArrowRight />
          </Link>
        </div>
      </section>
    </>
  );
}
