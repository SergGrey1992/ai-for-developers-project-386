import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, it, vi } from "vitest";

import { App } from "./App";

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

it("главная рассказывает о сервисе и ведёт на запись", () => {
  renderAt("/");

  expect(
    screen.getByRole("heading", {
      level: 1,
      name: "Запишитесь на звонок в удобное время",
    }),
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "Возможности" })).toBeInTheDocument();
  expect(screen.getByText("Типы встреч")).toBeInTheDocument();
  expect(screen.getByText("Свободное время на 14 дней")).toBeInTheDocument();
  expect(screen.getByText("Без регистрации")).toBeInTheDocument();

  const bookLinks = screen.getAllByRole("link", { name: "Записаться" });
  expect(bookLinks).toHaveLength(3);
  for (const link of bookLinks) {
    expect(link).toHaveAttribute("href", "/booking");
  }
  expect(screen.getByRole("button", { name: "Админка" })).toBeInTheDocument();
});

it("по кнопке «Записаться» открывается страница записи", () => {
  renderAt("/");

  fireEvent.click(screen.getAllByRole("link", { name: "Записаться" })[0]!);

  expect(screen.getByRole("heading", { level: 1, name: "Запись на звонок" })).toBeInTheDocument();
  expect(
    screen.getByText("Скоро здесь появится выбор типа встречи и времени."),
  ).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
});

it("кнопка «Админка» пишет в консоль", () => {
  const log = vi.spyOn(console, "log").mockImplementation(() => {});

  renderAt("/");
  fireEvent.click(screen.getByRole("button", { name: "Админка" }));

  expect(log).toHaveBeenCalledTimes(1);

  log.mockRestore();
});
