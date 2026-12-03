import { useEffect, useState } from "react";

import { fetchHealth } from "./api";

type ApiStatus = "loading" | "ok" | "error";

function statusLabel(status: ApiStatus) {
  switch (status) {
    case "loading":
      return "загрузка…";
    case "ok":
      return "ok";
    case "error":
      return "ошибка";
  }
}

export function App() {
  const [status, setStatus] = useState<ApiStatus>("loading");

  useEffect(() => {
    let cancelled = false;

    fetchHealth()
      .then(() => {
        if (!cancelled) {
          setStatus("ok");
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("error");
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="page">
      <h1>Календарь звонков</h1>
      <p>
        Каркас приложения. Каталог типов встреч, календарь и бронирование появятся на следующих
        шагах.
      </p>
      <p className="status">
        API: <strong data-testid="api-status">{statusLabel(status)}</strong>
      </p>
    </main>
  );
}
