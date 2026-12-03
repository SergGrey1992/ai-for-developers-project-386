import { client, getHealth, type HealthResponse } from "@call-calendar/sdk";

client.setConfig({
  baseUrl: import.meta.env.VITE_API_URL ?? "/api",
});

export async function fetchHealth(): Promise<HealthResponse> {
  const { data, error } = await getHealth();

  if (error) {
    throw new Error(`Не удалось получить /health: ${JSON.stringify(error)}`);
  }

  if (!data) {
    throw new Error("API вернул пустой ответ на /health");
  }

  return data;
}
