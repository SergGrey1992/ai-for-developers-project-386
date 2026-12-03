import { render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

import { App } from "./App";
import { fetchHealth } from "./api";

vi.mock("./api", () => ({
  fetchHealth: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(fetchHealth).mockReset();
});

it("показывает успешный ответ API", async () => {
  vi.mocked(fetchHealth).mockResolvedValue({
    status: "ok",
    service: "call-calendar-api",
  });

  render(<App />);

  expect(await screen.findByTestId("api-status")).toHaveTextContent("ok");
});
