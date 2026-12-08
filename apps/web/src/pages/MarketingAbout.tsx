import { Link } from 'react-router';
import { SITE_NAME } from '../catalog/site';

export function MarketingAbout() {
  return (
    <div className="container container--narrow page">
      <title>О проекте — {SITE_NAME}</title>
      <header className="page-header">
        <h1>О проекте</h1>
        <p className="page-header__lead">
          {SITE_NAME} — отдельный путь на том же движке уроков. Свой прогресс, свой каталог. Вопросы ещё собираются.
        </p>
      </header>
      <div className="prose">
        <p>
          Сменить путь на продукт или разработку можно в <Link to="/account">профиле</Link>.
        </p>
      </div>
    </div>
  );
}
