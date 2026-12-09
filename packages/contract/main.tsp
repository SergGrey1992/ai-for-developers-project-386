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
