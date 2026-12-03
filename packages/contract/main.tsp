import "@typespec/http";
import "@typespec/openapi";

using Http;
using OpenAPI;

@service(#{ title: "Call Calendar API" })
@info(#{ version: "0.1.0" })
namespace CallCalendar;

@doc("Проверка работоспособности API.")
@route("/health")
@get
@operationId("getHealth")
op getHealth(): HealthResponse;

@doc("Ответ проверки работоспособности сервиса.")
model HealthResponse {
  @doc("Статус сервиса.")
  status: "ok";

  @doc("Имя сервиса.")
  service: string;
}
