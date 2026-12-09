import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { MeetingType, Slot } from "../api/booking";
import { fetchMeetingTypes, fetchSlots } from "../api/booking";
import { BookingPage } from "./BookingPage";

vi.mock("../api/booking");

const fetchMeetingTypesMock = vi.mocked(fetchMeetingTypes);
const fetchSlotsMock = vi.mocked(fetchSlots);

const meetingTypes: MeetingType[] = [
  {
    id: "type-1",
    name: "Звонок 30 минут",
    description: "Короткий звонок",
    durationMinutes: 30,
  },
  {
    id: "type-2",
    name: "Часовая встреча",
    description: "Длинный разговор",
    durationMinutes: 60,
  },
];

const slots: Slot[] = [
  { startAt: "2026-12-04T10:00:00+03:00", endAt: "2026-12-04T10:30:00+03:00" },
  { startAt: "2026-12-04T10:30:00+03:00", endAt: "2026-12-04T11:00:00+03:00" },
];

const now = () => new Date("2026-12-04T10:00:00+03:00");

function renderBookingPage() {
  render(
    <MemoryRouter initialEntries={["/booking"]}>
      <BookingPage now={now} />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  fetchMeetingTypesMock.mockReset();
  fetchSlotsMock.mockReset();
});

describe("страница записи", () => {
  it("показывает типы встреч, ленту дат и слоты для выбранного дня", async () => {
    fetchMeetingTypesMock.mockResolvedValue(meetingTypes);
    fetchSlotsMock.mockResolvedValue(slots);

    renderBookingPage();

    expect(await screen.findByText("Звонок 30 минут")).toBeInTheDocument();
    expect(screen.getByText("30 мин")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Пт, 04\.12/i })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Сб, 05\.12/i })).toBeDisabled();

    expect(screen.getAllByText("выходной", { selector: ".date-badge" })).toHaveLength(4);

    await waitFor(() => expect(fetchSlotsMock).toHaveBeenCalledWith("type-1", "2026-12-04"));
    expect(screen.getByText("Пт, 04.12.2026 — свободное время (Europe/Minsk)")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10:00" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "10:30" })).toBeInTheDocument();
  });

  it("показывает пустое состояние, когда типов встреч нет", async () => {
    fetchMeetingTypesMock.mockResolvedValue([]);

    renderBookingPage();

    expect(await screen.findByText("Типов встреч пока нет. Загляните позже.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "На главную" })).toHaveAttribute("href", "/");
  });

  it("показывает ошибку загрузки типов и повторяет запрос", async () => {
    fetchMeetingTypesMock
      .mockRejectedValueOnce(new Error("Сеть"))
      .mockResolvedValueOnce(meetingTypes);
    fetchSlotsMock.mockResolvedValue(slots);

    renderBookingPage();

    expect(await screen.findByText("Не удалось загрузить типы встреч.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Повторить" }));

    expect(await screen.findByText("Звонок 30 минут")).toBeInTheDocument();
    expect(fetchMeetingTypesMock).toHaveBeenCalledTimes(2);
  });

  it("показывает пустое состояние дня, если слотов нет", async () => {
    fetchMeetingTypesMock.mockResolvedValue(meetingTypes);
    fetchSlotsMock.mockResolvedValue([]);

    renderBookingPage();
    await screen.findByText("Звонок 30 минут");

    expect(
      await screen.findByText("На этот день свободных слотов нет. Выберите другой день."),
    ).toBeInTheDocument();
  });

  it("показывает ошибку загрузки слотов и повторяет запрос", async () => {
    fetchMeetingTypesMock.mockResolvedValue(meetingTypes);
    fetchSlotsMock.mockRejectedValueOnce(new Error("Сеть")).mockResolvedValueOnce(slots);

    renderBookingPage();
    await screen.findByText("Звонок 30 минут");

    expect(await screen.findByText("Не удалось загрузить свободное время.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Повторить" }));

    expect(await screen.findByRole("button", { name: "10:00" })).toBeInTheDocument();
    expect(fetchSlotsMock).toHaveBeenCalledTimes(2);
  });

  it("показывает выбранный слот с интервалом и длительностью", async () => {
    fetchMeetingTypesMock.mockResolvedValue(meetingTypes);
    fetchSlotsMock.mockResolvedValue(slots);

    renderBookingPage();
    await screen.findByRole("button", { name: "10:00" });

    fireEvent.click(screen.getByRole("button", { name: "10:00" }));

    expect(screen.getByText("10:00–10:30, 30 мин")).toBeInTheDocument();
  });

  it("при смене типа сбрасывает выбранный слот и загружает слоты для нового типа", async () => {
    fetchMeetingTypesMock.mockResolvedValue(meetingTypes);
    fetchSlotsMock.mockResolvedValue(slots);

    renderBookingPage();
    await screen.findByRole("button", { name: "10:00" });
    fireEvent.click(screen.getByRole("button", { name: "10:00" }));
    expect(screen.getByText("10:00–10:30, 30 мин")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Часовая встреча/i }));

    await waitFor(() => expect(fetchSlotsMock).toHaveBeenLastCalledWith("type-2", "2026-12-04"));
    expect(screen.queryByText("10:00–10:30, 30 мин")).not.toBeInTheDocument();
  });
});
