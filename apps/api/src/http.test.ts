import { expect, it } from "vitest";

import { buildApp } from "./app.js";

it("GET /meeting-types доступен по реальному HTTP и видит созданный тип", async () => {
  const app = buildApp();
  await app.listen({ host: "127.0.0.1", port: 0 });

  const address = app.server.address();
  if (address === null || typeof address === "string") {
    await app.close();
    throw new Error("Не удалось определить адрес тестового сервера");
  }

  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const emptyResponse = await fetch(`${baseUrl}/meeting-types`);
    expect(emptyResponse.status).toBe(200);
    expect(await emptyResponse.json()).toEqual([]);

    const createResponse = await fetch(`${baseUrl}/meeting-types`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Звонок 30 минут",
        description: "Короткий звонок",
        durationMinutes: 30,
      }),
    });
    expect(createResponse.status).toBe(201);

    const listResponse = await fetch(`${baseUrl}/meeting-types`);
    const list = (await listResponse.json()) as {
      name: string;
      description: string;
      durationMinutes: number;
    }[];
    expect(listResponse.status).toBe(200);
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({
      name: "Звонок 30 минут",
      description: "Короткий звонок",
      durationMinutes: 30,
    });
  } finally {
    await app.close();
  }
});
