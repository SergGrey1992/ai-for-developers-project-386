import { Link } from "react-router-dom";

export function BookingPage() {
  return (
    <main className="booking">
      <h1>Запись на звонок</h1>
      <p>Скоро здесь появится выбор типа встречи и времени.</p>
      <Link className="button" to="/">
        На главную
      </Link>
    </main>
  );
}
