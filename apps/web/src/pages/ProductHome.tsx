import { Link } from 'react-router';
import { IconArrowRight, Logo } from '../components/Icons';
import { SITE_NAME } from '../catalog/site';

const TEMPLATES = [
  { slug: 'problem-brief', title: 'Бриф проблемы', text: 'Кто страдает, в какой ситуации и какое свидетельство это подтвердит.' },
  { slug: 'opportunity-tree', title: 'Дерево возможностей', text: 'Исход, возможности из исследований и несколько решений под каждой.' },
  { slug: 'one-pager', title: 'One-pager', text: 'Одно решение: подход, что не делаем, и одна метрика исхода.' },
  { slug: 'experiment-card', title: 'Карточка эксперимента', text: 'Гипотеза, метрика и правило решения — до того, как смотреть график.' },
];

const LIBRARY = [
  { slug: 'prd', title: 'Требования', text: 'Сценарий, граница версии и одно число успеха.' },
  { slug: 'user-story', title: 'История', text: 'Кто, что делает и зачем. Без названия кнопки.' },
  { slug: 'acceptance', title: 'Критерии приёмки', text: 'Путь, отказ и то, что в эту проверку не входит.' },
  { slug: 'press-release', title: 'Пресс-релиз до продукта', text: 'Что изменилось в жизни человека, пока продукта ещё нет.' },
  { slug: 'opportunity-assessment', title: 'Оценка возможности', text: 'Почему мы, почему сейчас и какое допущение убьёт затею.' },
  { slug: 'how-might-we', title: 'Как мы могли бы', text: 'Возможность и ограничение, без уже выбранного экрана.' },
  { slug: 'persona', title: 'Персона', text: 'Ситуация, обход и решение, которое этот человек не купит.' },
  { slug: 'journey-map', title: 'Карта пути', text: 'Один сценарий: шаг, вопрос и место поломки.' },
  { slug: 'story-map', title: 'Карта историй', text: 'Позвоночник дела и тонкий первый срез.' },
  { slug: 'okr', title: 'Цель и результаты', text: 'Изменение словами и число, которое можно провалить.' },
  { slug: 'rice', title: 'RICE', text: 'Охват, влияние, уверенность и усилия без лишней точности.' },
  { slug: 'impact-effort', title: 'Влияние и усилия', text: 'Один пункт на цикл и явное «не сейчас».' },
  { slug: 'heart', title: 'HEART', text: 'Один вопрос об опыте, сигнал и метрика.' },
  { slug: 'lean-canvas', title: 'Канва гипотез', text: 'Боль, обещание, деньги и клетка, которую проверяете первой.' },
  { slug: 'value-proposition', title: 'Ценностное предложение', text: 'Работа, боль и то, чего продукт не обещает.' },
  { slug: 'gtm-brief', title: 'Выход на рынок', text: 'Кому говорите, какой шаг просите и когда меняете канал.' },
  { slug: 'raci', title: 'Роли на решение', text: 'Кто один говорит «да», кого спрашивают и кого лишь ставят в известность.' },
  { slug: 'premortem', title: 'Пре-мортем', text: 'Провал заранее и что из-за него меняете до старта.' },
  { slug: 'retro', title: 'Ретроспектива', text: 'Что прекратить и один опыт на следующий цикл.' },
  { slug: 'risk-register', title: 'Реестр риска', text: 'Сигнал, порог, ответ и владелец. Не список тревог.' },
];

export function ProductHome() {
  return (
    <>
      <title>Практикум продукта</title>
      <section className="hero">
        <div className="hero__logo"><Logo size={72} /></div>
        <h1 className="hero__title">{SITE_NAME}</h1>
        <p className="hero__subtitle">
          Путь продакта от проблемы и исследований до метрик, запуска, чтения цифр и шаблонов, которые забирают в документ. В каждом вопросе теория и квиз.
        </p>
        <div className="hero__actions">
          <Link to="/learn" className="btn btn--primary">
            Начать путь <IconArrowRight />
          </Link>
          <Link to="/questions" className="btn btn--secondary">
            Смотреть шаблоны
          </Link>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section__title">С чего начинается путь</h2>
          <p className="section__lead">
            Четыре шаблона лежат в первых уроках. Дальше путь разбирает исследования, метрики, договорённости, запуск и чтение цифр. Квиз рядом проверяет, когда приём уместен и какой выбор в нём ошибочен.
          </p>
          <div className="grid grid--3">
            {TEMPLATES.map((template) => (
              <Link key={template.slug} to={`/questions/${template.slug}`} className="card card--mode">
                <h3>{template.title}</h3>
                <p>{template.text}</p>
                <span className="card__cta">Открыть шаблон <IconArrowRight /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section__title">Двадцать шаблонов в работу</h2>
          <p className="section__lead">
            Документы, которые копируют в свой файл: требования, история, цель, приоритет, запуск и разбор. В каждом шаблоне есть квиз, когда его заполняют зря.
          </p>
          <div className="grid grid--3">
            {LIBRARY.map((template) => (
              <Link key={template.slug} to={`/questions/${template.slug}`} className="card card--mode">
                <h3>{template.title}</h3>
                <p>{template.text}</p>
                <span className="card__cta">Открыть шаблон <IconArrowRight /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
