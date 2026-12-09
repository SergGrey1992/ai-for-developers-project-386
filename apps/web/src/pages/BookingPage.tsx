import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { fetchMeetingTypes, fetchSlots, type MeetingType, type Slot } from "../api/booking";

type LoadState = "loading" | "ready" | "error";

const TIME_ZONE = "Europe/Minsk";

function formatDateLabel(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" })
    .format(utc)
    .replace(".", "");
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${capitalized}, ${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}`;
}

function formatFullDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const weekday = new Intl.DateTimeFormat("ru-RU", { weekday: "short", timeZone: "UTC" })
    .format(utc)
    .replace(".", "");
  const capitalized = weekday.charAt(0).toUpperCase() + weekday.slice(1);
  return `${capitalized}, ${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.${year}`;
}

function isWeekend(date: string): boolean {
  const [year, month, day] = date.split("-").map(Number);
  const dayOfWeek = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return dayOfWeek === 0 || dayOfWeek === 6;
}

function timeFromIso(value: string): string {
  const match = /T(\d{2}:\d{2})/.exec(value);
  return match?.[1] ?? value;
}

function buildDates(now: Date): string[] {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const today = formatter.format(now);
  const [year, month, day] = today.split("-").map(Number);
  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(Date.UTC(year, month - 1, day + index));
    return date.toISOString().slice(0, 10);
  });
}

function defaultDate(dates: string[]): string {
  const today = dates[0];
  if (today && !isWeekend(today)) return today;
  return dates.find((date) => !isWeekend(date)) ?? today ?? "";
}

type BookingPageProps = {
  now?: () => Date;
};

export function BookingPage({ now }: BookingPageProps) {
  const initialNow = useMemo(() => (now ? now() : new Date()), [now]);
  const dates = useMemo(() => buildDates(initialNow), [initialNow]);
  const [typesState, setTypesState] = useState<LoadState>("loading");
  const [types, setTypes] = useState<MeetingType[]>([]);
  const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(() =>
    defaultDate(buildDates(initialNow)),
  );
  const [slotsState, setSlotsState] = useState<LoadState>("loading");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlotStart, setSelectedSlotStart] = useState<string | null>(null);

  const selectedType = useMemo(
    () => types.find((type) => type.id === selectedTypeId) ?? null,
    [types, selectedTypeId],
  );

  const loadTypes = useCallback(async () => {
    setTypesState("loading");
    try {
      const data = await fetchMeetingTypes();
      setTypes(data);
      setTypesState("ready");
      setSelectedTypeId((current) => {
        if (current && data.some((type) => type.id === current)) return current;
        return data[0]?.id ?? null;
      });
    } catch {
      setTypesState("error");
    }
  }, []);

  const loadSlots = useCallback(async (typeId: string, date: string) => {
    setSlotsState("loading");
    setSlots([]);
    try {
      const data = await fetchSlots(typeId, date);
      setSlots(data);
      setSlotsState("ready");
    } catch {
      setSlotsState("error");
    }
  }, []);

  useEffect(() => {
    void loadTypes();
  }, [loadTypes]);

  useEffect(() => {
    if (!selectedTypeId) return;
    void loadSlots(selectedTypeId, selectedDate);
  }, [selectedTypeId, selectedDate, loadSlots]);

  function handleTypeSelect(typeId: string) {
    setSelectedTypeId(typeId);
    setSelectedSlotStart(null);
  }

  function handleDateSelect(date: string) {
    if (isWeekend(date)) return;
    setSelectedDate(date);
    setSelectedSlotStart(null);
  }

  const selectedSlot = slots.find((slot) => slot.startAt === selectedSlotStart) ?? null;

  return (
    <main className="booking-page">
      <header className="booking-header">
        <Link className="logo" to="/">
          Календарь звонков
        </Link>
        <h1>Запись на звонок</h1>
      </header>

      <section className="booking-section" aria-labelledby="booking-types-heading">
        <h2 id="booking-types-heading">Тип встречи</h2>

        {typesState === "loading" && <p>Загружаем типы встреч…</p>}

        {typesState === "error" && (
          <div className="list-error">
            <p role="alert">Не удалось загрузить типы встреч.</p>
            <button
              className="button button-secondary"
              type="button"
              onClick={() => void loadTypes()}
            >
              Повторить
            </button>
          </div>
        )}

        {typesState === "ready" && types.length === 0 && (
          <div className="booking-empty">
            <p>Типов встреч пока нет. Загляните позже.</p>
            <Link className="button" to="/">
              На главную
            </Link>
          </div>
        )}

        {typesState === "ready" && types.length > 0 && (
          <div className="type-cards">
            {types.map((type) => (
              <button
                key={type.id}
                type="button"
                className={`type-card${type.id === selectedTypeId ? " type-card-selected" : ""}`}
                onClick={() => handleTypeSelect(type.id)}
                aria-pressed={type.id === selectedTypeId}
              >
                <span className="type-card-name">{type.name}</span>
                <span className="type-card-duration">{type.durationMinutes} мин</span>
                <span className="type-card-description">{type.description}</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {typesState === "ready" && types.length > 0 && selectedType && (
        <>
          <section className="booking-section" aria-labelledby="booking-dates-heading">
            <h2 id="booking-dates-heading">Дата</h2>
            <div className="date-strip" role="radiogroup" aria-label="Дата">
              {dates.map((date) => {
                const weekend = isWeekend(date);
                const selected = date === selectedDate;
                return (
                  <button
                    key={date}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`date-button${selected ? " date-button-selected" : ""}${weekend ? " date-button-weekend" : ""}`}
                    disabled={weekend}
                    onClick={() => handleDateSelect(date)}
                  >
                    <span className="date-label">{formatDateLabel(date)}</span>
                    {weekend && <span className="date-badge">выходной</span>}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="booking-section" aria-labelledby="booking-slots-heading">
            <h2 id="booking-slots-heading">Свободное время</h2>
            <p className="slots-heading">
              {formatFullDate(selectedDate)} — свободное время ({TIME_ZONE})
            </p>

            {slotsState === "loading" && <p>Загружаем свободное время…</p>}

            {slotsState === "error" && (
              <div className="list-error">
                <p role="alert">Не удалось загрузить свободное время.</p>
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => selectedTypeId && void loadSlots(selectedTypeId, selectedDate)}
                >
                  Повторить
                </button>
              </div>
            )}

            {slotsState === "ready" && slots.length === 0 && (
              <p>На этот день свободных слотов нет. Выберите другой день.</p>
            )}

            {slotsState === "ready" && slots.length > 0 && (
              <div className="slots-list">
                {slots.map((slot) => (
                  <button
                    key={slot.startAt}
                    type="button"
                    className={`slot-button${slot.startAt === selectedSlotStart ? " slot-button-selected" : ""}`}
                    aria-pressed={slot.startAt === selectedSlotStart}
                    onClick={() => setSelectedSlotStart(slot.startAt)}
                  >
                    {timeFromIso(slot.startAt)}
                  </button>
                ))}
              </div>
            )}

            {selectedSlot && selectedType && (
              <p className="selected-slot">
                {timeFromIso(selectedSlot.startAt)}–{timeFromIso(selectedSlot.endAt)},{" "}
                {selectedType.durationMinutes} мин
              </p>
            )}
          </section>
        </>
      )}
    </main>
  );
}
