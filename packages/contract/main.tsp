import "@typespec/http";
import "@typespec/openapi";

using Http;
using OpenAPI;

@doc("""
  API «Календаря звонков». Данные хранятся в памяти и сбрасываются при
  перезапуске сервера.
  """)
@service(#{ title: "Call Calendar API" })
@info(#{ version: "0.1.0" })
namespace CallCalendar;

@doc("Проверка работоспособности API.")
@route("/health")
@get
@operationId("getHealth")
op getHealth(): HealthResponse;

@doc("Список типов встреч. Сначала новые; пустой список — пустой массив.")
@route("/meeting-types")
@get
@operationId("listMeetingTypes")
op listMeetingTypes(): MeetingType[];

@doc("Создать тип встречи.")
@route("/meeting-types")
@post
@operationId("createMeetingType")
op createMeetingType(@body body: CreateMeetingTypeRequest): {
  @doc("Созданный тип встречи.")
  @statusCode statusCode: 201;
  @body result: MeetingType;
} | {
  @doc("Ошибка валидации запроса.")
  @statusCode statusCode: 400;
  @body error: ApiError;
};

@doc("Свободные слоты типа встречи на выбранную дату.")
@route("/meeting-types/{id}/slots")
@get
@operationId("listMeetingTypeSlots")
op listMeetingTypeSlots(
  @doc("Идентификатор типа встречи.")
  @path
  id: string,

  @doc("Дата в часовом поясе Europe/Minsk в формате YYYY-MM-DD.")
  @query
  date: string,
): Slot[] | {
  @doc("Неверная дата или дата вне окна записи.")
  @statusCode statusCode: 400;
  @body error: ApiError;
} | {
  @doc("Тип встречи не найден.")
  @statusCode statusCode: 404;
  @body error: ApiError;
};

@doc("Ответ проверки работоспособности сервиса.")
model HealthResponse {
  @doc("Статус сервиса.")
  status: "ok";

  @doc("Имя сервиса.")
  service: string;
}

@doc("Тип встречи, предлагаемый владельцем.")
model MeetingType {
  @doc("Идентификатор в формате UUID.")
  id: string;

  @doc("Название типа встречи.")
  @minLength(1)
  @maxLength(100)
  name: string;

  @doc("Описание типа встречи.")
  @minLength(1)
  @maxLength(500)
  description: string;

  @doc("Длительность встречи в минутах, от 1 до 540.")
  @minValue(1)
  @maxValue(540)
  durationMinutes: int32;
}

@doc("Данные для создания типа встречи.")
model CreateMeetingTypeRequest {
  @doc("Название типа встречи.")
  @minLength(1)
  @maxLength(100)
  name: string;

  @doc("Описание типа встречи.")
  @minLength(1)
  @maxLength(500)
  description: string;

  @doc("Длительность встречи в минутах, от 1 до 540.")
  @minValue(1)
  @maxValue(540)
  durationMinutes: int32;
}

@doc("Свободный слот для записи.")
model Slot {
  @doc("Начало слота в ISO 8601 со смещением.")
  startAt: string;

  @doc("Конец слота в ISO 8601 со смещением.")
  endAt: string;
}

@doc("Единый формат ошибки API.")
model ApiError {
  @doc("Стабильный код ошибки.")
  code: "validation_error" | "not_found" | "slot_conflict";

  @doc("Понятное человеку сообщение на русском.")
  message: string;

  @doc("Ошибки отдельных полей запроса.")
  fieldErrors?: FieldError[];
}

@doc("Ошибка конкретного поля запроса.")
model FieldError {
  @doc("Имя поля запроса.")
  field: string;

  @doc("Сообщение об ошибке поля.")
  message: string;
}
