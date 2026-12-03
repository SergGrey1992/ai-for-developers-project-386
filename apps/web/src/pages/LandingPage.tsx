import { Link } from "react-router-dom";

const features = [
  {
    title: "Типы встреч",
    description: "Владелец заранее задаёт вид звонка, описание и длительность.",
  },
  {
    title: "Свободное время на 14 дней",
    description: "Гость видит только те слоты, которые не заняты.",
  },
  {
    title: "Без регистрации",
    description: "Запись в несколько кликов, без личного кабинета.",
  },
];

export function LandingPage() {
  return (
    <>
      <header className="header">
        <span className="logo">Календарь звонков</span>
        <nav className="header-actions" aria-label="Основная навигация">
          <Link className="button" to="/booking">
            Записаться
          </Link>
          <button
            className="button button-secondary"
            type="button"
            onClick={() => console.log("Админка: раздел ещё не реализован")}
          >
            Админка
          </button>
        </nav>
      </header>

      <main>
        <section className="hero">
          <h1>Запишитесь на звонок в удобное время</h1>
          <p className="hero-text">
            Выберите тип встречи и свободный слот на ближайшие две недели. Регистрация не нужна.
          </p>
          <Link className="button" to="/booking">
            Записаться
          </Link>
        </section>

        <section className="features">
          <h2>Возможности</h2>
          <ul className="feature-list">
            {features.map((feature) => (
              <li className="feature-card" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="closing">
          <p>Выберите удобное время — это займёт пару минут.</p>
          <Link className="button" to="/booking">
            Записаться
          </Link>
        </section>
      </main>
    </>
  );
}
