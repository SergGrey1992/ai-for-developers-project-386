import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MeetingType } from "@call-calendar/sdk";
import { addMeetingType, fetchMeetingTypes } from "../api/meetingTypes";
import { OwnerPage } from "./OwnerPage";

vi.mock("../api/meetingTypes");

const fetchMeetingTypesMock = vi.mocked(fetchMeetingTypes);
const addMeetingTypeMock = vi.mocked(addMeetingType);

const meetingType: MeetingType = {
  id: "0f8a6c1e-4d1b-4c1d-9f3e-5a7b8c9d0e1f",
  name: "Звонок 30 минут",
  description: "Короткий звонок",
  durationMinutes: 30,
};

function renderOwnerPage() {
  render(
    <MemoryRouter initialEntries={["/owner"]}>
      <OwnerPage />
    </MemoryRouter>,
  );
}

function fillForm(values: { name: string; description: string; durationMinutes: string }) {
  fireEvent.change(screen.getByLabelText("Название"), { target: { value: values.name } });
  fireEvent.change(screen.getByLabelText("Описание"), {
    target: { value: values.description },
  });
  fireEvent.change(screen.getByLabelText("Длительность, мин"), {
    target: { value: values.durationMinutes },
  });
}

beforeEach(() => {
  fetchMeetingTypesMock.mockReset();
  addMeetingTypeMock.mockReset();
});

describe("страница владельца", () => {
  it("показывает форму и пустое состояние после загрузки", async () => {
    fetchMeetingTypesMock.mockResolvedValue([]);

    renderOwnerPage();

    expect(screen.getByRole("heading", { name: "Календарь владельца" })).toBeInTheDocument();
    expect(screen.getByLabelText("Название")).toBeInTheDocument();
    expect(screen.getByLabelText("Описание")).toBeInTheDocument();
    expect(screen.getByLabelText("Длительность, мин")).toBeInTheDocument();

    expect(
      await screen.findByText("Типов встреч пока нет. Создайте первый тип встречи."),
    ).toBeInTheDocument();
  });

  it("показывает состояние загрузки, пока типы встреч не загружены", async () => {
    let resolveFetch: (types: MeetingType[]) => void = () => {};
    fetchMeetingTypesMock.mockReturnValue(
      new Promise((resolve) => {
        resolveFetch = resolve;
      }),
    );

    renderOwnerPage();

    expect(screen.getByText("Загружаем типы встреч…")).toBeInTheDocument();
    expect(
      screen.queryByText("Типов встреч пока нет. Создайте первый тип встречи."),
    ).not.toBeInTheDocument();

    resolveFetch([]);
    expect(
      await screen.findByText("Типов встреч пока нет. Создайте первый тип встречи."),
    ).toBeInTheDocument();
  });

  it("показывает ошибку загрузки и повторяет запрос", async () => {
    fetchMeetingTypesMock
      .mockRejectedValueOnce(new Error("Сеть недоступна"))
      .mockResolvedValueOnce([]);

    renderOwnerPage();

    expect(await screen.findByText("Не удалось загрузить типы встреч.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Повторить" }));

    expect(
      await screen.findByText("Типов встреч пока нет. Создайте первый тип встречи."),
    ).toBeInTheDocument();
    expect(fetchMeetingTypesMock).toHaveBeenCalledTimes(2);
  });

  it("создаёт тип встречи, показывает успех, очищает форму и ставит новый тип первым", async () => {
    fetchMeetingTypesMock.mockResolvedValue([meetingType]);
    addMeetingTypeMock.mockResolvedValue({
      ...meetingType,
      id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
      name: "Новый тип",
    });

    renderOwnerPage();
    await screen.findByText("Звонок 30 минут");

    fillForm({ name: "  Новый тип  ", description: "Описание", durationMinutes: "45" });
    fireEvent.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(await screen.findByText("Тип встречи создан")).toBeInTheDocument();
    expect(addMeetingTypeMock).toHaveBeenCalledWith({
      name: "Новый тип",
      description: "Описание",
      durationMinutes: 45,
    });
    expect((screen.getByLabelText("Название") as HTMLInputElement).value).toBe("");
    expect((screen.getByLabelText("Описание") as HTMLTextAreaElement).value).toBe("");
    expect((screen.getByLabelText("Длительность, мин") as HTMLInputElement).value).toBe("");

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Новый тип");
    expect(items[1]).toHaveTextContent("Звонок 30 минут");
  });

  it("показывает ошибку создания и сохраняет введённые данные", async () => {
    fetchMeetingTypesMock.mockResolvedValue([]);
    addMeetingTypeMock.mockRejectedValue(new Error("Сервер недоступен"));

    renderOwnerPage();
    await screen.findByText("Типов встреч пока нет. Создайте первый тип встречи.");

    fillForm({ name: "Звонок", description: "Описание", durationMinutes: "30" });
    fireEvent.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(
      await screen.findByText("Не удалось создать тип встречи. Попробуйте ещё раз."),
    ).toBeInTheDocument();
    expect((screen.getByLabelText("Название") as HTMLInputElement).value).toBe("Звонок");
    expect((screen.getByLabelText("Описание") as HTMLTextAreaElement).value).toBe("Описание");
    expect((screen.getByLabelText("Длительность, мин") as HTMLInputElement).value).toBe("30");
  });

  it("не отправляет форму с пустыми полями и подсвечивает ошибки", async () => {
    fetchMeetingTypesMock.mockResolvedValue([]);

    renderOwnerPage();
    await screen.findByText("Типов встреч пока нет. Создайте первый тип встречи.");

    fireEvent.change(screen.getByLabelText("Название"), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    expect(await screen.findByText("Укажите название типа встречи.")).toBeInTheDocument();
    expect(screen.getByText("Укажите описание типа встречи.")).toBeInTheDocument();
    expect(screen.getByText("Укажите длительность от 1 до 540 минут.")).toBeInTheDocument();
    expect(addMeetingTypeMock).not.toHaveBeenCalled();
  });

  it("отключает кнопку на время создания", async () => {
    fetchMeetingTypesMock.mockResolvedValue([]);
    let resolveCreate: (type: MeetingType) => void = () => {};
    addMeetingTypeMock.mockReturnValue(
      new Promise((resolve) => {
        resolveCreate = resolve;
      }),
    );

    renderOwnerPage();
    await screen.findByText("Типов встреч пока нет. Создайте первый тип встречи.");
    fillForm({ name: "Звонок", description: "Описание", durationMinutes: "30" });

    fireEvent.click(screen.getByRole("button", { name: "Создать тип встречи" }));

    const pendingButton = screen.getByRole("button", { name: "Создаём…" });
    expect(pendingButton).toBeDisabled();

    resolveCreate({ ...meetingType, name: "Звонок" });
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Создать тип встречи" })).not.toBeDisabled(),
    );
  });
});
